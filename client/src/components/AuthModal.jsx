import React, { useState, useEffect } from 'react';
import { X, Smartphone, KeyRound, CheckCircle2 } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';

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

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, loginUser } = useAuth();
  const { notify } = useStore();

  const [step, setStep] = useState('phone');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [otp, setOtp] = useState('');
  const [instantCode, setInstantCode] = useState('');
  const [resendTimer, setResendTimer] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (resendTimer <= 0) return;
    const t = setTimeout(() => setResendTimer((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendTimer]);

  if (!authModalOpen) return null;

  const handleSendOtp = async (e) => {
    e?.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.sendOtp({ countryCode, phone });
      setInstantCode(res.verificationCode || '');
      setStep('otp');
      setResendTimer(30);
      notify(res.message || `Verification OTP sent to ${res.phone}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.verifyOtp({ countryCode, phone, otp, name });
      loginUser(res.token, res.user);
      notify(`Welcome to Elixir Arca, ${res.user.name}!`);
      setStep('phone');
      setOtp('');
      setInstantCode('');
      setPhone('');
      setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={() => setAuthModalOpen(false)}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#111115] border border-[#d4af37]/35 shadow-2xl p-6 sm:p-8">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 p-2 rounded-full text-[#a8a29e] hover:text-white hover:bg-white/10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <p className="text-[11px] tracking-[0.25em] uppercase text-[#d4af37] mb-1">
            ELIXIR ARCA • BOTANICAL RITUALS
          </p>
          <h2 className="font-serif-luxury text-3xl font-semibold gold-gradient-text">
            {step === 'phone' ? 'Sign In with Contact No.' : 'Verify 6-Digit OTP'}
          </h2>
          <p className="text-xs text-[#a8a29e] mt-1">
            {step === 'phone'
              ? 'Enter your mobile number to receive a 6-digit verification code'
              : `Enter the 6-digit code for ${countryCode}${phone.replace(/\D/g, '')}`}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
            {error}
          </div>
        )}

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">Country / Region Code</label>
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">Contact Number *</label>
              <div className="relative">
                <Smartphone className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter mobile number"
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 pl-10 pr-4 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">Full Name (for new patrons)</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your Full Name"
                className="w-full rounded-xl bg-[#18181e] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl gold-btn text-sm"
            >
              {loading ? 'Sending OTP...' : 'Send Verification OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {instantCode && (
              <div className="p-3.5 rounded-xl bg-[#19160e] border border-[#d4af37]/40 text-center">
                <p className="text-[11px] uppercase tracking-wider text-[#e5c98b]">
                  Your 6-Digit Verification OTP
                </p>
                <p className="text-2xl font-bold tracking-[0.35em] text-[#f5f0e6] mt-1">
                  {instantCode}
                </p>
                <button
                  type="button"
                  onClick={() => setOtp(instantCode)}
                  className="mt-1.5 text-[11px] underline text-[#d4af37] hover:text-[#f3e2b3]"
                >
                  Apply Code
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs text-[#a8a29e] mb-1.5">6-Digit Verification Code</label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="••••••"
                  autoFocus
                  className="w-full rounded-xl bg-[#18181e] border border-white/15 pl-10 pr-4 py-3 text-center text-lg tracking-[0.4em] text-[#f5f0e6] focus:outline-none focus:border-[#d4af37]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3 rounded-xl gold-btn text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{loading ? 'Verifying...' : 'Verify & Sign In'}</span>
            </button>

            <div className="flex items-center justify-between text-xs text-[#a8a29e]">
              <button
                type="button"
                onClick={() => {
                  setStep('phone');
                  setInstantCode('');
                  setError('');
                }}
                className="hover:text-[#d4af37]"
              >
                ← Change Number
              </button>
              <button
                type="button"
                disabled={resendTimer > 0 || loading}
                onClick={() => handleSendOtp()}
                className="text-[#e5c98b] hover:underline disabled:opacity-50"
              >
                {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
