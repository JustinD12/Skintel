import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';

interface EditProfileProps {
  onBack: () => void;
  currentName: string;
  onSave: (newName: string) => void;
}

export const EditProfile: React.FC<EditProfileProps> = ({ onBack, currentName, onSave }) => {
  const [name, setName] = useState(currentName);

  const handleSave = () => {
    if (name.trim()) {
      onSave(name.trim());
      onBack();
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="sticky top-0 bg-white z-10 px-6 pt-6 pb-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft size={20} className="text-gray-900" />
            </button>
            <h1 className="text-2xl text-gray-900">Edit Profile</h1>
          </div>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="px-6 py-2.5 bg-pink-500 text-white rounded-full hover:bg-pink-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Save
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pt-8">
        {/* Profile Picture Section */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-100 to-pink-200 flex items-center justify-center mb-4">
            <span className="text-4xl text-pink-600">
              {name.charAt(0).toUpperCase()}
            </span>
          </div>
          <button className="text-pink-600 font-semibold text-sm">
            Change Photo
          </button>
        </div>

        {/* Name Input */}
        <div className="mb-8">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-[20px] text-base text-gray-900 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-all"
            autoFocus
          />
        </div>

        {/* Info Text */}
        <p className="text-sm text-gray-500 leading-relaxed">
          Your name will be displayed on your profile and throughout the app. Make sure it's something you're comfortable sharing.
        </p>
      </div>
    </div>
  );
};