import React, { useState, useRef } from 'react';
import { ArrowLeft, Camera, FileText, Loader2 } from 'lucide-react';
import { getApiKey } from '../lib/ai';
import { saveToHistory } from './ScanHistoryScreen';

interface OCRScreenProps {
  onBack: () => void;
  onCheckIngredients: (text: string) => void;
}

export const OCRScreen = ({ onBack, onCheckIngredients }: OCRScreenProps) => {
  const [image, setImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState('');
  const [manualText, setManualText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const handleImage = async (file: File) => {
    setError(''); setExtractedText('');
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      setImage(dataUrl);
      const base64 = dataUrl.split(',')[1];
      const mediaType = file.type;
      const key = getApiKey();

      if (!key) { setError('Please set your OpenAI API key in Settings first.'); return; }

      setLoading(true);
      try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            max_tokens: 800,
            messages: [{
              role: 'user',
              content: [
                { type: 'image_url', image_url: { url: `data:${mediaType};base64,${base64}` } },
                { type: 'text', text: 'Look at this product label. Extract ONLY the ingredients list text as written. If no ingredients list is visible, reply: NO_INGREDIENTS_FOUND' }
              ]
            }]
          })
        });

        if (!response.ok) {
          const err = await response.json().catch(() => ({})) as any;
          setError((err.error?.message || 'API error') + ' — Try pasting ingredients manually below.');
          return;
        }

        const data = await response.json() as any;
        const text = (data.choices?.[0]?.message?.content || '').trim();

        if (!text || text === 'NO_INGREDIENTS_FOUND') {
          setError('Could not find ingredients in this photo. Try a closer, clearer shot — or paste manually below.');
        } else {
          setExtractedText(text);
          showToast('✅ Ingredients extracted!');
          saveToHistory({ type: 'scan', title: 'Label Photo Scan', subtitle: 'OCR ingredient extraction' });
        }
      } catch (e: any) {
        setError('Failed to read label. Paste the ingredients manually below instead.');
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Read Product Label</h1>
          <p className="text-xs text-gray-400">Photo scan or paste ingredients manually</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        <div onClick={() => fileRef.current?.click()}
          className="bg-gradient-to-br from-pink-50 to-rose-50 rounded-3xl p-8 mb-5 border-2 border-dashed border-pink-200 text-center cursor-pointer hover:border-pink-400 transition-colors">
          {image ? (
            <img src={image} alt="Label" className="max-h-48 mx-auto rounded-2xl object-contain" />
          ) : (
            <>
              <div className="w-20 h-20 bg-white rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                <Camera size={36} className="text-pink-400" />
              </div>
              <p className="font-semibold text-gray-700">Tap to upload a label photo</p>
              <p className="text-sm text-gray-400 mt-1">AI will extract the ingredients automatically</p>
            </>
          )}
        </div>

        <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden"
          onChange={e => e.target.files?.[0] && handleImage(e.target.files[0])} />

        {loading && (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100 mb-5">
            <Loader2 size={32} className="text-pink-400 animate-spin mx-auto mb-3" />
            <p className="text-gray-600 font-semibold">Reading label with AI...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5">
            <p className="text-sm text-red-700 font-semibold mb-1">⚠️ Could not read photo</p>
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {extractedText && (
          <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={18} className="text-pink-500" />
              <h3 className="font-bold text-gray-900">Extracted Ingredients</h3>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <p className="text-sm text-gray-700 leading-relaxed">{extractedText}</p>
            </div>
            <button onClick={() => onCheckIngredients(extractedText)}
              className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm hover:bg-pink-600 transition-colors">
              🧪 Check Ingredient Safety with AI
            </button>
          </div>
        )}

        <div className="bg-white rounded-3xl p-5 mb-5 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-900 mb-1">✍️ Paste Ingredients Manually</h3>
          <p className="text-xs text-gray-400 mb-3">Use this if the photo scan did not work</p>
          <textarea value={manualText} onChange={e => setManualText(e.target.value)}
            placeholder="e.g. Aqua, Glycerin, Niacinamide, Sodium Lauryl Sulfate..."
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 transition-colors resize-none h-28" />
          {manualText.trim().length > 5 && (
            <button onClick={() => onCheckIngredients(manualText)}
              className="w-full mt-3 bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm hover:bg-pink-600 transition-colors">
              🧪 Check Ingredient Safety with AI
            </button>
          )}
        </div>

        <div className="bg-blue-50 rounded-3xl p-5 border border-blue-100">
          <h3 className="font-bold text-blue-800 mb-2">📸 Tips for better photo scans</h3>
          <ul className="text-sm text-blue-700 space-y-1.5">
            <li>• Make sure the label is well-lit and clear</li>
            <li>• Hold the camera close and steady</li>
            <li>• Capture just the ingredients section</li>
            <li>• Avoid glare, blur, and shadows</li>
          </ul>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">
          {toast}
        </div>
      )}
    </div>
  );
};
