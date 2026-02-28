import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

const RoutineColumn = ({ type, steps, images }: { type: 'Morning' | 'Evening', steps: number, images: string[] }) => {
  const Icon = type === 'Morning' ? Sun : Moon;
  
  return (
    <div className="flex-1">
      <div className="flex items-center gap-2 mb-3">
        <Icon size={16} className="text-gray-900" />
        <span className="text-sm font-bold text-gray-900">{type}:</span>
        <span className="text-sm text-gray-400 font-medium">{steps} steps</span>
      </div>
      <div className="flex -space-x-3">
        {images.map((img, i) => (
          <div key={i} className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-gray-50 shadow-sm">
            <ImageWithFallback src={img} alt="Product" className="w-full h-full object-cover blur-[0.5px]" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const SkincareRoutine = ({ onClick }: { onClick?: () => void }) => {
  const morningImages = [
    'https://images.unsplash.com/photo-1665763630810-e6251bdd392d?auto=format&fit=crop&q=80&w=100',
    'https://images.unsplash.com/photo-1670201203126-f8b955fa9aa9?auto=format&fit=crop&q=80&w=100',
    'https://images.unsplash.com/photo-1766101293873-41ef9c5f32b5?auto=format&fit=crop&q=80&w=100',
    'https://images.unsplash.com/photo-1747858989102-cca0f4dc4a11?auto=format&fit=crop&q=80&w=100',
  ];

  const eveningImages = [
    'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=100',
    'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&q=80&w=100',
    'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=100',
    'https://images.unsplash.com/photo-1594465919760-441fe5908ab0?auto=format&fit=crop&q=80&w=100',
  ];

  return (
    <div className="px-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl text-gray-900">Your Routine</h2>
        <button 
          onClick={onClick}
          className="text-pink-500 text-sm font-medium"
        >
          See All
        </button>
      </div>

      <div className="bg-pink-50 rounded-3xl p-5">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-16 h-16 rounded-2xl overflow-hidden bg-white shadow-sm">
            <ImageWithFallback 
              src="https://images.unsplash.com/photo-1556228578-8c89e6adf883?auto=format&fit=crop&q=80&w=100" 
              alt="Cleanser"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="text-sm text-gray-600">Step 1 • Morning</p>
                <h3 className="text-base text-gray-900 font-medium">Cleanser</h3>
              </div>
              <span className="text-xs bg-white text-pink-600 font-medium px-2.5 py-1 rounded-full">92</span>
            </div>
            <p className="text-sm text-gray-700">CeraVe Hydrating Cleanser</p>
          </div>
        </div>
      </div>
    </div>
  );
};