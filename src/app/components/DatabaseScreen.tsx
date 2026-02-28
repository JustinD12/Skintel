import React, { useState, useEffect } from 'react';
import { ArrowLeft, Database, Users, Clock, BookOpen, Package, Sparkles, Trash2, RefreshCw } from 'lucide-react';
import { initDB, getAllUsers, getDBStats, deleteScan, deleteRoutine, deleteProduct } from '../lib/database';

interface DatabaseScreenProps {
  onBack: () => void;
  currentUserEmail: string;
}

const formatDate = (iso: string) => {
  try { return new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  catch { return iso; }
};

// Load ALL records from a store (not filtered by user)
async function getAllFromStore(storeName: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('SkintelDB', 1);
    request.onsuccess = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(storeName)) { resolve([]); return; }
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      req.onerror = () => reject(req.error);
    };
    request.onerror = () => reject(request.error);
  });
}

export const DatabaseScreen = ({ onBack, currentUserEmail }: DatabaseScreenProps) => {
  const [tab, setTab] = useState<'stats' | 'users' | 'scans' | 'routines' | 'products' | 'analyses'>('stats');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [scans, setScans] = useState<any[]>([]);
  const [routines, setRoutines] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [analyses, setAnalyses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const loadData = async () => {
    setLoading(true);
    try {
      await initDB();
      const [s, u, sc, r, p, a] = await Promise.all([
        getDBStats(),
        getAllUsers(),
        getAllFromStore('scan_history'),
        getAllFromStore('routines'),
        getAllFromStore('products'),
        getAllFromStore('skin_analyses'),
      ]);
      setStats(s); setUsers(u); setScans(sc); setRoutines(r); setProducts(p); setAnalyses(a);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);

  const tabs = [
    { key: 'stats', label: 'Overview', icon: <Database size={14} /> },
    { key: 'users', label: `Users`, icon: <Users size={14} /> },
    { key: 'scans', label: `Scans`, icon: <Clock size={14} /> },
    { key: 'routines', label: `Routines`, icon: <BookOpen size={14} /> },
    { key: 'products', label: `Products`, icon: <Package size={14} /> },
    { key: 'analyses', label: `Analyses`, icon: <Sparkles size={14} /> },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center justify-between px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Database Viewer</h1>
            <p className="text-xs text-gray-400">IndexedDB — SkintelDB</p>
          </div>
        </div>
        <button onClick={loadData} className="w-9 h-9 flex items-center justify-center rounded-full bg-pink-50 text-pink-500 hover:bg-pink-100">
          <RefreshCw size={16} />
        </button>
      </div>

      {/* Tab bar */}
      <div className="flex overflow-x-auto bg-white border-b border-gray-100 px-4 gap-1 py-2">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${tab === t.key ? 'bg-pink-500 text-white' : 'text-gray-500 hover:bg-gray-100'}`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        {loading ? (
          <div className="text-center py-20">
            <RefreshCw size={32} className="text-pink-400 animate-spin mx-auto mb-3" />
            <p className="text-gray-400">Loading database...</p>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            {tab === 'stats' && stats && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-pink-500 to-rose-500 rounded-3xl p-5 text-white">
                  <p className="text-xs font-semibold opacity-80 uppercase tracking-wider mb-1">Database</p>
                  <p className="text-2xl font-black">SkintelDB</p>
                  <p className="text-xs opacity-70 mt-1">IndexedDB • Version 1 • 5 Tables</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Users', value: users.length, icon: '👤', color: 'bg-blue-50 text-blue-600' },
                    { label: 'Scan Records', value: scans.length, icon: '📋', color: 'bg-green-50 text-green-600' },
                    { label: 'Routines', value: routines.length, icon: '📖', color: 'bg-purple-50 text-purple-600' },
                    { label: 'Products', value: products.length, icon: '🧴', color: 'bg-orange-50 text-orange-600' },
                    { label: 'Skin Analyses', value: analyses.length, icon: '✨', color: 'bg-pink-50 text-pink-600' },
                  ].map(s => (
                    <div key={s.label} className={`${s.color} rounded-2xl p-4`}>
                      <p className="text-2xl mb-1">{s.icon}</p>
                      <p className="text-2xl font-black">{s.value}</p>
                      <p className="text-xs font-semibold opacity-70">{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-white rounded-2xl p-4 border border-gray-100">
                  <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wider">Table Structure</p>
                  {[
                    { name: 'users', fields: 'id, name, email, password, skin_type, created_at' },
                    { name: 'scan_history', fields: 'id, user_email, type, title, subtitle, result_data, created_at' },
                    { name: 'routines', fields: 'id, user_email, skin_type, concerns, routine_data, created_at' },
                    { name: 'products', fields: 'id, user_email, barcode, name, brand, ingredients, safety_rating, created_at' },
                    { name: 'skin_analyses', fields: 'id, user_email, skin_type, hydration, oiliness, acne_severity, summary, analysis_data, created_at' },
                  ].map(t => (
                    <div key={t.name} className="mb-3 pb-3 border-b border-gray-50 last:border-0 last:mb-0 last:pb-0">
                      <p className="text-sm font-bold text-gray-800 font-mono">{t.name}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{t.fields}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Users */}
            {tab === 'users' && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{users.length} records in users table</p>
                {users.length === 0 ? <p className="text-center text-gray-400 py-10">No users found</p> : (
                  <div className="space-y-3">
                    {users.map(u => (
                      <div key={u.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-400 font-mono">id: {u.id}</p>
                        <p className="font-semibold text-gray-900">{u.name}</p>
                        <p className="text-sm text-gray-500">{u.email}</p>
                        <p className="text-xs text-gray-300 mt-2">{formatDate(u.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Scans */}
            {tab === 'scans' && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{scans.length} records in scan_history table</p>
                {scans.length === 0 ? <p className="text-center text-gray-400 py-10">No scans found — try using some features first!</p> : (
                  <div className="space-y-3">
                    {scans.map(s => (
                      <div key={s.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <p className="text-xs text-gray-400 font-mono">id: {s.id} · {s.user_email}</p>
                            <p className="font-semibold text-gray-900 text-sm">{s.title}</p>
                            <p className="text-xs text-gray-500">{s.subtitle}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold mt-1 inline-block ${s.type === 'scan' ? 'bg-blue-100 text-blue-700' : s.type === 'ingredient' ? 'bg-green-100 text-green-700' : 'bg-pink-100 text-pink-700'}`}>{s.type}</span>
                          </div>
                          <button onClick={async () => { await deleteScan(s.id); loadData(); showToast('Deleted!'); }} className="text-gray-300 hover:text-red-400 ml-2">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-300 mt-2">{formatDate(s.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Routines */}
            {tab === 'routines' && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{routines.length} records in routines table</p>
                {routines.length === 0 ? <p className="text-center text-gray-400 py-10">No routines saved yet — generate one first!</p> : (
                  <div className="space-y-3">
                    {routines.map(r => (
                      <div key={r.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs text-gray-400 font-mono">id: {r.id} · {r.user_email}</p>
                            <p className="font-semibold text-gray-900">{r.skin_type} skin</p>
                            <p className="text-xs text-gray-500">{Array.isArray(r.concerns) ? r.concerns.join(', ') : r.concerns}</p>
                          </div>
                          <button onClick={async () => { await deleteRoutine(r.id); loadData(); showToast('Deleted!'); }} className="text-gray-300 hover:text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-300 mt-2">{formatDate(r.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Products */}
            {tab === 'products' && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{products.length} records in products table</p>
                {products.length === 0 ? <p className="text-center text-gray-400 py-10">No products scanned yet — try the barcode scanner!</p> : (
                  <div className="space-y-3">
                    {products.map(p => (
                      <div key={p.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-xs text-gray-400 font-mono">id: {p.id} · {p.user_email}</p>
                            <p className="font-semibold text-gray-900">{p.name}</p>
                            <p className="text-xs text-gray-500">{p.brand}</p>
                          </div>
                          <button onClick={async () => { await deleteProduct(p.id); loadData(); showToast('Deleted!'); }} className="text-gray-300 hover:text-red-400">
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-gray-300 mt-2">{formatDate(p.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Analyses */}
            {tab === 'analyses' && (
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">{analyses.length} records in skin_analyses table</p>
                {analyses.length === 0 ? <p className="text-center text-gray-400 py-10">No skin analyses yet — scan your face first!</p> : (
                  <div className="space-y-3">
                    {analyses.map(a => (
                      <div key={a.id} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
                        <p className="text-xs text-gray-400 font-mono">id: {a.id} · {a.user_email}</p>
                        <p className="font-semibold text-gray-900 capitalize">{a.skin_type} skin</p>
                        <div className="flex gap-3 mt-1">
                          <span className="text-xs text-gray-500">💧 {a.hydration}%</span>
                          <span className="text-xs text-gray-500">✨ {a.oiliness}%</span>
                          <span className="text-xs text-gray-500">Acne: {a.acne_severity}</span>
                        </div>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-2">{a.summary}</p>
                        <p className="text-xs text-gray-300 mt-2">{formatDate(a.created_at)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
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
