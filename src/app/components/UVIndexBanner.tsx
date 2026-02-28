import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const UVIndexBanner = ({ onClick }: { onClick?: () => void }) => {
  return (
    <div className="px-6 mb-4">
      <button 
        onClick={onClick}
        className="w-full bg-white border border-gray-100 rounded-[28px] p-5 flex gap-4 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow cursor-pointer"
      >
        <div className="mt-1">
          <div className="w-10 h-10 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500">
            <AlertTriangle size={24} fill="currentColor" strokeWidth={1} className="text-white" />
          </div>
        </div>
        <div className="text-left">
          <h3 className="text-lg font-bold text-gray-900 leading-tight">UV Index Unknown</h3>
          <p className="text-[13px] text-gray-500 leading-relaxed mt-0.5">
            To discover the UV Index for your area, please enable location access in <span className="text-pink-600 font-semibold cursor-pointer">Settings</span>.
          </p>
        </div>
      </button>
    </div>
  );
};