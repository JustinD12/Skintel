import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Camera, Keyboard, AlertCircle, Loader2, Image, WifiOff } from 'lucide-react';
import { getApiKey } from '../lib/ai';
import { getProductByBarcode } from '../lib/api';
import { saveToHistory } from './ScanHistoryScreen';

interface ScannerScreenProps {
  onBack: () => void;
  onCheckIngredients: (text: string) => void;
}

export const ScannerScreen = ({ onBack, onCheckIngredients }: ScannerScreenProps) => {
  const [barcode, setBarcode] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanningPhoto, setScanningPhoto] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<any>(null);
  const [toast, setToast] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [mode, setMode] = useState<'photo' | 'manual'>('photo');
  const [source, setSource] = useState<'backend' | 'openbeauty' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };
  const stopCamera = () => {
    if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
    setCameraActive(false);
  };
  useEffect(() => { return () => stopCamera(); }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCameraActive(true);
    } catch { showToast('⚠️ Camera not available — use photo upload instead'); }
  };

  const captureFromCamera = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current, video = videoRef.current;
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext('2d')?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg');
    stopCamera(); setPhotoPreview(dataUrl); readBarcodeFromImage(dataUrl);
  };

  const readBarcodeFromImage = async (dataUrl: string) => {
    setScanningPhoto(true); setError(''); setResult(null);
    if ('BarcodeDetector' in window) {
      try {
        const detector = new (window as any).BarcodeDetector({ formats: ['ean_13','ean_8','upc_a','upc_e','code_128','code_39'] });
        const img = new window.Image(); img.src = dataUrl;
        await new Promise(r => img.onload = r);
        const barcodes = await detector.detect(img);
        if (barcodes.length > 0) {
          const code = barcodes[0].rawValue; setBarcode(code); showToast(`✅ Barcode detected: ${code}`);
          await lookupBarcode(code); setScanningPhoto(false); return;
        }
      } catch {}
    }
    const key = getApiKey();
    if (!key) { setError('No API key found. Set it in Settings, or enter barcode manually below.'); setScanningPhoto(false); return; }
    try {
      const base64 = dataUrl.split(',')[1];
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
        body: JSON.stringify({ model: 'gpt-4o-mini', max_tokens: 50, messages: [{ role: 'user', content: [
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64}` } },
          { type: 'text', text: 'Read the barcode or EAN number in this image. Return ONLY the numeric barcode digits, nothing else. If no barcode is visible, reply: NO_BARCODE' }
        ]}]})
      });
      if (!res.ok) throw new Error('API error');
      const data = await res.json() as any;
      const text = (data.choices[0].message.content || '').trim().replace(/\s/g, '');
      if (!text || text === 'NO_BARCODE' || !/^\d+$/.test(text)) {
        setError('Could not read a barcode from this photo. Try a clearer image — or enter the barcode manually below.'); setScanningPhoto(false); return;
      }
      setBarcode(text); showToast(`✅ Barcode read: ${text}`); await lookupBarcode(text);
    } catch { setError('Could not read barcode. Please enter it manually below.'); }
    finally { setScanningPhoto(false); }
  };

  const lookupBarcode = async (code: string) => {
    setLoading(true); setError(''); setSource(null);
    try {
      // 1️⃣ Skintel backend first — your real product registry
      const backendProduct = await getProductByBarcode(code);
      if (backendProduct) {
        setResult({ _source: 'backend', ...backendProduct });
        setSource('backend');
        saveToHistory({ type: 'scan', title: backendProduct.name, subtitle: backendProduct.brand });
        showToast('✅ Found in Skintel registry!');
        setLoading(false); return;
      }
    } catch { /* backend offline, fall through */ }
    // 2️⃣ Fallback: Open Beauty Facts
    try {
      const res = await fetch(`https://world.openbeautyfacts.org/api/v0/product/${code}.json`);
      if (!res.ok) throw new Error('Not found');
      const data = await res.json() as any;
      if (data.status !== 1) throw new Error('Not in database');
      setResult({ _source: 'openbeauty', ...data.product });
      setSource('openbeauty');
      saveToHistory({ type: 'scan', title: data.product.product_name || 'Unknown', subtitle: data.product.brands || 'Unknown Brand' });
      showToast('✅ Product found!');
    } catch {
      setError('Product not found. Try a different barcode, or add it via the Admin Panel on your PC.');
    } finally { setLoading(false); }
  };

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = e => { const d = e.target?.result as string; setPhotoPreview(d); readBarcodeFromImage(d); };
    reader.readAsDataURL(file);
  };

  const manualLookup = async () => {
    if (!barcode.trim()) { showToast('⚠️ Enter a barcode number'); return; }
    await lookupBarcode(barcode.trim());
  };

  const displayName = result?._source === 'backend' ? result.name : (result?.product_name || 'Unknown Product');
  const displayBrand = result?._source === 'backend' ? result.brand : (result?.brands || 'Unknown Brand');
  const displayIngredients = result?._source === 'backend' ? result.ingredients : (result?.ingredients_text || '');
  const displayStatus = result?._source === 'backend' ? result.status : null;
  const displaySafety = result?._source === 'backend' ? result.safetyRating : null;
  const displayCategory = result?._source === 'backend' ? result.category : result?.categories;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={() => { stopCamera(); onBack(); }} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Scan Product</h1>
          <p className="text-xs text-gray-400">Checks Skintel registry first, then public DB</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        <div className="flex bg-gray-100 rounded-2xl p-1 mb-5">
          <button onClick={() => { setMode('photo'); stopCamera(); }} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${mode==='photo'?'bg-white shadow text-gray-900':'text-gray-500'}`}>📷 Photo Scan</button>
          <button onClick={() => { setMode('manual'); stopCamera(); }} className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${mode==='manual'?'bg-white shadow text-gray-900':'text-gray-500'}`}>⌨️ Manual Entry</button>
        </div>

        {mode === 'photo' && (
          <div className="bg-white rounded-3xl p-5 mb-5 shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-900 mb-4">📷 Scan Barcode with Camera</h3>
            {cameraActive ? (
              <div className="relative mb-4">
                <video ref={videoRef} autoPlay playsInline className="w-full rounded-2xl bg-black" />
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-64 h-32 border-2 border-pink-400 rounded-xl relative">
                    <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-pink-500 rounded-tl-lg" />
                    <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-pink-500 rounded-tr-lg" />
                    <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-pink-500 rounded-bl-lg" />
                    <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-pink-500 rounded-br-lg" />
                    <div className="absolute inset-0 flex items-center justify-center"><div className="w-full h-0.5 bg-pink-400 opacity-60 animate-pulse" /></div>
                  </div>
                </div>
                <canvas ref={canvasRef} className="hidden" />
              </div>
            ) : photoPreview ? (
              <img src={photoPreview} alt="Scanned" className="w-full rounded-2xl mb-4 max-h-48 object-contain bg-gray-50" />
            ) : (
              <div className="bg-gray-50 rounded-2xl p-8 text-center mb-4 border-2 border-dashed border-gray-200">
                <Camera size={40} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Use camera or upload a barcode photo</p>
              </div>
            )}
            {scanningPhoto && (
              <div className="flex items-center justify-center gap-2 py-3 mb-3 bg-pink-50 rounded-2xl">
                <Loader2 size={18} className="text-pink-500 animate-spin" />
                <p className="text-sm text-pink-600 font-semibold">Reading barcode with AI...</p>
              </div>
            )}
            <div className="flex gap-2">
              {cameraActive ? (
                <>
                  <button onClick={captureFromCamera} className="flex-1 bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm hover:bg-pink-600">📸 Capture</button>
                  <button onClick={stopCamera} className="px-4 bg-gray-200 text-gray-700 rounded-2xl py-3 font-semibold text-sm">Cancel</button>
                </>
              ) : (
                <>
                  <button onClick={startCamera} className="flex-1 bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm hover:bg-pink-600 flex items-center justify-center gap-2"><Camera size={16} /> Open Camera</button>
                  <button onClick={() => fileRef.current?.click()} className="flex-1 bg-gray-100 text-gray-700 rounded-2xl py-3 font-semibold text-sm hover:bg-gray-200 flex items-center justify-center gap-2"><Image size={16} /> Upload Photo</button>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0])} />
            <p className="text-xs text-gray-400 text-center mt-3">Point at the barcode on the back of the product</p>
          </div>
        )}

        {mode === 'manual' && (
          <div className="bg-white rounded-3xl p-5 mb-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4"><Keyboard size={18} className="text-pink-500" /><h3 className="font-bold text-gray-900">Manual Barcode Entry</h3></div>
            <input value={barcode} onChange={e => setBarcode(e.target.value)} onKeyDown={e => e.key==='Enter' && manualLookup()}
              placeholder="Enter barcode (e.g. 3059500007198)"
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-3" />
            <div className="flex flex-wrap gap-2 mb-3">
              {[['3059500007198','Cetaphil'],['3018390025543','CeraVe'],['4005808249831','NIVEA'],['0086800791218','Neutrogena']].map(([code,label]) => (
                <button key={code} onClick={() => setBarcode(code)} className="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50">{label}</button>
              ))}
            </div>
            <button onClick={manualLookup} disabled={loading} className="w-full bg-gray-900 text-white rounded-2xl py-3 font-semibold text-sm disabled:opacity-50 hover:bg-gray-800">
              {loading ? '🔍 Looking up...' : '🔍 Lookup Product'}
            </button>
          </div>
        )}

        {barcode && mode==='photo' && !scanningPhoto && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-3 mb-4 flex items-center gap-3">
            <span className="text-green-500">✅</span>
            <div><p className="text-xs text-green-600 font-semibold">Barcode detected</p><p className="text-sm font-mono font-bold text-green-800">{barcode}</p></div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
            <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {loading && (
          <div className="bg-white rounded-2xl p-5 text-center shadow-sm border border-gray-100 mb-5">
            <Loader2 size={28} className="text-pink-400 animate-spin mx-auto mb-2" />
            <p className="text-sm text-gray-600 font-semibold">Looking up in Skintel registry...</p>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">✅ Product Found</h3>
              {source === 'backend'
                ? <span className="text-xs bg-pink-100 text-pink-700 px-3 py-1 rounded-full font-semibold">📦 Skintel DB</span>
                : <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold flex items-center gap-1"><WifiOff size={10}/>Public DB</span>}
            </div>
            <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-2xl p-4 mb-4 text-center">
              <div className="text-4xl mb-2">🧴</div>
              <div className="font-bold text-lg text-gray-900">{displayName}</div>
              <div className="text-sm text-gray-500">{displayBrand}</div>
              {displayCategory && <div className="text-xs text-gray-400 mt-1">{displayCategory}</div>}
            </div>
            {source === 'backend' && (
              <div className="flex gap-2 mb-4">
                <span className={`flex-1 text-center text-xs px-3 py-2 rounded-xl font-semibold ${displayStatus==='authentic'?'bg-green-100 text-green-700':displayStatus==='flagged'?'bg-yellow-100 text-yellow-700':'bg-red-100 text-red-700'}`}>
                  {displayStatus==='authentic'?'✓ Authentic':displayStatus==='flagged'?'⚠ Flagged':'✕ Counterfeit'}
                </span>
                <span className={`flex-1 text-center text-xs px-3 py-2 rounded-xl font-semibold ${displaySafety==='safe'?'bg-green-50 text-green-600':displaySafety==='caution'?'bg-yellow-50 text-yellow-600':'bg-red-50 text-red-600'}`}>
                  {displaySafety==='safe'?'🟢 Safe':displaySafety==='caution'?'🟡 Caution':'🔴 Avoid'}
                </span>
              </div>
            )}
            {displayIngredients && (
              <>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Ingredients Preview</p>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {displayIngredients.split(',').slice(0,10).map((ing: string, i: number) => (
                    <span key={i} className="text-xs px-2.5 py-1 bg-gray-100 rounded-full text-gray-700">{ing.trim()}</span>
                  ))}
                </div>
                <button onClick={() => onCheckIngredients(displayIngredients)}
                  className="w-full bg-pink-50 text-pink-600 border border-pink-200 rounded-2xl py-2.5 font-semibold text-sm hover:bg-pink-100">
                  🧪 Check Ingredient Safety with AI
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {toast && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">{toast}</div>}
    </div>
  );
};
