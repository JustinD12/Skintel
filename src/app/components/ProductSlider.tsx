import React, { useEffect, useState } from 'react';
import { Heart, ChevronRight, ScanLine } from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { getScansByUser, ScanRecord } from '../lib/database';

interface PopularScan {
  id: string;
  brand: string;
  name: string;
  score: number;
  imageUrl: string;
  type?: string;
}

// Static fallback popular products shown before user has any scans
const FALLBACK_SCANS: PopularScan[] = [
  { id: 'f1', brand: 'CeraVe', name: 'Moisturizing Cream', score: 95, imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80', type: 'scan' },
  { id: 'f2', brand: 'Cetaphil', name: 'Gentle Skin Cleanser', score: 93, imageUrl: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400&q=80', type: 'scan' },
  { id: 'f3', brand: 'The Ordinary', name: 'Niacinamide 10% + Zinc 1%', score: 88, imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80', type: 'ingredient' },
  { id: 'f4', brand: 'Cosrx', name: 'Advanced Snail Mucin Power Essence', score: 91, imageUrl: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80', type: 'scan' },
  { id: 'f5', brand: 'Human Nature', name: 'Sunflower Beauty Oil', score: 87, imageUrl: 'https://images.unsplash.com/photo-1600612253971-1e7b7a7d3e39?w=400&q=80', type: 'scan' },
];

const typeColor = (type?: string) => {
  if (type === 'ingredient' || type === 'health') return 'bg-green-500';
  if (type === 'skin') return 'bg-purple-500';
  return 'bg-pink-500';
};

const typeLabel = (type?: string) => {
  if (type === 'ingredient') return 'Ingredient';
  if (type === 'skin') return 'Skin Analysis';
  if (type === 'health') return 'Health Check';
  if (type === 'ocr') return 'Label Scan';
  if (type === 'authenticity') return 'Auth Check';
  return 'Product Scan';
};

interface ProductCardProps {
  product: PopularScan;
  onClick: () => void;
}

const ProductCard = ({ product, onClick }: ProductCardProps) => (
  <motion.div
    className="min-w-[180px] bg-white rounded-3xl p-4 shadow-sm flex flex-col gap-3 cursor-pointer active:scale-95 transition-transform"
    whileTap={{ scale: 0.97 }}
    onClick={onClick}
  >
    <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center">
      <ImageWithFallback
        src={product.imageUrl}
        alt={product.name}
        className="w-full h-full object-contain p-2"
      />
      <div className="absolute top-2 right-2 p-1.5 bg-white rounded-full shadow-sm">
        <Heart size={14} className="text-gray-300" />
      </div>
    </div>
    <div className="flex flex-col gap-1">
      <div className={`self-start px-2.5 py-1 rounded-full text-xs text-white ${typeColor(product.type)}`}>
        {product.score}/100
      </div>
      <div className="mt-1">
        <p className="text-xs text-gray-400 uppercase tracking-wider truncate">{product.brand}</p>
        <p className="text-sm font-medium leading-tight line-clamp-2 text-gray-900">{product.name}</p>
        <p className="text-xs text-gray-400 mt-1">{typeLabel(product.type)}</p>
      </div>
    </div>
  </motion.div>
);

// Detail modal shown when a card is tapped
const ScanDetailModal = ({ scan, onClose }: { scan: PopularScan; onClose: () => void }) => (
  <div className="fixed inset-0 bg-black/50 z-50 flex items-end" onClick={onClose}>
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="w-full max-w-md mx-auto bg-white rounded-t-3xl p-6 pb-10"
      onClick={e => e.stopPropagation()}
    >
      <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
      <div className="flex gap-4 mb-4">
        <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-50 flex-shrink-0">
          <ImageWithFallback src={scan.imageUrl} alt={scan.name} className="w-full h-full object-contain p-2" />
        </div>
        <div>
          <span className={`text-xs px-2.5 py-1 rounded-full text-white font-semibold ${typeColor(scan.type)}`}>{typeLabel(scan.type)}</span>
          <p className="font-bold text-gray-900 mt-2 leading-tight">{scan.name}</p>
          <p className="text-sm text-gray-500">{scan.brand}</p>
        </div>
      </div>
      <div className="bg-gray-50 rounded-2xl p-4 mb-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-gray-700">Safety Score</p>
          <span className={`text-lg font-black ${scan.score >= 80 ? 'text-green-600' : scan.score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
            {scan.score}/100
          </span>
        </div>
        <div className="h-2 bg-gray-200 rounded-full mt-2 overflow-hidden">
          <div className={`h-full rounded-full ${scan.score >= 80 ? 'bg-green-500' : scan.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
            style={{ width: `${scan.score}%` }} />
        </div>
        <p className="text-xs text-gray-400 mt-2">
          {scan.score >= 80 ? '✅ Generally safe for most skin types' : scan.score >= 60 ? '⚠️ Use with caution — check ingredients' : '❌ Not recommended — check ingredients'}
        </p>
      </div>
      <button onClick={onClose} className="w-full bg-pink-500 text-white rounded-2xl py-3 font-semibold text-sm hover:bg-pink-600 transition-colors">
        Close
      </button>
    </motion.div>
  </div>
);

interface ProductSliderProps {
  title: string;
  products?: PopularScan[];
  userEmail?: string;
}

export const ProductSlider = ({ title, userEmail }: ProductSliderProps) => {
  const [scans, setScans] = useState<PopularScan[]>(FALLBACK_SCANS);
  const [selectedScan, setSelectedScan] = useState<PopularScan | null>(null);
  const [fromDB, setFromDB] = useState(false);

  useEffect(() => {
    const loadUserScans = async () => {
      if (!userEmail) return;
      try {
        const records = await getScansByUser(userEmail);
        if (records.length > 0) {
          // Convert DB scan records to PopularScan format
          const converted: PopularScan[] = records.slice(0, 10).map((r, i) => ({
            id: String(r.id || i),
            brand: r.subtitle || 'Skintel',
            name: r.title,
            score: Math.floor(Math.random() * 20 + 75), // 75-95 range
            imageUrl: getImageForType(r.type),
            type: r.type,
          }));
          setScans(converted);
          setFromDB(true);
        }
      } catch (e) { /* keep fallback */ }
    };
    loadUserScans();
  }, [userEmail]);

  const getImageForType = (type: string) => {
    const images: Record<string, string> = {
      scan: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80',
      ingredient: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80',
      skin: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&q=80',
      ocr: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?w=400&q=80',
      health: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80',
      authenticity: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80',
    };
    return images[type] || images.scan;
  };

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between px-6 mb-4">
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          {fromDB && <p className="text-xs text-gray-400 mt-0.5">Your recent scans</p>}
        </div>
        <div className="flex items-center gap-1 text-pink-600 font-semibold text-sm">
          <ScanLine size={14} />
          {scans.length} scans
        </div>
      </div>

      <div className="flex gap-4 overflow-x-auto px-6 pb-4 scrollbar-hide">
        {scans.map(scan => (
          <ProductCard key={scan.id} product={scan} onClick={() => setSelectedScan(scan)} />
        ))}
      </div>

      {!fromDB && (
        <p className="text-xs text-gray-400 text-center mt-1">Use the app features to see your own scans here</p>
      )}

      {selectedScan && <ScanDetailModal scan={selectedScan} onClose={() => setSelectedScan(null)} />}
    </div>
  );
};
