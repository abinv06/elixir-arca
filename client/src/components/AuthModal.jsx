import React, { useState } from 'react';
import { X, User, Lock, Smartphone, MapPin, CheckCircle2, UserPlus, KeyRound } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import PasswordInput from './PasswordInput';

const COUNTRY_CODES = [
  { code: '+91', label: '🇮🇳 +91 (India)' },
  { code: '+1', label: '🇺🇸 +1 (USA / Canada)' },
  { code: '+44', label: '🇬🇧 +44 (UK)' },
  { code: '+971', label: '🇦🇪 +971 (UAE)' },
  { code: '+61', label: '🇦🇺 +61 (Australia)' },
  { code: '+65', label: '🇸🇬 +65 (Singapore)' },
  { code: '+33', label: '🇫🇷 +33 (France)' },
  { code: '+49', label: '🇩🇪 +49 (Germany)' },
];

const COUNTRIES = [
  'India',
  'United States',
  'United Kingdom',
  'United Arab Emirates',
  'Canada',
  'Australia',
  'Singapore',
  'Germany',
  'France',
  'Japan',
];

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginUser } = useAuth();
  const { notify } = useStore();

  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login form
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Forgot Password form
  const [forgot, setForgot] = useState({
    userId: '',
    countryCode: '+91',
    phone: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Create Account form
  const [reg, setReg] = useState({
    userId: '',
    password: '',
    confirmPassword: '',
    name: '',
    countryCode: '+91',
    phone: '',
    email: '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
  });

  if (!authModalOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.loginUserAccount({ userId: loginId, password: loginPassword });
      loginUser(res.token, res.user);
      notify(`Welcome back, ${res.user.name}!`);
      setLoginId('');
      setLoginPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setError('');
    if (forgot.newPassword !== forgot.confirmPassword) {
      setError('New password and confirm password do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.forgotPassword({
        userId: forgot.userId,
        countryCode: forgot.countryCode,
        phone: forgot.phone,
        newPassword: forgot.newPassword,
      });
      notify(res.message || 'Password updated! Please sign in.');
      setLoginId(forgot.userId);
      setLoginPassword('');
      setForgot({
        userId: '',
        countryCode: '+91',
        phone: '',
        newPassword: '',
        confirmPassword: '',
      });
      setMode('login');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    if (reg.password !== reg.confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.registerUser({
        userId: reg.userId,
        password: reg.password,
        name: reg.name,
        countryCode: reg.countryCode,
        phone: reg.phone,
        email: reg.email,
        address: {
          line1: reg.line1,
          city: reg.city,
          state: reg.state,
          postalCode: reg.postalCode,
          country: reg.country,
        },
      });
      loginUser(res.token, res.user);
      notify(`Account created! Welcome to Elixir Arca, ${res.user.name}.`);
      setReg({
        userId: '',
        password: '',
        confirmPassword: '',
        name: '',
        countryCode: '+91',
        phone: '',
        email: '',
        line1: '',
        city: '',
        state: '',
        postalCode: '',
        country: 'India',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={() => setAuthModalOpen(false)}
      />

      <div
        className={`relative z-10 w-full ${
          mode === 'register' ? 'max-w-lg' : 'max-w-md'
        } rounded-2xl bg-[#111115] border border-[#d4af37]/35 shadow-2xl p-6 sm:p-8 max-h-[92vh] overflow-y-auto`}
      >
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 p-2 rounded-full text-[#a8a29e] hover:text-white hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-5">
          <p className="text-[11px] tracking-[0.25em] uppercase text-[#d4af37] mb-1">
            ELIXIR ARCA • BOTANICAL RITUALS
          </p>
          <h2 className="font-serif-luxury text-3xl font-semibold gold-gradient-text">
            {mode === 'login'
              ? 'Patron Sign In'
              : mode === 'register'
              ? 'Create Your Account'
              : 'Reset Password'}
          </h2>
          <p className="text-xs text-[#a8a29e] mt-1">
            {mode === 'login'
              ? 'Sign in with your User ID and Password'
              : mode === 'register'
              ? 'Save your name, delivery contact & shipping address for faster checkout'
              : 'Verify your User ID and registered delivery contact number to set a new password'}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#18181e] border border-white/10 mb-5 text-xs">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2.5 rounded-lg font-medium transition ${
                mode === 'login' ? 'gold-btn' : 'text-[#a8a29e] hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2.5 rounded-lg font-medium transition ${
                mode === 'register' ? 'gold-btn' : 'text-[#a8a29e] hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {error}
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">User ID *</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="Enter your User ID"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs text-[#a8a29e]">Password *</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                  }}
                  className="text-xs text-[#e5c98b] hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <PasswordInput
                required
                leftIcon={Lock}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            </button>

            <p className="text-center text-xs text-[#a8a29e]">
              New to Elixir Arca?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="text-[#e5c98b] hover:underline font-medium"
              >
                Create an account
              </button>
            </p>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">Your User ID *</label>
              <div className="relative">
                <User className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={forgot.userId}
                  onChange={(e) => setForgot({ ...forgot, userId: e.target.value })}
                  placeholder="Enter your User ID"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">
                Registered Contact No. *
              </label>
              <div className="flex gap-1.5">
                <select
                  value={forgot.countryCode}
                  onChange={(e) => setForgot({ ...forgot, countryCode: e.target.value })}
                  className="w-24 rounded-xl bg-[#18181e] border border-white/15 px-2 py-2.5 text-xs text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <Smartphone className="w-3.5 h-3.5 text-[#d4af37] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={forgot.phone}
                    onChange={(e) => setForgot({ ...forgot, phone: e.target.value })}
                    placeholder="Registered phone number"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 pl-8 pr-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">
                New Password (min 6 chars) *
              </label>
              <PasswordInput
                required
                minLength={6}
                leftIcon={KeyRound}
                value={forgot.newPassword}
                onChange={(e) => setForgot({ ...forgot, newPassword: e.target.value })}
                placeholder="Enter new password"
              />
            </div>

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">
                Confirm New Password *
              </label>
              <PasswordInput
                required
                minLength={6}
                leftIcon={KeyRound}
                value={forgot.confirmPassword}
                onChange={(e) => setForgot({ ...forgot, confirmPassword: e.target.value })}
                placeholder="Re-enter new password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gold-btn text-sm"
            >
              {loading ? 'Updating Password...' : 'Reset Password'}
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="w-full text-center text-xs text-[#a8a29e] hover:text-[#d4af37]"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a8a29e] mb-1">Choose User ID *</label>
                <input
                  type="text"
                  required
                  value={reg.userId}
                  onChange={(e) => setReg({ ...reg, userId: e.target.value })}
                  placeholder="e.g. ananya06"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
              <div>
                <label className="block text-[#a8a29e] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={reg.name}
                  onChange={(e) => setReg({ ...reg, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a8a29e] mb-1">Password (min 6 chars) *</label>
                <PasswordInput
                  required
                  minLength={6}
                  value={reg.password}
                  onChange={(e) => setReg({ ...reg, password: e.target.value })}
                  placeholder="Create password"
                />
              </div>
              <div>
                <label className="block text-[#a8a29e] mb-1">Confirm Password *</label>
                <PasswordInput
                  required
                  minLength={6}
                  value={reg.confirmPassword}
                  onChange={(e) => setReg({ ...reg, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[#a8a29e] mb-1">Delivery Contact No. *</label>
                <div className="flex gap-1.5">
                  <select
                    value={reg.countryCode}
                    onChange={(e) => setReg({ ...reg, countryCode: e.target.value })}
                    className="w-24 rounded-xl bg-[#18181e] border border-white/15 px-2 py-2.5 text-xs text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <div className="relative flex-1">
                    <Smartphone className="w-3.5 h-3.5 text-[#d4af37] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      required
                      value={reg.phone}
                      onChange={(e) => setReg({ ...reg, phone: e.target.value })}
                      placeholder="Phone number"
                      className="w-full rounded-xl bg-[#18181e] border border-white/15 pl-8 pr-3 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-[#a8a29e] mb-1">Email (optional)</label>
                <input
                  type="email"
                  value={reg.email}
                  onChange={(e) => setReg({ ...reg, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-3">
              <p className="text-[#e5c98b] font-medium flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#d4af37]" /> Delivery Address
              </p>

              <div>
                <label className="block text-[#a8a29e] mb-1">Street Address / House / Apt *</label>
                <input
                  type="text"
                  required
                  value={reg.line1}
                  onChange={(e) => setReg({ ...reg, line1: e.target.value })}
                  placeholder="House / Flat No., Street, Landmark"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={reg.city}
                    onChange={(e) => setReg({ ...reg, city: e.target.value })}
                    placeholder="City"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">State / Province</label>
                  <input
                    type="text"
                    value={reg.state}
                    onChange={(e) => setReg({ ...reg, state: e.target.value })}
                    placeholder="State"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#a8a29e] mb-1">PIN / Postal Code *</label>
                  <input
                    type="text"
                    required
                    value={reg.postalCode}
                    onChange={(e) => setReg({ ...reg, postalCode: e.target.value })}
                    placeholder="400050"
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
                <div>
                  <label className="block text-[#a8a29e] mb-1">Country *</label>
                  <select
                    value={reg.country}
                    onChange={(e) => setReg({ ...reg, country: e.target.value })}
                    className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gold-btn text-sm flex items-center justify-center gap-2 mt-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>{loading ? 'Creating Account...' : 'Create Account & Continue'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
