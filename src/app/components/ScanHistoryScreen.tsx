import React, { useState, useEffect } from 'react';
import { ArrowLeft, Trash2, Clock, FlaskConical, ScanLine, Sparkles } from 'lucide-react';
import { saveScan, getScansByUser, deleteScan as dbDeleteScan, clearUserScans, ScanRecord } from '../lib/database';

export interface HistoryEntry {
  id?: number;
  type: 'scan' | 'ingredient' | 'skin' | 'ocr' | 'authenticity' | 'health';
  title: string;
  subtitle: string;
  result_data?: string;
  date?: string;
}

// Helper used by other screens to save to history
export async function saveToHistory(entry: Omit<HistoryEntry, 'id' | 'date'>) {
  try {
    const userStr = localStorage.getItem('skintel_current_user');
    const email = userStr ? JSON.parse(userStr).email : 'guest@skintel.app';
    await saveScan({
      user_email: email,
      type: entry.type as ScanRecord['type'],
      title: entry.title,
      subtitle: entry.subtitle,
      result_data: entry.result_data,
    });
  } catch (e) {
    console.error('Failed to save history:', e);
  }
}

interface ScanHistoryScreenProps {
  onBack: () => void;
}

const typeIcon = (type: string) => {
  if (type === 'scan' || type === 'ocr') return <ScanLine size={18} className="text-blue-500" />;
  if (type === 'ingredient' || type === 'health') return <FlaskConical size={18} className="text-green-500" />;
  return <Sparkles size={18} className="text-pink-500" />;
};

const typeBg = (type: string) => {
  if (type === 'scan' || type === 'ocr') return 'bg-blue-50';
  if (type === 'ingredient' || type === 'health') return 'bg-green-50';
  return 'bg-pink-50';
};

const typeLabel = (type: string) => {
  if (type === 'scan') return 'Product Scan';
  if (type === 'ingredient') return 'Ingredient Check';
  if (type === 'skin') return 'Skin Analysis';
  if (type === 'ocr') return 'Label Scan';
  if (type === 'authenticity') return 'Authenticity Check';
  if (type === 'health') return 'Health Standards';
  return type;
};

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export const ScanHistoryScreen = ({ onBack }: ScanHistoryScreenProps) => {
  const [history, setHistory] = useState<ScanRecord[]>([]);
  const [filter, setFilter] = useState<'all' | 'scan' | 'ingredient' | 'skin'>('all');
  const [loading, setLoading] = useState(true);

  const getUserEmail = () => {
    try { return JSON.parse(localStorage.getItem('skintel_current_user') || '{}').email || 'guest@skintel.app'; } catch { return 'guest@skintel.app'; }
  };

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await getScansByUser(getUserEmail());
      setHistory(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadHistory(); }, []);

  const deleteEntry = async (id: number) => {
    await dbDeleteScan(id);
    setHistory(prev => prev.filter(h => h.id !== id));
  };

  const clearAll = async () => {
    await clearUserScans(getUserEmail());
    setHistory([]);
  };

  const filtered = filter === 'all' ? history : history.filter(h => h.type === filter);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center justify-between px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Scan History</h1>
            <p className="text-xs text-gray-400">{history.length} records saved</p>
          </div>
        </div>
        {history.length > 0 && (
          <button onClick={clearAll} className="text-xs text-red-400 hover:text-red-600 font-semibold">Clear All</button>
        )}
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
          {(['all', 'scan', 'ingredient', 'skin'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${filter === f ? 'bg-pink-500 text-white shadow' : 'bg-white text-gray-500 border border-gray-200'}`}>
              {f === 'all' ? '📋 All' : f === 'scan' ? '📷 Scans' : f === 'ingredient' ? '🧪 Ingredients' : '✨ Skin Analysis'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-gray-400">Loading history...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Clock size={48} className="text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 font-semibold">No history yet</p>
            <p className="text-gray-400 text-sm mt-1">Your scans and analyses will appear here</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(entry => (
              <div key={entry.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${typeBg(entry.type)}`}>
                  {typeIcon(entry.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs text-gray-400 font-medium">{typeLabel(entry.type)}</span>
                      <p className="font-semibold text-gray-900 text-sm leading-tight">{entry.title}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{entry.subtitle}</p>
                    </div>
                    <button onClick={() => entry.id && deleteEntry(entry.id)} className="text-gray-300 hover:text-red-400 flex-shrink-0 mt-1">
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-gray-300 mt-2">{entry.created_at ? formatDate(entry.created_at) : ''}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
