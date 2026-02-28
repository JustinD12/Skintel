import React, { useState } from 'react';
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { getApiKey } from '../lib/ai';
import { saveToHistory } from './ScanHistoryScreen';

interface HealthStandardsScreenProps {
  onBack: () => void;
}

const STANDARDS = ['FDA Philippines', 'EU Cosmetics Regulation', 'ASEAN Cosmetic Directive', 'US FDA', 'Health Canada'];

export const HealthStandardsScreen = ({ onBack }: HealthStandardsScreenProps) => {
  const [ingredients, setIngredients] = useState('');
  const [selectedStandard, setSelectedStandard] = useState('FDA Philippines');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const checkStandards = async () => {
    if (!ingredients.trim()) { showToast('⚠️ Please enter ingredients to check'); return; }
    if (!getApiKey()) { showToast('⚠️ Set your API key in Settings'); return; }

    setLoading(true); setResult(null); setError('');
    try {
      const prompt = `You are a regulatory affairs specialist for cosmetics. Cross-check these ingredients against ${selectedStandard} regulations and health standards.

Ingredients: ${ingredients}

Respond ONLY with valid JSON (no markdown):
{
  "standard": "${selectedStandard}",
  "overall_compliance": "compliant",
  "summary": "2-3 sentence overall compliance assessment",
  "compliant": [{"name": "ingredient", "status": "Allowed", "note": "brief note"}],
  "restricted": [{"name": "ingredient", "limit": "max concentration allowed", "concern": "why restricted"}],
  "banned": [{"name": "ingredient", "reason": "why banned", "regulation": "specific regulation"}],
  "not_found": [{"name": "ingredient", "note": "not in standard database"}],
  "recommendations": ["rec1", "rec2"],
  "compliance_score": 90
}
overall_compliance must be: "compliant", "partially_compliant", or "non_compliant"
compliance_score: 0-100`;

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getApiKey()}` },
        body: JSON.stringify({ model: 'gpt-4o-mini', max_tokens: 1200, messages: [{ role: 'user', content: prompt }] })
      });
      if (!res.ok) { const e = await res.json() as any; throw new Error(e.error?.message || 'API error'); }
      const data = await res.json() as any;
      const text = data.choices[0].message.content;
      const cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
      const parsed = JSON.parse(cleaned.match(/\{[\s\S]*\}/)?.[0] || cleaned);
      setResult(parsed);
      saveToHistory({ type: 'ingredient', title: `Health Standards Check`, subtitle: `${selectedStandard} compliance` });
      showToast('✅ Check complete!');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const complianceColor = (c: string) =>
    c === 'compliant' ? 'bg-green-50 border-green-200 text-green-700' :
    c === 'partially_compliant' ? 'bg-yellow-50 border-yellow-200 text-yellow-700' :
    'bg-red-50 border-red-200 text-red-700';

  const complianceLabel = (c: string) =>
    c === 'compliant' ? '✅ Compliant' :
    c === 'partially_compliant' ? '⚠️ Partially Compliant' : '❌ Non-Compliant';

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Health Standards Check</h1>
          <p className="text-xs text-gray-400">Cross-check with official regulations</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <h3 className="font-bold text-gray-900 mb-3">Select Regulatory Standard</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {STANDARDS.map(s => (
              <button key={s} onClick={() => setSelectedStandard(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${selectedStandard === s ? 'bg-pink-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {s}
              </button>
            ))}
          </div>
          <h3 className="font-bold text-gray-900 mb-2">Ingredients to Check</h3>
          <textarea value={ingredients} onChange={e => setIngredients(e.target.value)}
            placeholder="Paste your ingredient list here (comma-separated)..."
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 resize-none h-28 mb-3" />
          <button onClick={checkStandards} disabled={loading}
            className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm disabled:opacity-50 hover:bg-pink-600 transition-colors">
            {loading ? <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin" /> Checking...</span> : '🏥 Check Against Standards'}
          </button>
        </div>

        {error && <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5"><p className="text-sm text-red-700">{error}</p></div>}

        {result && (
          <div className="space-y-4">
            {/* Score */}
            <div className={`rounded-3xl p-5 border ${complianceColor(result.overall_compliance)}`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-70">Compliance Score</p>
                  <p className="text-4xl font-black">{result.compliance_score}<span className="text-lg">/100</span></p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold">{selectedStandard}</p>
                  <p className="text-lg font-bold mt-1">{complianceLabel(result.overall_compliance)}</p>
                </div>
              </div>
              <p className="text-sm opacity-80">{result.summary}</p>
            </div>

            {/* Banned */}
            {result.banned?.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-bold text-red-600 mb-3 flex items-center gap-2"><XCircle size={16} /> Banned Ingredients ({result.banned.length})</h3>
                {result.banned.map((item: any, i: number) => (
                  <div key={i} className="bg-red-50 rounded-2xl p-3 mb-2">
                    <p className="font-semibold text-red-700 text-sm">{item.name}</p>
                    <p className="text-xs text-red-600 mt-1">{item.reason}</p>
                    {item.regulation && <p className="text-xs text-red-400 mt-0.5">Regulation: {item.regulation}</p>}
                  </div>
                ))}
              </div>
            )}

            {/* Restricted */}
            {result.restricted?.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-bold text-yellow-600 mb-3 flex items-center gap-2"><AlertTriangle size={16} /> Restricted Ingredients ({result.restricted.length})</h3>
                {result.restricted.map((item: any, i: number) => (
                  <div key={i} className="bg-yellow-50 rounded-2xl p-3 mb-2">
                    <p className="font-semibold text-yellow-700 text-sm">{item.name}</p>
                    {item.limit && <p className="text-xs text-yellow-600 mt-1">Limit: {item.limit}</p>}
                    <p className="text-xs text-yellow-600 mt-0.5">{item.concern}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Compliant */}
            {result.compliant?.length > 0 && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <h3 className="font-bold text-green-600 mb-3 flex items-center gap-2"><CheckCircle size={16} /> Compliant Ingredients ({result.compliant.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {result.compliant.map((item: any, i: number) => (
                    <span key={i} className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-full font-medium border border-green-100">{item.name}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Recommendations */}
            {result.recommendations?.length > 0 && (
              <div className="bg-blue-50 rounded-3xl p-5 border border-blue-100">
                <h3 className="font-bold text-blue-800 mb-2">💡 Recommendations</h3>
                {result.recommendations.map((r: string, i: number) => (
                  <p key={i} className="text-sm text-blue-700 mb-1.5">• {r}</p>
                ))}
              </div>
            )}
          </div>
        )}

        {!result && !loading && (
          <div className="bg-blue-50 rounded-3xl p-5 border border-blue-100">
            <h3 className="font-bold text-blue-800 mb-2">ℹ️ About This Feature</h3>
            <p className="text-sm text-blue-700">This tool cross-checks your product ingredients against official regulatory standards to identify banned, restricted, or compliant ingredients in your region.</p>
          </div>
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
