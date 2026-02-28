import React, { useState, useRef } from 'react';
import { ArrowLeft, Upload, RefreshCw, Camera } from 'lucide-react';
import { analyzeSkinWithPhoto, getApiKey } from '../lib/ai';
import { saveToHistory } from './ScanHistoryScreen';
import { saveSkinAnalysis } from '../lib/database';
import { applyRuleBasedClassification, ClassificationResult } from '../lib/skinRules';

interface SkinAnalysisScreenProps {
  onBack: () => void;
  onGenerateRoutine: (skinType: string, concerns: string[]) => void;
  onCompareHistory?: () => void;
}

const CONDITIONS = ['💧 Dry','🔴 Acne','🌹 Redness','✨ Oily','🔬 Sensitive','🌑 Dark Spots'];
const AGE_OPTIONS = ['13-17','18-24','25-34','35-44','45-54','55+'];
const CLIMATE_OPTIONS = ['Tropical/Humid','Temperate','Dry/Arid','Cold/Winter'];

const MetricBar = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <div className="mb-3">
    <div className="flex justify-between items-center mb-1">
      <span className="text-xs font-medium text-gray-600">{label}</span>
      <span className="text-xs font-bold text-gray-900">{value}%</span>
    </div>
    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
      <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%`, transition: 'width 1s ease' }} />
    </div>
  </div>
);

export const SkinAnalysisScreen = ({ onBack, onGenerateRoutine, onCompareHistory }: SkinAnalysisScreenProps) => {
  const [selectedConditions, setSelectedConditions] = useState<string[]>([]);
  const [age, setAge] = useState('25-34');
  const [climate, setClimate] = useState('Tropical/Humid');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoB64, setPhotoB64] = useState<string | null>(null);
  const [photoType, setPhotoType] = useState<string>('image/jpeg');
  const [ruleResult, setRuleResult] = useState<ClassificationResult | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const toggleCondition = (c: string) => setSelectedConditions(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  const cleanConditions = selectedConditions.map(c => c.replace(/^[^\s]+ /, ''));
  const getUserEmail = () => { try { return JSON.parse(localStorage.getItem('skintel_current_user') || '{}').email || 'guest@skintel.app'; } catch { return 'guest@skintel.app'; } };

  const resetScan = () => {
    setResult(null); setError(''); setRuleResult(null);
    setPhotoPreview(null); setPhotoB64(null);
    setSelectedConditions([]);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFileSelect = (file: File) => {
    setResult(null); setError(''); setRuleResult(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPhotoPreview(dataUrl);
      setPhotoB64(dataUrl.split(',')[1]);
      setPhotoType(file.type);
    };
    reader.readAsDataURL(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  const analyzePhoto = async () => {
    if (!photoB64) { showToast('⚠️ Please upload a photo first'); return; }
    if (!getApiKey()) { showToast('⚠️ Set your API key in Settings'); return; }
    setLoading(true); setResult(null); setError('');
    try {
      const data = await analyzeSkinWithPhoto(photoB64, photoType, cleanConditions, age, climate);
      const validated = applyRuleBasedClassification(data);
      const finalData = { ...data, ...validated.final_analysis };
      setResult(finalData);
      setRuleResult(validated);
      showToast('🧠 Analysis complete!');
      await saveToHistory({ type: 'skin', title: `${data.skin_type} Skin Analysis`, subtitle: data.conditions_detected?.join(', ') || 'Photo-based analysis' });
      await saveSkinAnalysis({ user_email: getUserEmail(), skin_type: data.skin_type, hydration: data.hydration, oiliness: data.oiliness, acne_severity: data.acne_severity, summary: data.summary, analysis_data: JSON.stringify(data) });
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">AI Skin Analysis</h1>
          <p className="text-xs text-gray-400">Powered by OpenAI Vision AI</p>
        </div>
        {result && (
          <button onClick={resetScan} className="flex items-center gap-1.5 text-xs text-pink-500 font-semibold bg-pink-50 px-3 py-1.5 rounded-full hover:bg-pink-100 transition-colors">
            <RefreshCw size={12} /> New Scan
          </button>
        )}
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">

        {/* Photo upload */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
            <Camera size={16} className="text-pink-500" /> Upload Your Selfie
          </h3>

          <div onClick={() => fileRef.current?.click()}
            className={`rounded-2xl p-5 text-center cursor-pointer transition-colors mb-4 border-2 border-dashed ${photoPreview ? 'border-pink-300 bg-pink-50' : 'border-gray-200 bg-gray-50 hover:border-pink-300'}`}>
            {photoPreview ? (
              <div>
                <img src={photoPreview} alt="Selfie" className="max-h-56 mx-auto rounded-xl object-contain mb-2" />
                <p className="text-xs text-pink-500 font-semibold">✅ Photo ready — tap to change</p>
              </div>
            ) : (
              <div>
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                  <Upload size={28} className="text-pink-400" />
                </div>
                <p className="font-semibold text-gray-700 text-sm">Tap to upload a selfie</p>
                <p className="text-xs text-gray-400 mt-1">Good lighting · Face centered · No filter</p>
              </div>
            )}
          </div>

          <input ref={fileRef} type="file" accept="image/*" capture="user" className="hidden"
            onChange={e => e.target.files?.[0] && handleFileSelect(e.target.files[0])} />

          {/* Optional extra info */}
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-500 mb-2">Additional info (optional)</p>
            <div className="flex flex-wrap gap-2 mb-3">
              {CONDITIONS.map(c => (
                <button key={c} onClick={() => toggleCondition(c)}
                  className={`text-xs px-3 py-1.5 rounded-full border transition-all ${selectedConditions.includes(c) ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-700 border-gray-200'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <select value={age} onChange={e => setAge(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400">
                  {AGE_OPTIONS.map(a => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="flex-1">
                <select value={climate} onChange={e => setClimate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400">
                  {CLIMATE_OPTIONS.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>

          <button onClick={analyzePhoto} disabled={loading || !photoB64}
            className="w-full bg-pink-500 text-white rounded-2xl py-3.5 font-bold text-sm disabled:opacity-40 hover:bg-pink-600 transition-colors">
            {loading ? '🧠 Analyzing your skin...' : '🧠 Analyze My Skin'}
          </button>
          {!photoB64 && <p className="text-xs text-gray-400 text-center mt-2">Upload a selfie above to get started</p>}
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 text-sm text-red-700">{error}</div>}

        {result && (
          <>
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
              <h3 className="font-bold text-gray-900 mb-4">🔬 Skin Analysis Report</h3>
              <div className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-2xl p-4 text-center mb-4">
                <div className="text-2xl font-bold text-pink-600 capitalize">{result.skin_type} Skin</div>
                <div className="text-xs text-gray-500 mt-1">{result.conditions_detected?.join(' · ')}</div>
              </div>
              <MetricBar label="💧 Hydration" value={result.hydration} color="bg-blue-400" />
              <MetricBar label="✨ Oiliness" value={result.oiliness} color="bg-yellow-400" />
              <MetricBar label="🌹 Redness" value={result.redness_score} color="bg-pink-400" />
              {result.texture_score !== undefined && <MetricBar label="🪞 Skin Texture" value={result.texture_score} color="bg-purple-400" />}
              {result.pore_visibility && (
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-medium text-gray-600">🔬 Pore Visibility</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${result.pore_visibility === 'minimal' ? 'bg-green-100 text-green-700' : result.pore_visibility === 'moderate' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {result.pore_visibility}
                  </span>
                </div>
              )}
              <p className="text-sm text-gray-700 mt-2 leading-relaxed">{result.summary}</p>
            </div>

            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
              <h3 className="font-bold text-gray-900 mb-4">🤖 AI Recommendations</h3>
              {result.recommendations?.map((rec: any, i: number) => (
                <div key={i} className="flex gap-3 mb-3 pb-3 border-b border-gray-50 last:border-0 last:mb-0 last:pb-0">
                  <div className="w-7 h-7 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0">{i + 1}</div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{rec.title}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{rec.detail}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-2">✓ Seek</p>
                  {result.ingredients_to_seek?.map((ing: string, i: number) => (
                    <div key={i} className="text-xs bg-green-50 text-green-700 rounded-xl px-3 py-1.5 mb-1">{ing}</div>
                  ))}
                </div>
                <div>
                  <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">✕ Avoid</p>
                  {result.ingredients_to_avoid?.map((ing: string, i: number) => (
                    <div key={i} className="text-xs bg-red-50 text-red-600 rounded-xl px-3 py-1.5 mb-1">{ing}</div>
                  ))}
                </div>
              </div>
            </div>

            {/* Rule-based classification badge */}
            {ruleResult && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900">🔬 Rule-Based Validation</h3>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${ruleResult.confidence === 'high' ? 'bg-green-100 text-green-700' : ruleResult.confidence === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {ruleResult.confidence.toUpperCase()} CONFIDENCE
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <p className="text-lg font-black text-gray-900">{ruleResult.rules_applied}</p>
                    <p className="text-xs text-gray-400">Rules Applied</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <p className={`text-lg font-black ${ruleResult.corrections_made === 0 ? 'text-green-600' : 'text-yellow-600'}`}>{ruleResult.corrections_made}</p>
                    <p className="text-xs text-gray-400">Corrections</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <p className="text-lg font-black text-pink-600 capitalize">{ruleResult.validated_skin_type}</p>
                    <p className="text-xs text-gray-400">Validated Type</p>
                  </div>
                </div>
                {ruleResult.corrections_made > 0 && (
                  <div className="mb-3">
                    {ruleResult.rule_results.filter(r => !r.passed).map((r, i) => (
                      <div key={i} className="flex items-start gap-2 mb-1.5">
                        <span className="text-yellow-500 flex-shrink-0 mt-0.5">⚠️</span>
                        <p className="text-xs text-gray-600">{r.correction}</p>
                      </div>
                    ))}
                  </div>
                )}
                {ruleResult.classification_notes.map((note, i) => (
                  <p key={i} className="text-xs text-gray-400 mt-1">• {note}</p>
                ))}
              </div>
            )}

            <button onClick={() => onGenerateRoutine(result.skin_type, result.conditions_detected || [])}
              className="w-full bg-gray-900 text-white rounded-2xl py-3.5 font-semibold text-sm mb-3">
              📋 Generate My Personalized Routine →
            </button>

            <button onClick={resetScan}
              className="w-full bg-pink-50 text-pink-600 border border-pink-200 rounded-2xl py-3 font-semibold text-sm hover:bg-pink-100 transition-colors">
              🔄 Scan a New Photo
            </button>
            {onCompareHistory && (
              <button onClick={onCompareHistory}
                className="w-full bg-purple-50 text-purple-600 border border-purple-200 rounded-2xl py-3 font-semibold text-sm hover:bg-purple-100 transition-colors mt-3">
                📊 Compare My Skin Progress
              </button>
            )}
          </>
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
