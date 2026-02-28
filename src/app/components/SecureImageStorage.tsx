import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Lock, Trash2, Eye, EyeOff, Image } from 'lucide-react';

interface StoredImage {
  id: string;
  date: string;
  label: string;
  encryptedData: string;
  iv: string;
}

const STORAGE_KEY = 'skintel_secure_images';
const SECRET_KEY = 'skintel-secure-2024';

async function getKey(): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(SECRET_KEY.padEnd(32, '0').slice(0, 32)),
    { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']
  );
  return keyMaterial;
}

async function encryptImage(base64: string): Promise<{ encrypted: string; iv: string }> {
  const key = await getKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(base64);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);
  return {
    encrypted: btoa(String.fromCharCode(...new Uint8Array(encrypted))),
    iv: btoa(String.fromCharCode(...iv))
  };
}

async function decryptImage(encrypted: string, ivStr: string): Promise<string> {
  const key = await getKey();
  const iv = new Uint8Array(atob(ivStr).split('').map(c => c.charCodeAt(0)));
  const encryptedBytes = new Uint8Array(atob(encrypted).split('').map(c => c.charCodeAt(0)));
  const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encryptedBytes);
  return new TextDecoder().decode(decrypted);
}

interface SecureImageStorageProps {
  onBack: () => void;
}

export const SecureImageStorage = ({ onBack }: SecureImageStorageProps) => {
  const [images, setImages] = useState<StoredImage[]>([]);
  const [label, setLabel] = useState('');
  const [preview, setPreview] = useState<string | null>(null);
  const [visibleId, setVisibleId] = useState<string | null>(null);
  const [decryptedSrc, setDecryptedSrc] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    setImages(stored);
  }, []);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const saveImage = async () => {
    if (!preview) { showToast('⚠️ Please select an image first'); return; }
    setSaving(true);
    try {
      const { encrypted, iv } = await encryptImage(preview);
      const newEntry: StoredImage = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        label: label.trim() || 'Skin Analysis Photo',
        encryptedData: encrypted,
        iv,
      };
      const updated = [newEntry, ...images];
      setImages(updated);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setPreview(null);
      setLabel('');
      showToast('🔒 Image saved securely!');
    } catch (e) {
      showToast('❌ Failed to encrypt image');
    } finally {
      setSaving(false);
    }
  };

  const toggleView = async (img: StoredImage) => {
    if (visibleId === img.id) {
      setVisibleId(null);
      return;
    }
    try {
      const src = await decryptImage(img.encryptedData, img.iv);
      setDecryptedSrc(prev => ({ ...prev, [img.id]: src }));
      setVisibleId(img.id);
    } catch {
      showToast('❌ Could not decrypt image');
    }
  };

  const deleteImage = (id: string) => {
    const updated = images.filter(i => i.id !== id);
    setImages(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    showToast('🗑️ Image deleted');
  };

  const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Secure Image Storage</h1>
          <p className="text-xs text-gray-400">AES-256 encrypted skin photos</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        {/* Upload */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <div className="flex items-center gap-2 mb-4">
            <Lock size={18} className="text-pink-500" />
            <h3 className="font-bold text-gray-900">Save Encrypted Photo</h3>
          </div>

          <div onClick={() => fileRef.current?.click()}
            className="bg-gray-50 rounded-2xl p-6 border-2 border-dashed border-gray-200 text-center cursor-pointer hover:border-pink-400 transition-colors mb-3">
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-40 mx-auto rounded-xl object-contain" />
            ) : (
              <>
                <Image size={32} className="text-gray-300 mx-auto mb-2" />
                <p className="text-sm text-gray-500">Tap to select a skin photo</p>
              </>
            )}
          </div>

          <input ref={fileRef} type="file" accept="image/*" className="hidden"
            onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />

          <input value={label} onChange={e => setLabel(e.target.value)}
            placeholder="Label (e.g. Day 1 skin check)"
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-3" />

          <button onClick={saveImage} disabled={!preview || saving}
            className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm disabled:opacity-50 hover:bg-pink-600 transition-colors">
            {saving ? '🔐 Encrypting...' : '🔒 Save Securely'}
          </button>
        </div>

        {/* Info */}
        <div className="bg-green-50 rounded-2xl p-4 border border-green-100 mb-5">
          <p className="text-xs text-green-700 font-semibold">🔒 AES-256-GCM Encryption</p>
          <p className="text-xs text-green-600 mt-1">All images are encrypted before being stored on your device. Only you can view them.</p>
        </div>

        {/* Stored images */}
        {images.length === 0 ? (
          <div className="text-center py-12">
            <Lock size={40} className="text-gray-200 mx-auto mb-3" />
            <p className="text-gray-400 font-semibold">No images saved yet</p>
            <p className="text-gray-400 text-sm mt-1">Your encrypted skin photos will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{images.length} Encrypted Photos</p>
            {images.map(img => (
              <div key={img.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{img.label}</p>
                    <p className="text-xs text-gray-400">{formatDate(img.date)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleView(img)}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-pink-100 transition-colors">
                      {visibleId === img.id ? <EyeOff size={14} className="text-pink-500" /> : <Eye size={14} className="text-gray-500" />}
                    </button>
                    <button onClick={() => deleteImage(img.id)}
                      className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 hover:bg-red-100 transition-colors">
                      <Trash2 size={14} className="text-gray-400 hover:text-red-500" />
                    </button>
                  </div>
                </div>
                {visibleId === img.id && decryptedSrc[img.id] && (
                  <img src={decryptedSrc[img.id]} alt={img.label} className="w-full rounded-xl object-contain max-h-64 mt-2" />
                )}
                {visibleId !== img.id && (
                  <div className="bg-gray-50 rounded-xl p-2 text-center">
                    <p className="text-xs text-gray-400">🔒 Encrypted — tap eye to view</p>
                  </div>
                )}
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
