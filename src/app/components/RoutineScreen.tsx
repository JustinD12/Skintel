import React, { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { generateRoutine, getApiKey } from '../lib/ai';
import { defaultRoutines } from '../lib/data';

interface RoutineScreenProps {
  onBack: () => void;
  prefillSkinType?: string;
  prefillConcerns?: string[];
}

const SKIN_TYPES = ['oily','dry','combination','sensitive','normal'];
const CONCERNS = ['Acne','Dark Spots','Redness','Aging','Dryness','Large Pores','Hyperpigmentation'];
const BUDGETS = ['Budget-friendly','Mid-range','Luxury'];
const CLIMATES = ['Tropical/Humid','Temperate','Dry/Arid','Cold/Winter'];
const STEP_PREFS = ['Minimal (3-4 steps)','Standard (5-6 steps)','Comprehensive (7+ steps)'];

export const RoutineScreen = ({ onBack, prefillSkinType = '', prefillConcerns = [] }: RoutineScreenProps) => {
  const [tab, setTab] = useState<'morning' | 'evening' | 'weekly'>('morning');
  const [skinType, setSkinType] = useState(prefillSkinType || 'combination');
  const [concerns, setConcerns] = useState<string[]>(prefillConcerns.length ? prefillConcerns : ['Acne']);
  const [budget, setBudget] = useState('Mid-range');
  const [climate, setClimate] = useState('Tropical/Humid');
  const [stepPref, setStepPref] = useState('Standard (5-6 steps)');
  const [loading, setLoading] = useState(false);
  const [aiRoutine, setAiRoutine] = useState<any>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const toggleConcern = (c: string) => {
    setConcerns(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  };

  const generate = async () => {
    if (!getApiKey()) { showToast('⚠️ Set your Gemini API key in Settings'); return; }
    setLoading(true); setError(''); setAiRoutine(null);
    try {
      const data = await generateRoutine(skinType, concerns, budget, climate, stepPref);
      setAiRoutine(data);
      setTab('morning');
      showToast('✅ Routine generated!');
      const { saveToHistory } = await import('./ScanHistoryScreen');
      const { saveRoutine } = await import('../lib/database');
      saveToHistory({ type: 'skin', title: `${skinType} Skincare Routine`, subtitle: concerns.join(', ') || 'Personalized routine' });
      saveRoutine({ user_email: localStorage.getItem('skintel_current_user') ? JSON.parse(localStorage.getItem('skintel_current_user')!).email : 'guest', skin_type: skinType, concerns, routine_data: JSON.stringify(data) });
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const currentSteps = aiRoutine
    ? (tab === 'morning' ? aiRoutine.morning : tab === 'evening' ? aiRoutine.evening : aiRoutine.weekly)
    : defaultRoutines[tab];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">My Routine</h1>
          <p className="text-xs text-gray-400">{aiRoutine ? 'AI-personalized routine' : 'Default routine'}</p>
        </div>
        {aiRoutine && (
          <button onClick={generate} disabled={loading} className="w-10 h-10 flex items-center justify-center rounded-full bg-pink-50 text-pink-600 border border-pink-100">
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        )}
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">

        {/* Config panel */}
        {!aiRoutine && (
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
            <h3 className="font-bold text-gray-900 mb-4">🤖 Generate AI Routine</h3>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Skin Type</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {SKIN_TYPES.map(s => (
                <button key={s} onClick={() => setSkinType(s)}
                  className={`text-sm px-3.5 py-2 rounded-full border transition-all capitalize ${skinType === s ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200'}`}>
                  {s}
                </button>
              ))}
            </div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Concerns</label>
            <div className="flex flex-wrap gap-2 mb-4">
              {CONCERNS.map(c => (
                <button key={c} onClick={() => toggleConcern(c)}
                  className={`text-sm px-3.5 py-2 rounded-full border transition-all ${concerns.includes(c) ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Budget</label>
                <select value={budget} onChange={e => setBudget(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400">
                  {BUDGETS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1 block">Climate</label>
                <select value={climate} onChange={e => setClimate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400">
                  {CLIMATES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 block">Steps Preference</label>
            <select value={stepPref} onChange={e => setStepPref(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-pink-400 mb-4">
              {STEP_PREFS.map(s => <option key={s}>{s}</option>)}
            </select>
            <button onClick={generate} disabled={loading}
              className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm disabled:opacity-50">
              {loading ? '🤖 Generating...' : '🤖 Generate Personalized Routine'}
            </button>
            <p className="text-xs text-gray-400 text-center mt-3">Or scroll down to view your default routine</p>
          </div>
        )}

        {error && <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 text-sm text-red-700">{error}</div>}

        {aiRoutine?.profile_summary && (
          <div className="bg-pink-50 rounded-2xl p-4 mb-4 border border-pink-100">
            <p className="text-sm text-gray-700">{aiRoutine.profile_summary}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex bg-white rounded-2xl p-1 shadow-sm border border-gray-100 mb-5">
          {(['morning','evening','weekly'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${tab === t ? 'bg-pink-500 text-white' : 'text-gray-400'}`}>
              {t === 'morning' ? '☀️ AM' : t === 'evening' ? '🌙 PM' : '📅 Weekly'}
            </button>
          ))}
        </div>

        {/* Steps */}
        <div className="space-y-3">
          {currentSteps?.map((step: any, i: number) => (
            <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
              <div className="text-2xl flex-shrink-0">{step.icon}</div>
              <div className="flex-1">
                <div className="font-semibold text-sm text-gray-900">{step.name || step.treatment || step.category}</div>
                <div className="text-xs text-gray-500 mt-0.5">{step.product || step.product_type}</div>
                {step.time && <div className="text-xs text-pink-500 mt-1 font-medium">{step.time}</div>}
                {step.why && <div className="text-xs text-gray-400 mt-1">{step.why}</div>}
                {step.frequency && <div className="text-xs text-pink-500 mt-1 font-medium">{step.frequency}</div>}
                {step.ingredient_to_look_for && (
                  <div className="mt-1.5 inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 rounded-full px-2.5 py-0.5">
                    🔍 Look for: {step.ingredient_to_look_for}
                  </div>
                )}
              </div>
              {step.step && <div className="text-xs font-bold text-pink-400 flex-shrink-0">#{step.step}</div>}
            </div>
          ))}
        </div>

        {/* AI Tips */}
        {aiRoutine?.avoid?.length > 0 && (
          <div className="bg-red-50 rounded-2xl p-4 mt-5 border border-red-100">
            <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">⛔ Avoid</p>
            {aiRoutine.avoid.map((a: string, i: number) => (
              <p key={i} className="text-xs text-red-700 mb-1">• {a}</p>
            ))}
          </div>
        )}

        {aiRoutine?.pro_tips?.length > 0 && (
          <div className="bg-blue-50 rounded-2xl p-4 mt-3 border border-blue-100">
            <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">💡 Pro Tips</p>
            {aiRoutine.pro_tips.map((t: string, i: number) => (
              <p key={i} className="text-xs text-blue-700 mb-1">• {t}</p>
            ))}
          </div>
        )}

        {aiRoutine && (
          <button onClick={() => setAiRoutine(null)} className="w-full mt-4 text-gray-400 text-sm py-3 rounded-2xl border border-gray-200">
            ↩ Reset & Regenerate
          </button>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
};
