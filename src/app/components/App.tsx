import React, { useState, useEffect } from 'react';
import { Layout } from './Layout';
import { Header } from './Header';
import { ExploreSection } from './ExploreSection';
import { UVIndexBanner } from './UVIndexBanner';
import { SkincareRoutine } from './SkincareRoutine';
import { ProductSlider } from './ProductSlider';
import { FoodScannerBanner } from './FoodScannerBanner';
import { BottomNavigation } from './BottomNavigation';
import { SkincareFinder } from './SkincareFinder';
import { Profile } from './Profile';
import { SkinAndHairSettings } from './SkinAndHairSettings';
import { SkincareRoutineDetail } from './SkincareRoutineDetail';
import { UVIndexDetail } from './UVIndexDetail';
import { EditProfile } from './EditProfile';
import { ScannerScreen } from './ScannerScreen';
import { IngredientScreen } from './IngredientScreen';
import { SkinAnalysisScreen } from './SkinAnalysisScreen';
import { RoutineScreen } from './RoutineScreen';
import { ProductsScreen } from './ProductsScreen';
import { SettingsScreen } from './SettingsScreen';
import { LoginScreen } from './LoginScreen';
import { ScanHistoryScreen } from './ScanHistoryScreen';
import { OCRScreen } from './OCRScreen';
import { AuthenticityScreen } from './AuthenticityScreen';
import { HealthStandardsScreen } from './HealthStandardsScreen';
import { SecureImageStorage } from './SecureImageStorage';
import { DatabaseScreen } from './DatabaseScreen';
import { SkinHistoryCompare } from './SkinHistoryCompare';
import { initDB } from '../lib/database';



type MainScreen = 'home' | 'scanner' | 'ingredients' | 'skin' | 'routine' | 'products' | 'settings' | 'history' | 'ocr' | 'authenticity' | 'health' | 'secure' | 'database' | 'compare';
type SubView = 'skincare-finder' | 'profile' | 'skin-hair-settings' | 'skincare-routine-detail' | 'uv-index-detail' | 'edit-profile' | null;

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('Guest');
  const [userEmail, setUserEmail] = useState('guest@skintel.app');
  const [activeScreen, setActiveScreen] = useState<MainScreen>('home');
  const [subView, setSubView] = useState<SubView>(null);
  const [prefillIngredients, setPrefillIngredients] = useState('');
  const [prefillSkinType, setPrefillSkinType] = useState('');
  const [prefillConcerns, setPrefillConcerns] = useState<string[]>([]);

  useEffect(() => {
    initDB();
    const saved = localStorage.getItem('skintel_current_user');
    if (saved) {
      const user = JSON.parse(saved);
      setUserName(user.name);
      setUserEmail(user.email);
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogin = (name: string, email: string) => {
    setUserName(name); setUserEmail(email); setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('skintel_current_user');
    setIsLoggedIn(false); setUserName('Guest'); setUserEmail('guest@skintel.app');
    setActiveScreen('home'); setSubView(null);
  };

  const navigate = (screen: string) => { setSubView(null); setActiveScreen(screen as MainScreen); };

  if (!isLoggedIn) return <LoginScreen onLogin={handleLogin} />;

  if (subView === 'skincare-finder') return <SkincareFinder onBack={() => setSubView(null)} />;
  if (subView === 'profile') return <Profile userName={userName} onBack={() => setSubView(null)} onNavigateToSkinHair={() => setSubView('skin-hair-settings')} onNavigateToSkincareRoutine={() => setSubView('skincare-routine-detail')} onEditProfile={() => setSubView('edit-profile')} />;
  if (subView === 'skin-hair-settings') return <SkinAndHairSettings onBack={() => setSubView('profile')} />;
  if (subView === 'skincare-routine-detail') return <SkincareRoutineDetail onBack={() => setSubView(null)} onProfileClick={() => setSubView('skin-hair-settings')} />;
  if (subView === 'uv-index-detail') return <UVIndexDetail onBack={() => setSubView(null)} />;
  if (subView === 'edit-profile') return <EditProfile onBack={() => setSubView('profile')} currentName={userName} onSave={(name) => { setUserName(name); const u = JSON.parse(localStorage.getItem('skintel_current_user') || '{}'); localStorage.setItem('skintel_current_user', JSON.stringify({ ...u, name })); }} />;

  if (activeScreen === 'scanner') return <ScannerScreen onBack={() => navigate('home')} onCheckIngredients={(text) => { setPrefillIngredients(text); navigate('ingredients'); }} />;
  if (activeScreen === 'ocr') return <OCRScreen onBack={() => navigate('home')} onCheckIngredients={(text) => { setPrefillIngredients(text); navigate('ingredients'); }} />;
  if (activeScreen === 'ingredients') return <IngredientScreen onBack={() => navigate('home')} prefillText={prefillIngredients} />;
  if (activeScreen === 'skin') return <SkinAnalysisScreen onBack={() => navigate('home')} onGenerateRoutine={(skinType, concerns) => { setPrefillSkinType(skinType); setPrefillConcerns(concerns); navigate('routine'); }} onCompareHistory={() => navigate('compare')} />;
  if (activeScreen === 'routine') return <RoutineScreen onBack={() => navigate('home')} prefillSkinType={prefillSkinType} prefillConcerns={prefillConcerns} />;
  if (activeScreen === 'products') return <ProductsScreen onBack={() => navigate('home')} />;
  if (activeScreen === 'settings') return <SettingsScreen onBack={() => navigate('home')} />;
  if (activeScreen === 'history') return <ScanHistoryScreen onBack={() => navigate('home')} />;
  if (activeScreen === 'authenticity') return <AuthenticityScreen onBack={() => navigate('home')} />;
  if (activeScreen === 'health') return <HealthStandardsScreen onBack={() => navigate('home')} />;
  if (activeScreen === 'secure') return <SecureImageStorage onBack={() => navigate('home')} />;
  if (activeScreen === 'database') return <DatabaseScreen onBack={() => navigate('home')} currentUserEmail={userEmail} />;
  if (activeScreen === 'compare') return <SkinHistoryCompare onBack={() => navigate('skin')} userEmail={userEmail} />;

  return (
    <Layout>
      <Header userName={userName} onProfileClick={() => setSubView('profile')} />
      <UVIndexBanner onClick={() => setSubView('uv-index-detail')} />
      <SkincareRoutine onClick={() => setSubView('skincare-routine-detail')} />

      <div className="px-5 mb-3">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Quick Actions</p>
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: '📋', label: 'Scan History', screen: 'history' },
            { icon: '📷', label: 'Read Label', screen: 'ocr' },
            { icon: '📊', label: 'Skin Progress', screen: 'compare' },
            { icon: '🛡️', label: 'Authenticity', screen: 'authenticity' },
            { icon: '🏥', label: 'Health Check', screen: 'health' },
            { icon: '🔒', label: 'Secure Photos', screen: 'secure' },
            { icon: '🗄️', label: 'Database', screen: 'database' },
          ].map(({ icon, label, screen }) => (
            <button key={screen} onClick={() => navigate(screen)}
              className="bg-white border border-gray-200 rounded-2xl p-3 flex flex-col items-center gap-1.5 shadow-sm hover:bg-gray-50 transition-colors">
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-semibold text-gray-700 text-center leading-tight">{label}</span>
            </button>
          ))}
        </div>

        <button onClick={handleLogout} className="w-full mt-3 bg-gray-100 text-gray-500 rounded-2xl py-2.5 text-sm font-semibold hover:bg-gray-200 transition-colors">
          👋 Log Out
        </button>
      </div>

      <ExploreSection
        onSkincareFinderClick={() => setSubView('skincare-finder')}
        onScannerClick={() => navigate('scanner')}
        onIngredientsClick={() => navigate('ingredients')}
        onSkinAnalysisClick={() => navigate('skin')}
        onRoutineClick={() => navigate('routine')}
      />
      <ProductSlider title="Popular Scans" userEmail={userEmail} />
      <FoodScannerBanner />
      <BottomNavigation activeScreen={activeScreen} onNavigate={navigate} />
    </Layout>
  );
}
