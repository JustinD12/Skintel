import React from 'react';
import { User } from 'lucide-react';

export const Header = ({ userName, onProfileClick }: { userName: string; onProfileClick: () => void }) => {
  return (
    <div className="px-6 pt-12 pb-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">Welcome back,</p>
          <h1 className="text-3xl text-gray-900">{userName}</h1>
        </div>
        <button 
          onClick={onProfileClick}
          className="w-14 h-14 rounded-full bg-pink-100 flex items-center justify-center hover:bg-pink-200 transition-colors"
        >
          <User size={28} className="text-pink-600" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};