import React from 'react';
import { Droplet, Sparkles, ScanLine, FlaskConical, ClipboardList, Package } from 'lucide-react';
import { motion } from 'motion/react';

interface ExploreSectionProps {
  onSkincareFinderClick: () => void;
  onScannerClick: () => void;
  onIngredientsClick: () => void;
  onSkinAnalysisClick: () => void;
  onRoutineClick: () => void;
}

const cards = [
  {
    id: 'scanner',
    icon: ScanLine,
    title: 'Barcode\nScanner',
    desc: 'Look up products from Open Beauty Facts',
    bg: 'bg-[#E6F0E4]',
    iconColor: 'text-green-600',
    iconBg: 'bg-white',
  },
  {
    id: 'ingredients',
    icon: FlaskConical,
    title: 'Ingredient\nChecker',
    desc: 'Check if ingredients are safe for your skin',
    bg: 'bg-[#F0E6F4]',
    iconColor: 'text-purple-600',
    iconBg: 'bg-white',
  },
  {
    id: 'skin-analysis',
    icon: Sparkles,
    title: 'Skin\nAnalysis',
    desc: 'AI-powered skin assessment by photo or symptoms',
    bg: 'bg-[#FCE6E9]',
    iconColor: 'text-pink-600',
    iconBg: 'bg-white',
  },
  {
    id: 'routine',
    icon: ClipboardList,
    title: 'Routine\nGenerator',
    desc: 'Get a personalised AM/PM skincare routine',
    bg: 'bg-[#E6EEF9]',
    iconColor: 'text-blue-600',
    iconBg: 'bg-white',
  },
  {
    id: 'skincare-finder',
    icon: Droplet,
    title: 'Skincare\nFinder',
    desc: 'Find products that match your skin type',
    bg: 'bg-[#FEF3E2]',
    iconColor: 'text-orange-500',
    iconBg: 'bg-white',
  },
];

export const ExploreSection = ({
  onSkincareFinderClick,
  onScannerClick,
  onIngredientsClick,
  onSkinAnalysisClick,
  onRoutineClick,
}: ExploreSectionProps) => {
  const handleClick = (id: string) => {
    if (id === 'scanner') onScannerClick();
    else if (id === 'ingredients') onIngredientsClick();
    else if (id === 'skin-analysis') onSkinAnalysisClick();
    else if (id === 'routine') onRoutineClick();
    else if (id === 'skincare-finder') onSkincareFinderClick();
  };

  return (
    <div className="px-6 mb-6">
      <h2 className="text-2xl text-gray-900 mb-4">Explore</h2>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <motion.button
              key={card.id}
              whileTap={{ scale: 0.96 }}
              onClick={() => handleClick(card.id)}
              className={`${card.bg} rounded-[28px] p-5 text-left border border-black/5 cursor-pointer`}
            >
              <div className={`w-10 h-10 ${card.iconBg} rounded-xl flex items-center justify-center mb-3 shadow-sm`}>
                <Icon size={20} className={card.iconColor} />
              </div>
              <h3 className="text-[15px] font-bold text-gray-900 leading-snug whitespace-pre-line">{card.title}</h3>
              <p className="text-[11px] text-gray-500 leading-tight mt-1 font-medium">{card.desc}</p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
