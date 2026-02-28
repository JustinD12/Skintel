import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { initDB, createUser, getUserByEmail } from '../lib/database';

interface LoginScreenProps {
  onLogin: (name: string, email: string) => void;
}

export const LoginScreen = ({ onLogin }: LoginScreenProps) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { initDB(); }, []);

  const handleSubmit = async () => {
    setError(''); setLoading(true);
    try {
      if (!email.trim() || !password.trim()) { setError('Please fill in all fields.'); return; }
      if (mode === 'signup' && !name.trim()) { setError('Please enter your name.'); return; }
      if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }

      if (mode === 'signup') {
        const existing = await getUserByEmail(email.trim().toLowerCase());
        if (existing) { setError('An account with this email already exists.'); return; }
        const user = await createUser({ name: name.trim(), email: email.trim().toLowerCase(), password });
        localStorage.setItem('skintel_current_user', JSON.stringify({ name: user.name, email: user.email }));
        onLogin(user.name, user.email);
      } else {
        const user = await getUserByEmail(email.trim().toLowerCase());
        if (!user || user.password !== password) { setError('Incorrect email or password.'); return; }
        localStorage.setItem('skintel_current_user', JSON.stringify({ name: user.name, email: user.email }));
        onLogin(user.name, user.email);
      }
    } catch (e: any) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-rose-50 flex flex-col items-center justify-center px-6">
      <div className="mb-8 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Sparkles size={36} className="text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Skintel</h1>
        <p className="text-gray-500 text-sm mt-1">AI-Powered Skincare Assistant</p>
      </div>

      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-6 border border-gray-100">
        <div className="flex bg-gray-100 rounded-2xl p-1 mb-6">
          <button onClick={() => { setMode('login'); setError(''); }}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${mode === 'login' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
            Log In
          </button>
          <button onClick={() => { setMode('signup'); setError(''); }}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all ${mode === 'signup' ? 'bg-white shadow text-gray-900' : 'text-gray-500'}`}>
            Sign Up
          </button>
        </div>

        <div className="space-y-3">
          {mode === 'signup' && (
            <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)}
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 transition-colors" />
          )}
          <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 transition-colors" />
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password}
              onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              className="w-full border border-gray-200 rounded-2xl px-4 py-3 text-sm outline-none focus:border-pink-400 transition-colors pr-12" />
            <button onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {error && <p className="text-red-500 text-xs mt-3 text-center">{error}</p>}

        <button onClick={handleSubmit} disabled={loading}
          className="w-full mt-5 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-2xl py-3.5 font-bold text-sm shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50">
          {loading ? 'Please wait...' : mode === 'login' ? 'Log In' : 'Create Account'}
        </button>

        <button onClick={() => onLogin('Guest', 'guest@skintel.app')}
          className="w-full mt-3 text-gray-400 text-sm py-2 hover:text-gray-600 transition-colors">
          Continue as Guest
        </button>
      </div>
      <p className="text-xs text-gray-400 mt-6 text-center">Data stored securely with IndexedDB 🔒</p>
    </div>
  );
};
