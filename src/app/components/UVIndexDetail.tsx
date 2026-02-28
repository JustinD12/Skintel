import React, { useState } from 'react';
import { ArrowLeft, AlertTriangle, Heart, ChevronRight } from 'lucide-react';
const sunscreenImage = 'https://placehold.co/100x100?text=Sunscreen';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface SunscreenProduct {
  id: string;
  brand: string;
  name: string;
  score: number;
  imageUrl: string;
}

interface UVIndexDetailProps {
  onBack: () => void;
}

export const UVIndexDetail: React.FC<UVIndexDetailProps> = ({ onBack }) => {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  const toggleFavorite = (id: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(id)) {
        newFavorites.delete(id);
      } else {
        newFavorites.add(id);
      }
      return newFavorites;
    });
  };

  const sunscreenProducts: SunscreenProduct[] = [
    {
      id: '1',
      brand: 'BioBio',
      name: 'Sunnature Pro Mineral Facial Suns...',
      score: 95,
      imageUrl: sunscreenImage
    },
    {
      id: '2',
      brand: 'Kokua Sun Care',
      name: 'Hawaiian Tinted Sunscreen SPF 30',
      score: 97,
      imageUrl: 'https://images.unsplash.com/photo-1673482211560-01ce35700c24?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3aGl0ZSUyMHN1bnNjcmVlbiUyMGJvdHRsZSUyMG1pbmltYWx8ZW58MXx8fHwxNzcxODA2NDU1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    },
    {
      id: '3',
      brand: 'All Good',
      name: 'Sunscreen SPF 30 - Unscented',
      score: 94,
      imageUrl: 'https://images.unsplash.com/photo-1501862348429-dc69b017f297?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdW5zY3JlZW4lMjBib3R0bGUlMjBvcmFuZ2UlMjBiZWFjaHxlbnwxfHx8fDE3NzE4MDY0NTR8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-[#F5F7FA] z-10 px-6 pt-6 pb-4">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-900" />
          </button>
          <h1 className="text-2xl text-gray-900">UV Index</h1>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 mt-6">
        {/* Today's UV Risk Section */}
        <h2 className="text-3xl text-gray-900 mb-6">Today's UV Risk</h2>

        {/* UV Index Unknown Card */}
        <div className="bg-white rounded-[28px] p-6 mb-8 shadow-sm">
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
                <AlertTriangle size={24} className="text-orange-500" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">UV Index Unknown</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                To discover the UV Index for your area, please enable location access in <span className="font-semibold text-gray-900">Settings</span>.
              </p>
            </div>
          </div>
        </div>

        {/* Sunscreen Picks Section */}
        <h2 className="text-3xl text-gray-900 mb-6">Sunscreen Picks</h2>

        {/* Horizontal Scrollable Product Cards */}
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 scrollbar-hide mb-8">
          {sunscreenProducts.map((product) => (
            <div
              key={product.id}
              className="flex-shrink-0 w-[180px] bg-white rounded-[24px] p-4 shadow-sm"
            >
              {/* Product Image and Heart */}
              <div className="relative mb-4">
                <div className="w-full h-40 rounded-2xl overflow-hidden bg-gray-50 flex items-center justify-center">
                  <ImageWithFallback 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => toggleFavorite(product.id)}
                  className="absolute top-2 right-2 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-sm hover:bg-white transition-colors"
                >
                  <Heart 
                    size={18} 
                    className={favorites.has(product.id) ? 'fill-red-500 text-red-500' : 'text-gray-400'}
                  />
                </button>
              </div>

              {/* Safety Score */}
              <div className="mb-3">
                <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-pink-500 text-white text-sm font-medium">
                  Safety: {product.score}/100
                </span>
              </div>

              {/* Product Info */}
              <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
              <p className="text-sm text-gray-900 font-medium leading-tight">{product.name}</p>
            </div>
          ))}
        </div>

        {/* Sunscreen Tips Card */}
        <button className="w-full bg-white rounded-[28px] p-6 flex items-start justify-between shadow-sm hover:shadow-md transition-shadow">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Sunscreen Tips</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Understand the effects of UV rays on your skin and how to protect it.
            </p>
          </div>
          <div className="flex-shrink-0 ml-4">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <ChevronRight size={20} className="text-gray-900" />
            </div>
          </div>
        </button>
      </div>

      {/* Bottom spacing */}
      <div className="h-8"></div>
    </div>
  );
};