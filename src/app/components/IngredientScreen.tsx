import React, { useState, useRef } from 'react';
import { ArrowLeft, FlaskConical, Loader2, Camera, Upload } from 'lucide-react';
import { analyzeIngredient, analyzeIngredientList, getApiKey } from '../lib/ai';
import { saveToHistory } from './ScanHistoryScreen';
import { defaultIngredients, Ingredient } from '../lib/data';

interface IngredientScreenProps {
  onBack: () => void;
  prefillText?: string;
}

const ratingColor = (r: string) =>
  r === 'safe' ? 'bg-green-100 text-green-700' :
  r === 'caution' ? 'bg-yellow-100 text-yellow-700' :
  'bg-red-100 text-red-700';

const ratingLabel = (r: string) =>
  r === 'safe' ? '✓ Safe' : r === 'caution' ? '⚠ Caution' : '✕ Avoid';

export const IngredientScreen = ({ onBack, prefillText = '' }: IngredientScreenProps) => {
  const [tab, setTab] = useState<'photo' | 'single' | 'list' | 'db'>(prefillText ? 'list' : 'photo');
  const [singleInput, setSingleInput] = useState('');
  const [skinType, setSkinType] = useState('');
  const [listInput, setListInput] = useState(prefillText);
  const [loading, setLoading] = useState(false);
  const [singleResult, setSingleResult] = useState<any>(null);
  const [listResult, setListResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [ingredients, setIngredients] = useState<Ingredient[]>(defaultIngredients);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  // Photo / OCR state
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [extractedText, setExtractedText] = useState('');
  const [photoError, setPhotoError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  // --- Photo / OCR ---
  const handlePhotoUpload = async (file: File) => {
    if (!getApiKey()) { setPhotoError('Please set your API key in Settings first.'); return; }
    setPhotoError(''); setExtractedText(''); setListResult(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setPhotoPreview(dataUrl);
      const base64 = dataUrl.split(',')[1];
      setPhotoLoading(true);
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${getApiKey()}` },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            max_tokens: 1000,
            messages: [{
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: `data:${file.type};base64,${base64}` } },
                { type: 'text', text: 'Look at this product label image. Extract ONLY the ingredients list text exactly as written, comma-separated. Do not add any explanation. If no ingredients list is visible, reply: NO_INGREDIENTS_FOUND' }
              ]
            }]
          })
        });
        if (!res.ok) throw new Error('API error');
        const data = await res.json() as any;
        const text = (data.choices[0].message.content || '').trim();
        if (text === 'NO_INGREDIENTS_FOUND' || !text) {
          setPhotoError('No ingredients list found in this photo. Make sure the label is clear and well-lit.');
        } else {
          setExtractedText(text);
          setListInput(text);
          showToast('✅ Ingredients extracted! Analyzing now...');
          // Auto-analyze immediately after extraction
          await analyzeExtracted(text);
        }
      } catch {
        setPhotoError('Could not read the label. Try a clearer, closer photo with good lighting.');
      } finally {
        setPhotoLoading(false);
      }
    };
    reader.readAsDataURL(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  const analyzeExtracted = async (text: string) => {
    if (!text.trim()) return;
    setLoading(true); setListResult(null); setError('');
    try {
      const data = await analyzeIngredientList(text.trim());
      setListResult(data);
      await saveToHistory({ type: 'ingredient', title: 'Photo Label Scan', subtitle: `Overall: ${data.overall_rating}` });
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  // --- Single ingredient ---
  const checkSingle = async () => {
    if (!singleInput.trim()) { showToast('⚠️ Enter an ingredient name'); return; }
    if (!getApiKey()) { showToast('⚠️ Set your API key in Settings'); return; }
    setLoading(true); setSingleResult(null); setError('');
    try {
      const data = await analyzeIngredient(singleInput.trim(), skinType);
      setSingleResult(data);
      await saveToHistory({ type: 'ingredient', title: singleInput.trim(), subtitle: `Rating: ${data.rating}` });
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  // --- Full list ---
  const checkList = async () => {
    if (!listInput.trim()) { showToast('⚠️ Paste an ingredient list first'); return; }
    if (!getApiKey()) { showToast('⚠️ Set your API key in Settings'); return; }
    setLoading(true); setListResult(null); setError('');
    try {
      const data = await analyzeIngredientList(listInput.trim());
      setListResult(data);
      await saveToHistory({ type: 'ingredient', title: 'Ingredient List Check', subtitle: `Overall: ${data.overall_rating}` });
    } catch (e: any) { setError(e.message); }
    finally { setLoading(false); }
  };

  const filteredIngredients = ingredients.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) || i.inci.toLowerCase().includes(search.toLowerCase())
  );

  const TABS = [
    { key: 'photo', label: '📷 Photo' },
    { key: 'single', label: '🧪 Single' },
    { key: 'list', label: '📋 Full List' },
    { key: 'db', label: '📚 Database' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Ingredients</h1>
          <p className="text-xs text-gray-400">AI-powered safety analysis</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b border-gray-100 px-5 gap-1 overflow-x-auto">
        {TABS.map(t => (
          <button key={t.key} onClick={() => { setTab(t.key as any); setError(''); }}
            className={`py-3 px-4 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${tab === t.key ? 'border-pink-500 text-pink-600' : 'border-transparent text-gray-400'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">

        {/* ============ PHOTO TAB ============ */}
        {tab === 'photo' && (
          <div>
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
              <h3 className="font-bold text-gray-900 mb-1 flex items-center gap-2">
                <Camera size={16} className="text-pink-500" /> Scan Ingredient Label
              </h3>
              <p className="text-xs text-gray-400 mb-4">Take a photo of a product label and AI will extract and analyze all ingredients automatically</p>

              {/* Upload area */}
              <div onClick={() => fileRef.current?.click()}
                className={`rounded-2xl p-5 text-center cursor-pointer transition-colors border-2 border-dashed mb-4 ${photoPreview ? 'border-pink-300 bg-pink-50' : 'border-gray-200 bg-gray-50 hover:border-pink-300'}`}>
                {photoPreview ? (
                  <div>
                    <img src={photoPreview} alt="Label" className="max-h-52 mx-auto rounded-xl object-contain mb-2" />
                    <p className="text-xs text-pink-500 font-semibold">✅ Photo uploaded — tap to change</p>
                  </div>
                ) : (
                  <div>
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm">
                      <Upload size={28} className="text-pink-400" />
                    </div>
                    <p className="font-semibold text-gray-700 text-sm">Tap to upload a photo</p>
                    <p className="text-xs text-gray-400 mt-1">Label must be clear, flat, and well-lit</p>
                  </div>
                )}
              </div>

              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden"
                onChange={e => e.target.files?.[0] && handlePhotoUpload(e.target.files[0])} />

              {!photoPreview && (
                <button onClick={() => fileRef.current?.click()}
                  className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm hover:bg-pink-600 transition-colors">
                  📷 Take / Upload Photo
                </button>
              )}
            </div>

            {/* Loading states */}
            {photoLoading && (
              <div className="bg-blue-50 rounded-2xl p-4 mb-4 flex items-center gap-3 border border-blue-100">
                <Loader2 size={18} className="text-blue-500 animate-spin flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-blue-700">Reading label...</p>
                  <p className="text-xs text-blue-500">AI is extracting ingredients from your photo</p>
                </div>
              </div>
            )}

            {!photoLoading && loading && (
              <div className="bg-pink-50 rounded-2xl p-4 mb-4 flex items-center gap-3 border border-pink-100">
                <Loader2 size={18} className="text-pink-500 animate-spin flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-pink-700">Analyzing all ingredients...</p>
                  <p className="text-xs text-pink-500">This may take 10-15 seconds for long lists</p>
                </div>
              </div>
            )}

            {photoError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4">
                <p className="text-sm text-red-700">{photoError}</p>
                <p className="text-xs text-red-500 mt-1">💡 Tips: Get closer, use bright lighting, hold the camera steady</p>
              </div>
            )}

            {/* Extracted text preview */}
            {extractedText && !photoLoading && (
              <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">📝 Extracted Ingredients</p>
                <p className="text-xs text-gray-600 leading-relaxed">{extractedText}</p>
              </div>
            )}

            {/* Results */}
            {error && <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 text-sm text-red-700">{error}</div>}

            {listResult && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">Analysis Result</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {(listResult.safe?.length || 0) + (listResult.caution?.length || 0) + (listResult.avoid?.length || 0)} ingredients analyzed
                    </p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${ratingColor(listResult.overall_rating)}`}>{ratingLabel(listResult.overall_rating)}</span>
                </div>
                <p className="text-sm text-gray-700 mb-4">{listResult.summary}</p>
                {listResult.top_benefit && <p className="text-xs text-green-700 bg-green-50 rounded-xl px-3 py-2 mb-2">⭐ Best: {listResult.top_benefit}</p>}
                {listResult.top_concern && <p className="text-xs text-red-700 bg-red-50 rounded-xl px-3 py-2 mb-4">⚠ Top concern: {listResult.top_concern}</p>}
                {['avoid','caution','safe'].map(rating => (
                  listResult[rating]?.length > 0 && (
                    <div key={rating} className="mb-4">
                      <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${rating === 'safe' ? 'text-green-600' : rating === 'caution' ? 'text-yellow-600' : 'text-red-600'}`}>
                        {rating === 'safe' ? '✅' : rating === 'caution' ? '⚠️' : '❌'} {ratingLabel(rating)} — {listResult[rating].length} ingredient{listResult[rating].length !== 1 ? 's' : ''}
                      </p>
                      {listResult[rating].map((item: any, i: number) => (
                        <div key={i} className={`text-xs px-3 py-2 rounded-xl mb-1.5 ${ratingColor(rating)}`}>
                          <span className="font-bold">{item.name}</span>
                          {item.reason && <span className="opacity-80"> — {item.reason}</span>}
                        </div>
                      ))}
                    </div>
                  )
                ))}
                <button onClick={() => { setPhotoPreview(null); setExtractedText(''); setListResult(null); setPhotoError(''); if (fileRef.current) fileRef.current.value = ''; }}
                  className="w-full mt-2 bg-pink-50 text-pink-600 border border-pink-200 rounded-2xl py-2.5 font-semibold text-sm hover:bg-pink-100 transition-colors">
                  📷 Scan Another Label
                </button>
              </div>
            )}

            {/* Tips */}
            {!photoPreview && !listResult && (
              <div className="bg-blue-50 rounded-2xl p-4 border border-blue-100">
                <p className="text-xs font-semibold text-blue-800 mb-2">📸 Tips for best results</p>
                <ul className="text-xs text-blue-700 space-y-1">
                  <li>• Place product on flat surface with good lighting</li>
                  <li>• Get close enough so text is readable</li>
                  <li>• Avoid shadows and reflections</li>
                  <li>• Make sure the full ingredients list is in frame</li>
                </ul>
              </div>
            )}
          </div>
        )}

        {/* ============ SINGLE TAB ============ */}
        {tab === 'single' && (
          <div>
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
              <h3 className="font-bold text-gray-900 mb-4">Check Single Ingredient</h3>
              <input value={singleInput} onChange={e => setSingleInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && checkSingle()}
                placeholder="e.g. Niacinamide, Retinol, Fragrance..."
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-3" />
              <input value={skinType} onChange={e => setSkinType(e.target.value)}
                placeholder="Your skin type (optional, e.g. oily, sensitive)"
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-3" />
              <button onClick={checkSingle} disabled={loading}
                className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm disabled:opacity-50 hover:bg-pink-600 transition-colors">
                {loading ? <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Analyzing...</span> : '🧪 Check Ingredient'}
              </button>
            </div>

            {error && <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 text-sm text-red-700">{error}</div>}

            {singleResult && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-gray-900">{singleResult.name}</h3>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${ratingColor(singleResult.rating)}`}>{ratingLabel(singleResult.rating)}</span>
                </div>
                <p className="text-sm text-gray-700 mb-3">{singleResult.description}</p>
                {singleResult.good_for?.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-1.5">Good For</p>
                    <div className="flex flex-wrap gap-1.5">{singleResult.good_for.map((g: string, i: number) => <span key={i} className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-full">{g}</span>)}</div>
                  </div>
                )}
                {singleResult.avoid_if?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-1.5">Avoid If</p>
                    <div className="flex flex-wrap gap-1.5">{singleResult.avoid_if.map((a: string, i: number) => <span key={i} className="text-xs bg-red-50 text-red-600 px-2.5 py-1 rounded-full">{a}</span>)}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ============ FULL LIST TAB ============ */}
        {tab === 'list' && (
          <div>
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-4">
              <h3 className="font-bold text-gray-900 mb-1">Analyze Full Ingredient List</h3>
              <p className="text-xs text-gray-400 mb-3">Every ingredient will be individually checked — longer lists may take 10-15 seconds</p>
              <textarea value={listInput} onChange={e => setListInput(e.target.value)}
                placeholder={"Paste product ingredients here, e.g.:\nAqua, Niacinamide, Sodium Lauryl Sulfate, Fragrance, Retinol..."}
                rows={6} className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-3 resize-none" />
              <button onClick={checkList} disabled={loading}
                className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm disabled:opacity-50 hover:bg-pink-600 transition-colors">
                {loading ? <span className="flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Analyzing all ingredients...</span> : '🧪 Analyze All Ingredients'}
              </button>
            </div>

            {error && <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-4 text-sm text-red-700">{error}</div>}

            {listResult && (
              <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900">Analysis Result</h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {(listResult.safe?.length || 0) + (listResult.caution?.length || 0) + (listResult.avoid?.length || 0)} ingredients analyzed
                    </p>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-semibold ${ratingColor(listResult.overall_rating)}`}>{ratingLabel(listResult.overall_rating)}</span>
                </div>
                <p className="text-sm text-gray-700 mb-4">{listResult.summary}</p>
                {listResult.top_benefit && <p className="text-xs text-green-700 bg-green-50 rounded-xl px-3 py-2 mb-2">⭐ Best ingredient: {listResult.top_benefit}</p>}
                {listResult.top_concern && <p className="text-xs text-red-700 bg-red-50 rounded-xl px-3 py-2 mb-4">⚠ Top concern: {listResult.top_concern}</p>}
                {['avoid','caution','safe'].map(rating => (
                  listResult[rating]?.length > 0 && (
                    <div key={rating} className="mb-4">
                      <p className={`text-xs font-bold uppercase tracking-wider mb-2 ${rating === 'safe' ? 'text-green-600' : rating === 'caution' ? 'text-yellow-600' : 'text-red-600'}`}>
                        {rating === 'safe' ? '✅' : rating === 'caution' ? '⚠️' : '❌'} {ratingLabel(rating)} — {listResult[rating].length} ingredient{listResult[rating].length !== 1 ? 's' : ''}
                      </p>
                      {listResult[rating].map((item: any, i: number) => (
                        <div key={i} className={`text-xs px-3 py-2 rounded-xl mb-1.5 ${ratingColor(rating)}`}>
                          <span className="font-bold">{item.name}</span>
                          {item.reason && <span className="opacity-80"> — {item.reason}</span>}
                        </div>
                      ))}
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        )}

        {/* ============ DATABASE TAB ============ */}
        {tab === 'db' && (
          <div>
            <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 mb-4">
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="🔍 Search ingredients..."
                className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-3" />
              <p className="text-xs text-gray-400">{filteredIngredients.length} ingredients in database</p>
            </div>
            {filteredIngredients.map((ing, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-3">
                <div className="flex items-start justify-between mb-1">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{ing.name}</p>
                    <p className="text-xs text-gray-400">{ing.inci}</p>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0 ml-2 ${ratingColor(ing.rating)}`}>{ratingLabel(ing.rating)}</span>
                </div>
                <p className="text-xs text-gray-500">{ing.function}</p>
              </div>
            ))}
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
