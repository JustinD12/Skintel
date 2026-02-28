import React, { useState } from 'react';
import { X, ChevronRight, Star, User, Bell, ShieldCheck, Sparkle, Smile, Edit3 } from 'lucide-react';
import { motion } from 'motion/react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { MyReviewsScreen } from './MyReviewsScreen';
import { ManageAccountScreen } from './ManageAccountScreen';
import { NotificationsScreen } from './NotificationsScreen';
import { PrivacyPolicyScreen } from './PrivacyPolicyScreen';
const premiumBannerImg = 'https://placehold.co/400x200?text=Banner';

interface MenuItemProps {
  icon: React.ElementType;
  label: string;
  isFirst?: boolean;
  isLast?: boolean;
  onClick?: () => void;
}

const MenuItem = ({ icon: Icon, label, isFirst, isLast, onClick }: MenuItemProps) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between p-5 bg-pink-50 hover:bg-pink-100 active:bg-pink-200 transition-colors ${isFirst ? 'rounded-t-3xl' : ''} ${isLast ? 'rounded-b-3xl' : ''} ${!isLast ? 'border-b border-white' : ''}`}
  >
    <div className="flex items-center gap-4">
      <div className="text-pink-600">
        <Icon size={22} strokeWidth={2.5} />
      </div>
      <span className="text-[17px] font-medium text-gray-900">{label}</span>
    </div>
    <ChevronRight size={20} className="text-pink-600 opacity-60 group-hover:opacity-100 transition-opacity" strokeWidth={3} />
  </button>
);

export const Profile = ({ userName, onBack, onNavigateToSkinHair, onNavigateToSkincareRoutine, onEditProfile }: { 
  userName: string;
  onBack: () => void;
  onNavigateToSkinHair: () => void;
  onNavigateToSkincareRoutine: () => void;
  onEditProfile: () => void;
}) => {
  const [currentScreen, setCurrentScreen] = useState<string | null>(null);

  const handleMyReviews = () => {
    setCurrentScreen('reviews');
  };

  const handleManageAccount = () => {
    setCurrentScreen('account');
  };

  const handleNotifications = () => {
    setCurrentScreen('notifications');
  };

  const handlePrivacyPolicy = () => {
    setCurrentScreen('privacy');
  };

  // Show different screens based on state
  if (currentScreen === 'reviews') {
    return <MyReviewsScreen onBack={() => setCurrentScreen(null)} />;
  }

  if (currentScreen === 'account') {
    return <ManageAccountScreen onBack={() => setCurrentScreen(null)} />;
  }

  if (currentScreen === 'notifications') {
    return <NotificationsScreen onBack={() => setCurrentScreen(null)} />;
  }

  if (currentScreen === 'privacy') {
    return <PrivacyPolicyScreen onBack={() => setCurrentScreen(null)} />;
  }

  return (
    <div className="flex flex-col min-h-screen bg-white">
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-12 pb-6 sticky top-0 bg-white z-20">
        <h1 className="text-3xl font-serif font-black text-gray-900">Profile</h1>
        <button 
          onClick={onBack}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-gray-50 border border-gray-100 shadow-sm active:scale-95 transition-transform hover:bg-gray-100"
        >
          <X size={24} className="text-gray-900" />
        </button>
      </div>

      <div className="flex-1 px-6 pb-12 overflow-y-auto">
        {/* User Info */}
        <div className="flex flex-col items-center mt-4 mb-8">
          <h2 className="text-3xl font-black text-gray-900 mb-4">{userName}</h2>
          <button 
            onClick={onEditProfile}
            className="flex items-center gap-2 px-5 py-2.5 bg-pink-100 rounded-full hover:bg-pink-200 active:bg-pink-300 transition-colors"
          >
            <Edit3 size={16} className="text-pink-600" />
            <span className="text-sm font-semibold text-pink-600">Edit Profile</span>
          </button>
        </div>

        {/* Skintel Banner */}
        <motion.div 
          whileTap={{ scale: 0.98 }}
          className="mb-8 relative rounded-[32px] overflow-hidden shadow-lg shadow-green-100 bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 min-h-[160px] flex items-center justify-center"
        >
          <div className="text-center text-white">
            <div className="text-6xl mb-2">💄</div>
            <h3 className="text-3xl font-bold mb-1">Skintel</h3>
            <p className="text-sm opacity-90">Your skincare companion</p>
          </div>
        </motion.div>

        {/* Menu Section 1 */}
        <div className="mb-6">
          <MenuItem 
            icon={Sparkle} 
            label="Skin and Hair Profile" 
            isFirst 
            onClick={onNavigateToSkinHair}
          />
          <MenuItem 
            icon={Smile} 
            label="Skincare Routine" 
            onClick={onNavigateToSkincareRoutine}
          />
          <MenuItem 
            icon={Star} 
            label="My Reviews" 
            isLast 
            onClick={handleMyReviews}
          />
        </div>

        {/* Menu Section 2 */}
        <div className="mb-6">
          <MenuItem 
            icon={User} 
            label="Manage Account" 
            isFirst 
            onClick={handleManageAccount}
          />
          <MenuItem 
            icon={Bell} 
            label="Notifications" 
            isLast 
            onClick={handleNotifications}
          />
        </div>

        {/* Menu Section 3 */}
        <div className="mb-10">
          <MenuItem 
            icon={ShieldCheck} 
            label="Privacy Policy" 
            isFirst 
            isLast 
            onClick={handlePrivacyPolicy}
          />
        </div>
      </div>

      {/* Home Indicator */}
      <div className="flex justify-center pb-3">
        <div className="w-32 h-1.5 bg-black rounded-full opacity-10"></div>
      </div>
    </div>
  );
};