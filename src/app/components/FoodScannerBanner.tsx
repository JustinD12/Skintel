import React from 'react';
import { motion } from 'motion/react';

export const FoodScannerBanner = () => {
  return (
    <div className="px-6 mb-8">
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-lime-400 rounded-2xl flex items-center justify-center overflow-hidden">
             {/* Simple Barcode SVG */}
             <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-black">
                <path d="M3 5v14" />
                <path d="M21 5v14" />
                <path d="M7 5v14" />
                <path d="M11 5v14" />
                <path d="M14 5v14" />
                <path d="M17 5v14" />
             </svg>
          </div>
          <div>
            <p className="text-[11px] text-gray-400 font-medium">For food safety checks, try</p>
            <h4 className="font-bold text-lg">Food Scanner</h4>
          </div>
        </div>
        <motion.button 
          whileTap={{ scale: 0.95 }}
          className="bg-lime-400 text-black px-6 py-2.5 rounded-full font-bold text-sm shadow-sm"
        >
          Open
        </motion.button>
      </div>
    </div>
  );
};
