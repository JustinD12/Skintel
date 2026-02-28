import React, { useState, useEffect } from 'react';
import { ArrowLeft, Plus, Trash2, Loader2, RefreshCw, WifiOff } from 'lucide-react';
import { getProducts, createProduct, deleteProduct, getProductStats, ApiProduct } from '../lib/api';
import { defaultProducts } from '../lib/data';

interface ProductsScreenProps {
  onBack: () => void;
}

const statusStyle = (s: string) =>
  s === 'authentic' ? 'bg-green-100 text-green-700' :
  s === 'flagged' ? 'bg-yellow-100 text-yellow-700' :
  'bg-red-100 text-red-700';

const statusLabel = (s: string) =>
  s === 'authentic' ? '✓ Authentic' : s === 'flagged' ? '⚠ Flagged' : '✕ Counterfeit';

export const ProductsScreen = ({ onBack }: ProductsScreenProps) => {
  const [products, setProducts] = useState<ApiProduct[]>([]);
  const [stats, setStats] = useState({ total: 0, authentic: 0, flagged: 0, counterfeit: 0 });
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState('');
  const [form, setForm] = useState({ name: '', brand: '', barcode: '', category: 'Serum', status: 'authentic' as const, safetyRating: 'safe' as const, ingredients: '', notes: '' });

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3000); };

  const load = async (q?: string) => {
    setLoading(true);
    try {
      const [data, s] = await Promise.all([getProducts(q), getProductStats()]);
      setProducts(data); setStats(s); setOffline(false);
    } catch {
      // Backend offline — use hardcoded fallback
      setOffline(true);
      const fallback: ApiProduct[] = defaultProducts.map(p => ({
        id: p.id, name: p.name, brand: p.brand, barcode: p.sku,
        category: p.cat, ingredients: '', status: p.status,
        safetyRating: 'safe', notes: '', createdAt: p.scanned,
      }));
      setProducts(fallback);
      setStats({ total: fallback.length, authentic: fallback.filter(x=>x.status==='authentic').length, flagged: fallback.filter(x=>x.status==='flagged').length, counterfeit: fallback.filter(x=>x.status==='counterfeit').length });
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const t = setTimeout(() => load(search || undefined), 300);
    return () => clearTimeout(t);
  }, [search]);

  const addProduct = async () => {
    if (!form.name.trim() || !form.brand.trim()) { showToast('⚠️ Enter product name and brand'); return; }
    setSubmitting(true);
    try {
      const created = await createProduct({ ...form, imageUrl: undefined });
      setProducts(prev => [created, ...prev]);
      setStats(prev => ({ ...prev, total: prev.total + 1, [form.status]: (prev as any)[form.status] + 1 }));
      setShowModal(false);
      setForm({ name:'',brand:'',barcode:'',category:'Serum',status:'authentic',safetyRating:'safe',ingredients:'',notes:'' });
      showToast('✅ Product added to Skintel registry!');
    } catch { showToast('❌ Could not add product. Check backend connection.'); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteProduct(id);
      setProducts(prev => prev.filter(p => p.id !== id));
      showToast('🗑️ Product removed');
    } catch { showToast('❌ Could not delete. Backend may be offline.'); }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">Product Registry</h1>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            {offline ? <><WifiOff size={10} className="text-yellow-500" /> Offline — showing local data</> : `${stats.total} products in Skintel DB`}
          </p>
        </div>
        <button onClick={() => load()} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50 mr-1">
          <RefreshCw size={16} className={loading ? 'animate-spin text-pink-400' : 'text-gray-500'} />
        </button>
        {!offline && (
          <button onClick={() => setShowModal(true)} className="w-10 h-10 flex items-center justify-center rounded-full bg-pink-500 text-white shadow-sm hover:bg-pink-600">
            <Plus size={20} />
          </button>
        )}
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        {offline && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-3 mb-4 flex items-center gap-3">
            <WifiOff size={16} className="text-yellow-500 flex-shrink-0" />
            <p className="text-xs text-yellow-700">Backend server offline. Set your server URL in Settings to connect.</p>
          </div>
        )}

        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="🔍 Search products, brand, or barcode..."
          className="w-full bg-white border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 mb-4 shadow-sm" />

        <div className="grid grid-cols-3 gap-3 mb-5">
          {(['authentic','flagged','counterfeit'] as const).map(s => (
            <div key={s} className="bg-white rounded-2xl p-3 text-center shadow-sm border border-gray-100">
              <div className={`text-xl font-bold ${s==='authentic'?'text-green-600':s==='flagged'?'text-yellow-600':'text-red-600'}`}>{(stats as any)[s]}</div>
              <div className="text-xs text-gray-400 capitalize">{s}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 size={28} className="text-pink-400 animate-spin" /></div>
        ) : (
          <div className="space-y-3">
            {products.map(p => (
              <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
                <div className="text-2xl flex-shrink-0">🧴</div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-gray-900 truncate">{p.name}</div>
                  <div className="text-xs text-gray-400">{p.brand}{p.barcode && <> · <span className="font-mono">{p.barcode}</span></>}</div>
                  <div className="flex items-center gap-2 mt-1.5">
                    {p.category && <span className="text-xs bg-pink-50 text-pink-600 rounded-full px-2 py-0.5">{p.category}</span>}
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusStyle(p.status)}`}>{statusLabel(p.status)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${p.safetyRating==='safe'?'bg-green-50 text-green-600':p.safetyRating==='caution'?'bg-yellow-50 text-yellow-600':'bg-red-50 text-red-600'}`}>
                      {p.safetyRating==='safe'?'🟢 Safe':p.safetyRating==='caution'?'🟡 Caution':'🔴 Avoid'}
                    </span>
                  </div>
                </div>
                {!offline && (
                  <button onClick={() => handleDelete(p.id)} className="w-8 h-8 flex items-center justify-center rounded-full text-gray-300 hover:text-red-400 hover:bg-red-50 flex-shrink-0">
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {products.length === 0 && <div className="text-center py-12 text-gray-400 text-sm">No products found</div>}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={() => setShowModal(false)}>
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-5">Add Product to Registry</h3>
            <div className="space-y-3 mb-5">
              <input value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} placeholder="Product name *" className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
              <input value={form.brand} onChange={e => setForm(f=>({...f,brand:e.target.value}))} placeholder="Brand *" className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
              <input value={form.barcode} onChange={e => setForm(f=>({...f,barcode:e.target.value}))} placeholder="Barcode (optional)" className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400" />
              <div className="grid grid-cols-2 gap-3">
                <select value={form.status} onChange={e => setForm(f=>({...f,status:e.target.value as any}))} className="border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400">
                  <option value="authentic">✓ Authentic</option>
                  <option value="flagged">⚠ Flagged</option>
                  <option value="counterfeit">✕ Counterfeit</option>
                </select>
                <select value={form.safetyRating} onChange={e => setForm(f=>({...f,safetyRating:e.target.value as any}))} className="border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400">
                  <option value="safe">🟢 Safe</option>
                  <option value="caution">🟡 Caution</option>
                  <option value="avoid">🔴 Avoid</option>
                </select>
              </div>
              <select value={form.category} onChange={e => setForm(f=>({...f,category:e.target.value}))} className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400">
                {['Serum','Moisturizer','Toner','Cleanser','SPF','Mask','Sunscreen','Body Cream','Eye Cream'].map(c=><option key={c}>{c}</option>)}
              </select>
              <textarea value={form.ingredients} onChange={e => setForm(f=>({...f,ingredients:e.target.value}))} placeholder="Ingredients list (comma-separated, optional)" rows={3} className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 resize-none" />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-2xl border border-gray-200 text-sm font-semibold text-gray-600">Cancel</button>
              <button onClick={addProduct} disabled={submitting} className="flex-1 py-3 rounded-2xl bg-pink-500 text-white text-sm font-semibold disabled:opacity-50">
                {submitting ? 'Adding...' : 'Add Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-sm px-5 py-2.5 rounded-full shadow-lg z-50 whitespace-nowrap">{toast}</div>}
    </div>
  );
};
