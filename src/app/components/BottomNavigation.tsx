import React from 'react';
import { Home, Sparkles, ScanLine, Package, Settings } from 'lucide-react';
import { motion } from 'motion/react';

interface BottomNavigationProps {
  activeScreen?: string;
  onNavigate?: (screen: string) => void;
  // legacy props kept for backward compat
  onScannerClick?: () => void;
  onSkinHelperClick?: () => void;
  onHistoryClick?: () => void;
  onSettingsClick?: () => void;
}

export const BottomNavigation = ({
  activeScreen,
  onNavigate,
  onScannerClick,
  onSkinHelperClick,
  onHistoryClick,
  onSettingsClick,
}: BottomNavigationProps) => {
  const [localActive, setLocalActive] = React.useState('home');
  const active = activeScreen || localActive;

  const nav = (screen: string) => {
    setLocalActive(screen);
    onNavigate?.(screen);
  };

  const navItems = [
    { id: 'home', icon: Home, label: 'Home', onClick: () => { nav('home'); } },
    { id: 'skin', icon: Sparkles, label: 'Skin', onClick: () => { nav('skin'); onSkinHelperClick?.(); } },
    { id: 'scanner', icon: ScanLine, label: '', isAction: true, onClick: () => { nav('scanner'); onScannerClick?.(); } },
    { id: 'products', icon: Package, label: 'Products', onClick: () => { nav('products'); onHistoryClick?.(); } },
    { id: 'settings', icon: Settings, label: 'Settings', onClick: () => { nav('settings'); onSettingsClick?.(); } },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/90 backdrop-blur-md border-t border-gray-100 px-6 py-3 pb-8 z-50">
      <div className="flex items-center justify-between">
        {navItems.map((item) => {
          if (item.isAction) {
            return (
              <div key={item.id} className="relative -top-8">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={item.onClick}
                  className="w-16 h-16 bg-pink-500 text-white rounded-full flex items-center justify-center shadow-lg border-4 border-white"
                >
                  <item.icon size={26} />
                </motion.button>
              </div>
            );
          }

          const isActiveItem = active === item.id;
          return (
            <button
              key={item.id}
              onClick={item.onClick}
              className={`flex flex-col items-center gap-1 transition-colors ${isActiveItem ? 'text-pink-600' : 'text-gray-400'}`}
            >
              <div className={isActiveItem ? 'p-1.5 bg-pink-50 rounded-xl' : ''}>
                <item.icon size={20} fill={isActiveItem ? 'currentColor' : 'none'} />
              </div>
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </div>
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-32 h-1 bg-black rounded-full opacity-20"></div>
    </div>
  );
};
