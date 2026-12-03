import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Enter password',
  required = false,
  minLength,
  className = '',
  leftIcon: LeftIcon = null,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      {LeftIcon && (
        <LeftIcon className="w-4 h-4 text-[#d4af37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
      )}
      <input
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl bg-[#18181e] border border-white/15 ${
          LeftIcon ? 'pl-10' : 'px-3.5'
        } pr-10 py-2.5 text-sm text-[#f5f0e6] focus:outline-none focus:border-[#d4af37] ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#a8a29e] hover:text-[#e5c98b] transition"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
