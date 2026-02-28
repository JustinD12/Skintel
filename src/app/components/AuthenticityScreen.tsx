import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, ShieldX, AlertTriangle, Loader2, WifiOff } from 'lucide-react';
import { getApiKey } from '../lib/ai';
import { validateBrand, BrandValidationResult } from '../lib/api';
import { saveToHistory } from './ScanHistoryScreen';

interface AuthenticityScreenProps {
  onBack: () => void;
}

export const AuthenticityScreen = ({ onBack }: AuthenticityScreenProps) => {
  const [productName, setProductName] = useState('');
  const [brand, setBrand] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [purchaseLocation, setPurchaseLocation] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [backendValidation, setBackendValidation] = useState<BrandValidationResult | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const checkAuthenticity = async () => {
    if (!productName.trim() || !brand.trim()) { showToast('⚠️ Enter product name and brand'); return; }
    setLoading(true); setResult(null); setBackendValidation(null); setError('');

    // 1️⃣ Always try backend brand validation first (no API key needed)
    let backendData: BrandValidationResult | null = null;
    try {
      backendData = await validateBrand(brand.trim(), batchCode || undefined, price || undefined);
      setBackendValidation(backendData);
    } catch { /* backend offline */ }

    // 2️⃣ If OpenAI key available, get AI analysis too
    if (getApiKey()) {
      try {
        const brandContext = backendData?.found
          ? `Known brand: ${backendData.brand?.name} from ${backendData.brand?.country}, distributed by ${backendData.brand?.phDistributor}. Authorized sellers: ${backendData.authorizedSellers?.join(', ')}. Authentic signs: ${backendData.authenticIndicators?.join(', ')}. Warning signs: ${backendData.counterfeitWarnings?.join(', ')}.`
          : 'Brand not found in Skintel registry.';

        const prompt = `You are a cosmetic product authentication expert for the Philippine market.
Product: ${productName}
Brand: ${brand}
Batch Code: ${batchCode || 'Not provided'}
Purchase Location: ${purchaseLocation || 'Not provided'}
Price Paid: ${price || 'Not provided'}
Registry Info: ${brandContext}

Respond ONLY with valid JSON (no markdown):
{"authenticity_score":85,"verdict":"likely_authentic","risk_level":"low","summary":"2-3 sentence assessment","red_flags":["flag1"],"positive_indicators":["indicator1"],"verification_tips":["tip1","tip2"],"recommended_action":"What user should do"}
verdict: "likely_authentic", "suspicious", or "likely_counterfeit"
risk_level: "low", "medium", or "high"`;

        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getApiKey()}` },
          body: JSON.stringify({ model: 'gpt-4o-mini', max_tokens: 800, messages: [{ role: 'user', content: prompt }] })
        });
        if (!res.ok) throw new Error('API error');
        const data = await res.json() as any;
        const text = data.choices[0].message.content;
        const cleaned = text.replace(/```json\s*/gi,'').replace(/```\s*/g,'').trim();
        const parsed = JSON.parse(cleaned.match(/\{[\s\S]*\}/)?.[0] || cleaned);
        setResult(parsed);
        saveToHistory({ type: 'scan', title: `${brand} - ${productName}`, subtitle: `Authenticity: ${parsed.verdict.replace('_',' ')}` });
        showToast('✅ Analysis complete!');
      } catch (e: any) {
        if (!backendData) setError('Could not complete analysis. Check your API key in Settings.');
        else showToast('✅ Registry check complete!');
      }
    } else if (!backendData) {
      setError('Set your OpenAI API key in Settings for AI analysis, or the backend must be online for registry checks.');
    } else {
      saveToHistory({ type: 'scan', title: `${brand} - ${productName}`, subtitle: backendData.found ? 'Brand verified in registry' : 'Brand not in registry' });
      showToast('✅ Registry check complete!');
    }

    setLoading(false);
  };

  const scoreColor = (score: number) => score >= 70 ? 'text-green-600' : score >= 40 ? 'text-yellow-600' : 'text-red-600';
  const scoreBg = (score: number) => score >= 70 ? 'bg-green-50 border-green-200' : score >= 40 ? 'bg-yellow-50 border-yellow-200' : 'bg-red-50 border-red-200';
  const verdictIcon = (v: string) => v === 'likely_authentic' ? '✅' : v === 'suspicious' ? '⚠️' : '🚨';

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Authenticity Check</h1>
          <p className="text-xs text-gray-400">Skintel registry + AI analysis</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <div className="space-y-3">
            <input value={productName} onChange={e => setProductName(e.target.value)} placeholder="Product name (e.g. Moisturizing Cream) *"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
            <input value={brand} onChange={e => setBrand(e.target.value)} placeholder="Brand (e.g. Cetaphil, CeraVe, NIVEA) *"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
            <input value={batchCode} onChange={e => setBatchCode(e.target.value)} placeholder="Batch code (from packaging, optional)"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
            <input value={purchaseLocation} onChange={e => setPurchaseLocation(e.target.value)} placeholder="Where purchased (e.g. Shopee, Watson's)"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
            <input value={price} onChange={e => setPrice(e.target.value)} placeholder="Price paid in ₱ (optional)"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
          </div>
          <button onClick={checkAuthenticity} disabled={loading}
            className="w-full mt-4 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-2xl py-3.5 font-bold text-sm disabled:opacity-50 hover:opacity-90 transition-opacity">
            {loading ? <span className="flex items-center justify-center gap-2"><Loader2 size={16} className="animate-spin"/>Checking...</span> : '🛡️ Check Authenticity'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Backend registry result */}
        {backendValidation && (
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-base">📦</span>
              <h3 className="font-bold text-gray-900">Skintel Brand Registry</h3>
              {backendValidation.found
                ? <span className="ml-auto text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-semibold">✓ Found</span>
                : <span className="ml-auto text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full font-semibold flex items-center gap-1"><WifiOff size={10}/>Not in registry</span>}
            </div>

            {backendValidation.found && backendValidation.brand && (
              <>
                <div className="bg-gray-50 rounded-2xl p-3 mb-3 space-y-1">
                  <p className="text-xs text-gray-500">🌍 <span className="font-semibold text-gray-700">{backendValidation.brand.country}</span> · {backendValidation.brand.parentCompany}</p>
                  <p className="text-xs text-gray-500">🇵🇭 PH Distributor: <span className="font-semibold text-gray-700">{backendValidation.brand.phDistributor}</span></p>
                  <p className="text-xs text-gray-500">🌐 {backendValidation.brand.officialWebsite}</p>
                </div>

                {backendValidation.validationResults && backendValidation.validationResults.length > 0 && (
                  <div className="space-y-2 mb-3">
                    {backendValidation.validationResults.map((r, i) => (
                      <div key={i} className={`rounded-xl p-3 flex items-start gap-2 ${r.valid ? 'bg-green-50' : 'bg-yellow-50'}`}>
                        <span className="text-sm mt-0.5">{r.valid ? '✅' : '⚠️'}</span>
                        <div>
                          <p className="text-xs font-semibold text-gray-700">{r.check}</p>
                          <p className="text-xs text-gray-600">{r.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {backendValidation.authenticIndicators && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Authentic Signs</p>
                    {backendValidation.authenticIndicators.map((s, i) => (
                      <div key={i} className="flex items-center gap-2 mb-1"><span className="text-green-500 text-xs">✓</span><p className="text-xs text-gray-600">{s.trim()}</p></div>
                    ))}
                  </div>
                )}

                {backendValidation.counterfeitWarnings && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Watch Out For</p>
                    {backendValidation.counterfeitWarnings.map((w, i) => (
                      <div key={i} className="flex items-center gap-2 mb-1"><span className="text-red-500 text-xs">⚠</span><p className="text-xs text-gray-600">{w.trim()}</p></div>
                    ))}
                  </div>
                )}

                {backendValidation.authorizedSellers && (
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Authorized Sellers in PH</p>
                    <div className="flex flex-wrap gap-1.5">
                      {backendValidation.authorizedSellers.map((s, i) => (
                        <span key={i} className="text-xs px-2.5 py-1 bg-blue-50 text-blue-600 rounded-full">{s.trim()}</span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* AI result */}
        {result && (
          <div className={`rounded-3xl p-5 shadow-sm border mb-5 ${scoreBg(result.authenticity_score)}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{verdictIcon(result.verdict)}</span>
                <h3 className="font-bold text-gray-900 capitalize">{result.verdict.replace(/_/g,' ')}</h3>
              </div>
              <div className={`text-3xl font-black ${scoreColor(result.authenticity_score)}`}>{result.authenticity_score}%</div>
            </div>
            <p className="text-sm text-gray-600 mb-4 leading-relaxed">{result.summary}</p>

            {result.red_flags?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">🚩 Red Flags</p>
                {result.red_flags.map((f: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 mb-1"><ShieldX size={13} className="text-red-500 mt-0.5 flex-shrink-0"/><p className="text-xs text-gray-700">{f}</p></div>
                ))}
              </div>
            )}

            {result.positive_indicators?.length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-2">✅ Positive Signs</p>
                {result.positive_indicators.map((p: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 mb-1"><ShieldCheck size={13} className="text-green-500 mt-0.5 flex-shrink-0"/><p className="text-xs text-gray-700">{p}</p></div>
                ))}
              </div>
            )}

            {result.recommended_action && (
              <div className="bg-white/60 rounded-2xl p-3 mt-3">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Recommended Action</p>
                <p className="text-sm font-semibold text-gray-800">{result.recommended_action}</p>
              </div>
            )}
          </div>
        )}
      </div>

      {toast && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">{toast}</div>}
    </div>
  );
};
