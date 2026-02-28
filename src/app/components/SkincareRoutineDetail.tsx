import React, { useState } from 'react';
import { ArrowLeft, Sun, Moon, ChevronRight, Lock } from 'lucide-react';
const cosrxImage = 'https://placehold.co/100x100?text=Product';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Product {
  id: string;
  brand: string;
  name: string;
  score: number;
  imageUrl: string;
  isMatch: boolean;
}

interface RoutineStep {
  stepNumber: number;
  stepName: string;
  products: Product[];
}

interface SkincareRoutineDetailProps {
  onBack: () => void;
  onProfileClick: () => void;
}

export const SkincareRoutineDetail: React.FC<SkincareRoutineDetailProps> = ({ onBack, onProfileClick }) => {
  const [activeTime, setActiveTime] = useState<'morning' | 'evening'>('morning');

  const morningRoutine: RoutineStep[] = [
    {
      stepNumber: 1,
      stepName: 'Cleansing',
      products: [
        {
          id: '1',
          brand: 'COSRX',
          name: 'Advanced Snail Mucin Gel Cleanser',
          score: 93,
          imageUrl: cosrxImage,
          isMatch: true
        }
      ]
    },
    {
      stepNumber: 2,
      stepName: 'Toning',
      products: [
        {
          id: '2',
          brand: 'Klairs',
          name: 'Supple Preparation Facial Toner',
          score: 89,
          imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=200',
          isMatch: true
        }
      ]
    },
    {
      stepNumber: 3,
      stepName: 'Moisturizing',
      products: [
        {
          id: '3',
          brand: 'CeraVe',
          name: 'Moisturizing Cream',
          score: 95,
          imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=200',
          isMatch: true
        }
      ]
    }
  ];

  const eveningRoutine: RoutineStep[] = [
    {
      stepNumber: 1,
      stepName: 'Cleansing',
      products: [
        {
          id: '4',
          brand: 'COSRX',
          name: 'Low pH Good Morning Gel Cleanser',
          score: 91,
          imageUrl: 'https://images.unsplash.com/photo-1665763630810-e6251bdd392d?auto=format&fit=crop&q=80&w=200',
          isMatch: true
        }
      ]
    },
    {
      stepNumber: 2,
      stepName: 'Toning',
      products: [
        {
          id: '5',
          brand: 'Paula\'s Choice',
          name: 'Skin Perfecting 2% BHA Liquid',
          score: 87,
          imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?auto=format&fit=crop&q=80&w=200',
          isMatch: true
        }
      ]
    },
    {
      stepNumber: 3,
      stepName: 'Treatment',
      products: [
        {
          id: '6',
          brand: 'The Ordinary',
          name: 'Niacinamide 10% + Zinc 1%',
          score: 88,
          imageUrl: 'https://images.unsplash.com/photo-1594465919760-441fe5908ab0?auto=format&fit=crop&q=80&w=200',
          isMatch: true
        }
      ]
    },
    {
      stepNumber: 4,
      stepName: 'Moisturizing',
      products: [
        {
          id: '7',
          brand: 'Neutrogena',
          name: 'Hydro Boost Water Gel',
          score: 92,
          imageUrl: 'https://images.unsplash.com/photo-1670201203126-f8b955fa9aa9?auto=format&fit=crop&q=80&w=200',
          isMatch: true
        }
      ]
    }
  ];

  const currentRoutine = activeTime === 'morning' ? morningRoutine : eveningRoutine;

  return (
    <div className="min-h-screen bg-white pb-32">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 px-6 pt-6 pb-4">
        <div className="flex items-center gap-4 mb-6">
          <button 
            onClick={onBack}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={20} className="text-gray-900" />
          </button>
          <h1 className="text-2xl text-gray-900">Your Skincare Routine</h1>
        </div>
      </div>

      {/* Content */}
      <div className="px-6">
        {/* Steps for Today */}
        <h2 className="text-3xl text-gray-900 mb-6">Steps for Today</h2>

        {/* Your Skin Profile Card */}
        <button
          onClick={onProfileClick}
          className="w-full bg-pink-100 rounded-3xl p-6 mb-6 flex items-center justify-between hover:bg-pink-200 transition-colors"
        >
          <div className="text-left">
            <h3 className="text-base text-gray-900 mb-1">Update Your Profile</h3>
            <p className="text-sm text-gray-700">The Skincare Routine is based on this info.</p>
          </div>
          <ChevronRight size={24} className="text-gray-900 flex-shrink-0" />
        </button>

        {/* Morning/Evening Toggle */}
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => setActiveTime('morning')}
            className={`flex-1 py-4 px-6 rounded-full flex items-center justify-center gap-2 transition-all ${
              activeTime === 'morning'
                ? 'bg-[#8B9DC3] text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Sun size={20} />
            <span className="font-medium">Morning</span>
          </button>
          <button
            onClick={() => setActiveTime('evening')}
            className={`flex-1 py-4 px-6 rounded-full flex items-center justify-center gap-2 transition-all ${
              activeTime === 'evening'
                ? 'bg-[#8B9DC3] text-white shadow-md'
                : 'bg-gray-100 text-gray-600'
            }`}
          >
            <Moon size={20} />
            <span className="font-medium">Evening</span>
          </button>
        </div>

        {/* Routine Steps */}
        <div className="space-y-8">
          {currentRoutine.map((step) => (
            <div key={step.stepNumber}>
              <h3 className="text-2xl text-gray-900 mb-4">
                {step.stepNumber} {step.stepName}
              </h3>
              
              {step.products.map((product) => (
                <div
                  key={product.id}
                  className="bg-white rounded-[24px] border border-gray-200 p-4 mb-4"
                >
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <div className="w-16 h-16 flex-shrink-0 rounded-2xl overflow-hidden bg-gray-100">
                      <ImageWithFallback 
                        src={product.imageUrl} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
                      <p className="text-base text-gray-900 mb-3 font-medium">{product.name}</p>
                      
                      {/* Score and Match Badge */}
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-pink-500 text-white text-sm font-medium">
                          {product.score}/100
                        </span>
                        {product.isMatch && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full border-2 border-pink-500 text-pink-600 text-sm font-medium">
                            ✓ It's a match!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 px-6 pb-8 pt-4 bg-gradient-to-t from-white via-white to-transparent">
        <button className="w-full bg-gray-900 text-white py-5 rounded-[32px] flex items-center justify-between px-6 hover:bg-gray-800 transition-colors shadow-lg">
          <span className="text-base font-medium">
            Your skincare routine is ready.<br />
            Tap to unlock. 👀👉
          </span>
          <div className="w-10 h-10 rounded-full bg-[#FF6B7A] flex items-center justify-center flex-shrink-0">
            <Lock size={20} className="text-white" />
          </div>
        </button>
      </div>
    </div>
  );
};