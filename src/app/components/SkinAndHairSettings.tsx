import React, { useState } from 'react';
import { ArrowLeft, ChevronRight } from 'lucide-react';

interface SettingsRowProps {
  label: string;
  value: string;
  isFirst?: boolean;
  isLast?: boolean;
  onClick?: () => void;
}

const SettingsRow = ({ label, value, isFirst, isLast, onClick }: SettingsRowProps) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center justify-between p-5 bg-white hover:bg-gray-50 transition-colors active:bg-gray-100 ${isFirst ? 'rounded-t-[32px]' : ''} ${isLast ? 'rounded-b-[32px]' : ''} border-b border-[#F2F6F3]`}>
    <span className="text-[17px] font-bold text-gray-900">{label}</span>
    <div className="flex items-center gap-2">
      <span className={`text-[17px] font-medium ${label === 'Face scan' ? 'text-gray-400' : 'text-[#5A8463]'} max-w-[180px] truncate text-right`}>
        {value}
      </span>
      <ChevronRight size={20} className="text-[#5A8463]" strokeWidth={2.5} />
    </div>
  </button>
);

export const SkinAndHairSettings = ({ onBack }: { onBack: () => void }) => {
  const [settings, setSettings] = useState({
    faceScan: 'Take a photo',
    skinType: 'Combination',
    sex: 'Female',
    age: '21 to 30',
    skinConcern: 'Acne, post-acne scar...',
    skinGoal: 'Reduce small breakouts,...',
    unwantedIngredients: 'Salicylic acid',
    hairType: 'Hair Loss',
    pregnancy: 'No',
    skincareTips: 'Open',
  });

  const [selectedSetting, setSelectedSetting] = useState<string | null>(null);

  const handleSettingClick = (setting: string) => {
    setSelectedSetting(setting);
  };

  const handleUpdateSetting = (newValue: string) => {
    if (selectedSetting === 'sex') {
      setSettings({ ...settings, sex: newValue });
    } else if (selectedSetting === 'age') {
      setSettings({ ...settings, age: newValue });
    } else if (selectedSetting === 'skinConcern') {
      setSettings({ ...settings, skinConcern: newValue });
    } else if (selectedSetting === 'skinGoal') {
      setSettings({ ...settings, skinGoal: newValue });
    } else if (selectedSetting === 'unwantedIngredients') {
      setSettings({ ...settings, unwantedIngredients: newValue });
    } else if (selectedSetting === 'hairType') {
      setSettings({ ...settings, hairType: newValue });
    } else if (selectedSetting === 'pregnancy') {
      setSettings({ ...settings, pregnancy: newValue });
    } else if (selectedSetting === 'skinType') {
      setSettings({ ...settings, skinType: newValue });
    }
    setSelectedSetting(null);
  };

  // Modal for editing settings
  if (selectedSetting) {
    let options: string[] = [];
    let currentValue = '';

    if (selectedSetting === 'sex') {
      options = ['Male', 'Female', 'Other'];
      currentValue = settings.sex;
    } else if (selectedSetting === 'age') {
      options = ['13 to 20', '21 to 30', '31 to 40', '41 to 50', '50+'];
      currentValue = settings.age;
    } else if (selectedSetting === 'skinType') {
      options = ['Oily', 'Dry', 'Combination', 'Sensitive', 'Normal'];
      currentValue = settings.skinType;
    } else if (selectedSetting === 'pregnancy') {
      options = ['Yes', 'No'];
      currentValue = settings.pregnancy;
    } else {
      options = ['Option 1', 'Option 2', 'Option 3'];
    }

    return (
      <div className="flex flex-col min-h-screen bg-black/40">
        <div className="flex items-center justify-center flex-1">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full mx-4 shadow-xl">
            <h2 className="text-xl font-bold mb-6 text-gray-900">Select {selectedSetting}</h2>
            
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {options.map((option) => (
                <button
                  key={option}
                  onClick={() => handleUpdateSetting(option)}
                  className={`w-full p-4 rounded-xl text-left font-medium transition-colors ${
                    currentValue === option
                      ? 'bg-[#5A8463] text-white'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>

            <button
              onClick={() => setSelectedSetting(null)}
              className="w-full mt-6 p-3 rounded-xl bg-gray-200 text-gray-900 font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-[#F8FAF9]">
      {/* Header */}
      <div className="flex items-center gap-4 px-6 pt-12 pb-6 sticky top-0 bg-[#F8FAF9] z-20">
        <button 
          onClick={onBack}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-white border border-gray-100 shadow-sm active:scale-95 transition-transform"
        >
          <ArrowLeft size={24} className="text-gray-900" />
        </button>
        <h1 className="text-xl font-bold text-gray-900">Skin and Hair Profile Settings</h1>
      </div>

      <div className="flex-1 px-4 pb-12">
        <div className="bg-white rounded-[32px] overflow-hidden border border-[#E9EEEC] shadow-sm">
          <SettingsRow 
            label="Face scan" 
            value={settings.faceScan} 
            isFirst 
            onClick={() => alert('Camera will open to take face scan')}
          />
          <SettingsRow 
            label="Skin type" 
            value={settings.skinType}
            onClick={() => handleSettingClick('skinType')}
          />
          <SettingsRow 
            label="Sex" 
            value={settings.sex}
            onClick={() => handleSettingClick('sex')}
          />
          <SettingsRow 
            label="Age" 
            value={settings.age}
            onClick={() => handleSettingClick('age')}
          />
          <SettingsRow 
            label="Skin concern" 
            value={settings.skinConcern}
            onClick={() => handleSettingClick('skinConcern')}
          />
          <SettingsRow 
            label="Skin goal" 
            value={settings.skinGoal}
            onClick={() => handleSettingClick('skinGoal')}
          />
          <SettingsRow 
            label="Unwanted ingredients" 
            value={settings.unwantedIngredients}
            onClick={() => handleSettingClick('unwantedIngredients')}
          />
          <SettingsRow 
            label="Hair type or condition" 
            value={settings.hairType}
            onClick={() => handleSettingClick('hairType')}
          />
          <SettingsRow 
            label="Pregnancy or breastfeeding" 
            value={settings.pregnancy}
            onClick={() => handleSettingClick('pregnancy')}
          />
          <SettingsRow 
            label="My skincare tips" 
            value={settings.skincareTips} 
            isLast 
            onClick={() => alert('Skincare tips section')}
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
