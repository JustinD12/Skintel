import React, { useState, useEffect } from 'react';
import { ArrowLeft, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { getSkinAnalysesByUser, SkinAnalysisRecord } from '../lib/database';

interface SkinHistoryCompareProps {
  onBack: () => void;
  userEmail: string;
}

const formatDate = (iso: string) => new Date(iso).toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

const MetricCompare = ({ label, val1, val2, color, higherIsBetter = true }: { label: string; val1: number; val2: number; color: string; higherIsBetter?: boolean }) => {
  const diff = val2 - val1;
  const improved = higherIsBetter ? diff > 0 : diff < 0;
  const worsened = higherIsBetter ? diff < 0 : diff > 0;
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-semibold text-gray-600">{label}</span>
        <div className="flex items-center gap-1.5">
          {diff !== 0 && (
            <span className={`text-xs font-bold flex items-center gap-0.5 ${improved ? 'text-green-600' : 'text-red-500'}`}>
              {improved ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {diff > 0 ? '+' : ''}{diff}%
            </span>
          )}
          {diff === 0 && <span className="text-xs text-gray-400 flex items-center gap-0.5"><Minus size={12} /> No change</span>}
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <div className="flex-1">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${color} opacity-50`} style={{ width: `${val1}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-0.5 text-center">{val1}%</p>
        </div>
        <span className="text-xs text-gray-300">→</span>
        <div className="flex-1">
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${color}`} style={{ width: `${val2}%` }} />
          </div>
          <p className="text-xs text-gray-400 mt-0.5 text-center">{val2}%</p>
        </div>
      </div>
    </div>
  );
};

export const SkinHistoryCompare = ({ onBack, userEmail }: SkinHistoryCompareProps) => {
  const [analyses, setAnalyses] = useState<SkinAnalysisRecord[]>([]);
  const [selected1, setSelected1] = useState<number>(0);
  const [selected2, setSelected2] = useState<number>(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const data = await getSkinAnalysesByUser(userEmail);
      setAnalyses(data);
      setLoading(false);
    };
    load();
  }, [userEmail]);

  const a1 = analyses[selected1];
  const a2 = analyses[selected2];

  const getOverallTrend = () => {
    if (!a1 || !a2) return null;
    const hydrationDiff = a2.hydration - a1.hydration;
    const oilinessDiff = a2.oiliness - a1.oiliness;
    const score = hydrationDiff - (oilinessDiff * 0.5);
    if (score > 5) return { label: 'Improving 📈', color: 'text-green-600', bg: 'bg-green-50' };
    if (score < -5) return { label: 'Declining 📉', color: 'text-red-500', bg: 'bg-red-50' };
    return { label: 'Stable ➡️', color: 'text-blue-600', bg: 'bg-blue-50' };
  };

  const trend = getOverallTrend();

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex items-center gap-4 px-6 pt-12 pb-5 bg-white border-b border-gray-100 sticky top-0 z-10">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center rounded-full border border-gray-200 hover:bg-gray-50">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Skin Progress</h1>
          <p className="text-xs text-gray-400">Compare past analyses</p>
        </div>
      </div>

      <div className="flex-1 px-5 py-5 pb-32 overflow-y-auto">
        {loading ? (
          <p className="text-center text-gray-400 py-20">Loading analyses...</p>
        ) : analyses.length < 2 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">📊</p>
            <p className="font-bold text-gray-700">Need at least 2 analyses</p>
            <p className="text-sm text-gray-400 mt-2">Do {2 - analyses.length} more skin scan{analyses.length === 0 ? 's' : ''} to compare progress</p>
          </div>
        ) : (
          <>
            {/* Selector */}
            <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
              <h3 className="font-bold text-gray-900 mb-4">Select Analyses to Compare</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Earlier Scan</p>
                  <select value={selected1} onChange={e => setSelected1(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400">
                    {analyses.map((a, i) => (
                      <option key={i} value={i} disabled={i === selected2}>{formatDate(a.created_at || '')} — {a.skin_type}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Later Scan</p>
                  <select value={selected2} onChange={e => setSelected2(Number(e.target.value))}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-pink-400">
                    {analyses.map((a, i) => (
                      <option key={i} value={i} disabled={i === selected1}>{formatDate(a.created_at || '')} — {a.skin_type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {a1 && a2 && a1 !== a2 && (
              <>
                {/* Overall trend */}
                {trend && (
                  <div className={`${trend.bg} rounded-3xl p-5 mb-5 border border-opacity-20`}>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Overall Skin Trend</p>
                    <p className={`text-2xl font-black ${trend.color}`}>{trend.label}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(a1.created_at || '')} → {formatDate(a2.created_at || '')}
                    </p>
                  </div>
                )}

                {/* Skin type change */}
                {a1.skin_type !== a2.skin_type && (
                  <div className="bg-purple-50 rounded-2xl p-4 mb-4 border border-purple-100">
                    <p className="text-xs font-bold text-purple-700">Skin Type Changed</p>
                    <p className="text-sm text-purple-800 mt-1 font-semibold capitalize">{a1.skin_type} → {a2.skin_type}</p>
                  </div>
                )}

                {/* Metric comparisons */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
                  <h3 className="font-bold text-gray-900 mb-4">📊 Metric Comparison</h3>
                  <div className="flex justify-between text-xs text-gray-400 mb-3">
                    <span>{formatDate(a1.created_at || '')}</span>
                    <span>{formatDate(a2.created_at || '')}</span>
                  </div>
                  <MetricCompare label="💧 Hydration" val1={a1.hydration} val2={a2.hydration} color="bg-blue-400" higherIsBetter={true} />
                  <MetricCompare label="✨ Oiliness" val1={a1.oiliness} val2={a2.oiliness} color="bg-yellow-400" higherIsBetter={false} />
                </div>

                {/* Acne comparison */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-5">
                  <h3 className="font-bold text-gray-900 mb-3">🔴 Acne Severity</h3>
                  <div className="flex gap-3">
                    <div className="flex-1 bg-gray-50 rounded-2xl p-3 text-center">
                      <p className="text-xs text-gray-400 mb-1">{formatDate(a1.created_at || '')}</p>
                      <p className="font-bold text-gray-800 capitalize">{a1.acne_severity}</p>
                    </div>
                    <div className="flex items-center text-gray-300 text-lg">→</div>
                    <div className={`flex-1 rounded-2xl p-3 text-center ${a2.acne_severity === 'none' ? 'bg-green-50' : a2.acne_severity === 'mild' ? 'bg-yellow-50' : 'bg-red-50'}`}>
                      <p className="text-xs text-gray-400 mb-1">{formatDate(a2.created_at || '')}</p>
                      <p className={`font-bold capitalize ${a2.acne_severity === 'none' ? 'text-green-700' : a2.acne_severity === 'mild' ? 'text-yellow-700' : 'text-red-700'}`}>{a2.acne_severity}</p>
                    </div>
                  </div>
                </div>

                {/* Summaries */}
                <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100">
                  <h3 className="font-bold text-gray-900 mb-3">📝 Analysis Summaries</h3>
                  <div className="mb-3 pb-3 border-b border-gray-50">
                    <p className="text-xs font-semibold text-gray-400 mb-1">{formatDate(a1.created_at || '')}</p>
                    <p className="text-sm text-gray-700">{a1.summary}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-pink-500 mb-1">{formatDate(a2.created_at || '')} (Latest)</p>
                    <p className="text-sm text-gray-700">{a2.summary}</p>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};
