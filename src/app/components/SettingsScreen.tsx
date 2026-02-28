import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, XCircle, Key, Server, Wifi, WifiOff } from 'lucide-react';
import { getApiKey, saveApiKey, testApiKey } from '../lib/ai';
import { getApiBaseUrl, setApiBaseUrl, checkBackendConnection } from '../lib/api';

interface SettingsScreenProps {
  onBack: () => void;
}

export const SettingsScreen = ({ onBack }: SettingsScreenProps) => {
  const [key, setKey] = useState(getApiKey());
  const [keyStatus, setKeyStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle');
  const [keyMsg, setKeyMsg] = useState('');

  const [serverUrl, setServerUrl] = useState(getApiBaseUrl());
  const [serverStatus, setServerStatus] = useState<'idle' | 'testing' | 'ok' | 'fail'>('idle');
  const [serverMsg, setServerMsg] = useState('');

  const [toast, setToast] = useState('');

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 3000); };

  // Test connection on mount
  useEffect(() => {
    checkBackendConnection().then(ok => {
      setServerStatus(ok ? 'ok' : 'fail');
      setServerMsg(ok ? '✅ Connected to Skintel backend!' : '❌ Backend not reachable. Check URL or start your server.');
    });
  }, []);

  const saveKey = async () => {
    const trimmed = key.trim();
    if (!trimmed.startsWith('sk-')) { setKeyStatus('fail'); setKeyMsg('Invalid key format. OpenAI keys start with "sk-..."'); return; }
    saveApiKey(trimmed);
    setKeyStatus('testing'); setKeyMsg('Testing connection...');
    try {
      const ok = await testApiKey(trimmed);
      if (ok) { setKeyStatus('ok'); setKeyMsg('✅ API key works! AI features are active.'); showToast('✅ Key saved!'); }
      else { setKeyStatus('fail'); setKeyMsg('❌ Key failed. Please check and try again.'); }
    } catch (e: any) { setKeyStatus('fail'); setKeyMsg('❌ ' + e.message); }
  };

  const clearKey = () => { saveApiKey(''); setKey(''); setKeyStatus('idle'); setKeyMsg(''); showToast('🗑️ API key cleared'); };

  const saveServer = async () => {
    const url = serverUrl.trim().replace(/\/$/, '');
    if (!url.startsWith('http')) { setServerStatus('fail'); setServerMsg('URL must start with http:// or https://'); return; }
    setApiBaseUrl(url);
    setServerStatus('testing'); setServerMsg('Testing connection...');
    try {
      const ok = await checkBackendConnection();
      if (ok) { setServerStatus('ok'); setServerMsg('✅ Connected to Skintel backend!'); showToast('✅ Backend connected!'); }
      else { setServerStatus('fail'); setServerMsg('❌ Could not connect. Make sure your SkintelWeb server is running.'); }
    } catch { setServerStatus('fail'); setServerMsg('❌ Connection failed.'); }
  };

  const backendConnected = serverStatus === 'ok';
  const aiConnected = !!getApiKey();

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">

        {/* Connection status overview */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Connection Status</p>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Server size={15} className="text-gray-400" />
                <span className="text-sm text-gray-600">Skintel Backend</span>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 ${backendConnected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                {backendConnected ? <Wifi size={10}/> : <WifiOff size={10}/>}
                {backendConnected ? 'Connected' : 'Offline'}
              </span>
            </div>
            {[
              { label: 'Product Registry (Barcode scan)', active: backendConnected },
              { label: 'Brand Validation (Authenticity)', active: backendConnected },
              { label: 'Ingredient Database', active: backendConnected },
            ].map(f => (
              <div key={f.label} className="flex items-center justify-between pl-5">
                <span className="text-xs text-gray-400">{f.label}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${f.active ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-600'}`}>
                  {f.active ? '✓ Live' : '⚠ Offline mode'}
                </span>
              </div>
            ))}

            <div className="border-t border-gray-100 pt-3 mt-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Key size={15} className="text-gray-400" />
                  <span className="text-sm text-gray-600">OpenAI (AI Features)</span>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${aiConnected ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                  {aiConnected ? '✓ Active' : '⚠ No key'}
                </span>
              </div>
              {[
                { label: 'Ingredient AI Analysis', active: aiConnected },
                { label: 'Skin Analysis & Routine', active: aiConnected },
                { label: 'OCR Label Reading', active: aiConnected },
              ].map(f => (
                <div key={f.label} className="flex items-center justify-between pl-5 mt-1">
                  <span className="text-xs text-gray-400">{f.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${f.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                    {f.active ? '✓ Live' : '⚠ Needs key'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Backend server URL */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <div className="flex items-center gap-2 mb-1">
            <Server size={18} className="text-pink-500" />
            <h3 className="font-bold text-gray-900">Skintel Backend URL</h3>
          </div>
          <p className="text-xs text-gray-400 mb-4">The address where your SkintelWeb server is running. This connects the app to your real product, brand, and ingredient database.</p>
          <input
            value={serverUrl}
            onChange={e => setServerUrl(e.target.value)}
            placeholder="http://localhost:5000"
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm font-mono outline-none focus:border-pink-400 mb-3"
          />
          {serverMsg && (
            <div className={`flex items-start gap-2 text-sm mb-3 ${serverStatus==='ok'?'text-green-600':serverStatus==='fail'?'text-red-600':'text-gray-500'}`}>
              {serverStatus==='ok' ? <CheckCircle size={16} className="mt-0.5 flex-shrink-0"/> : serverStatus==='fail' ? <XCircle size={16} className="mt-0.5 flex-shrink-0"/> : null}
              {serverMsg}
            </div>
          )}
          <button onClick={saveServer} disabled={serverStatus==='testing'} className="w-full py-3 rounded-2xl bg-pink-500 text-white text-sm font-semibold disabled:opacity-50">
            {serverStatus==='testing' ? 'Connecting...' : 'Save & Test Connection'}
          </button>
          <div className="mt-3 p-3 bg-blue-50 rounded-xl">
            <p className="text-xs text-blue-600 font-semibold mb-1">💡 Quick setup:</p>
            <p className="text-xs text-blue-500">• Local (PC): <span className="font-mono">http://localhost:5000</span></p>
            <p className="text-xs text-blue-500">• Fly.io: <span className="font-mono">https://your-app.fly.dev</span></p>
            <p className="text-xs text-blue-500">• Same network: <span className="font-mono">http://192.168.x.x:5000</span></p>
          </div>
        </div>

        {/* OpenAI Key */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
          <div className="flex items-center gap-2 mb-1">
            <Key size={18} className="text-pink-500" />
            <h3 className="font-bold text-gray-900">OpenAI API Key</h3>
          </div>
          <p className="text-xs text-gray-400 mb-4">Required for AI ingredient analysis, skin analysis, OCR label reading, and routine generation.</p>
          <input
            type="password"
            value={key}
            onChange={e => setKey(e.target.value)}
            placeholder="sk-..."
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm font-mono outline-none focus:border-pink-400 mb-3"
          />
          {keyMsg && (
            <div className={`flex items-start gap-2 text-sm mb-3 ${keyStatus==='ok'?'text-green-600':keyStatus==='fail'?'text-red-600':'text-gray-500'}`}>
              {keyStatus==='ok' ? <CheckCircle size={16} className="mt-0.5 flex-shrink-0"/> : keyStatus==='fail' ? <XCircle size={16} className="mt-0.5 flex-shrink-0"/> : null}
              {keyMsg}
            </div>
          )}
          <div className="flex gap-3">
            {getApiKey() && <button onClick={clearKey} className="flex-1 py-3 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-500">Clear</button>}
            <button onClick={saveKey} disabled={keyStatus==='testing'} className="flex-1 py-3 rounded-2xl bg-gray-900 text-white text-sm font-semibold disabled:opacity-50">
              {keyStatus==='testing' ? 'Testing...' : 'Save & Test Key'}
            </button>
          </div>
        </div>

        <div className="p-3 bg-gray-100 rounded-xl text-xs text-gray-500 text-center">
          🔒 Keys and URLs are stored locally on your device only.
        </div>
      </div>

      {toast && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">{toast}</div>}
    </div>
  );
};
