'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = (localStorage.getItem('hw_theme') || localStorage.getItem('hotware_theme')) as 'dark' | 'light' | null;
    const currentAttr = document.documentElement.getAttribute('data-theme') as 'dark' | 'light' | null;
    const currentClass = document.documentElement.classList.contains('light') ? 'light' : 'dark';
    const initialTheme = saved || currentAttr || currentClass || 'dark';
    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, []);

  const applyTheme = (newTheme: 'dark' | 'light') => {
    const root = document.documentElement;
    if (newTheme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
      root.setAttribute('data-theme', 'light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('hw_theme', nextTheme);
    localStorage.setItem('hotware_theme', nextTheme);
    applyTheme(nextTheme);
  };

  if (!mounted) {
    return (
      <div className={`w-[54px] h-[28px] rounded-full liquid-glass-pill opacity-0 ${className}`} />
    );
  }

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-label="Toggle dark/light theme"
      aria-checked={isDark}
      onClick={toggleTheme}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={`relative grid grid-cols-2 items-center w-[54px] h-[28px] !min-h-[28px] p-0 rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] transition-all cursor-pointer select-none group shrink-0 overflow-hidden ${className}`}
    >
      {/* Sliding Liquid Glass Circular Thumb (symmetric 2px vertical & 3px horizontal inset inside 52x26 box) */}
      <motion.div
        animate={{
          x: isDark ? 27 : 3,
        }}
        transition={{ type: 'spring', stiffness: 500, damping: 32 }}
        className={`absolute top-[2px] left-0 w-[22px] h-[22px] rounded-full pointer-events-none backdrop-blur-md ${
          isDark
            ? 'bg-white/12 border border-white/25 shadow-glass-sm'
            : 'bg-black/[0.08] border border-black/15 shadow-sm'
        }`}
      />

      {/* Sun Icon (Light side) */}
      <div
        className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-200 ${
          !isDark
            ? 'text-amber-500 drop-shadow-[0_0_6px_rgba(245,158,11,0.5)]'
            : 'text-ink-muted/45 group-hover:text-ink-muted/80'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </div>

      {/* Moon Icon (Dark side) */}
      <div
        className={`relative z-10 w-full h-full flex items-center justify-center transition-all duration-200 ${
          isDark
            ? 'text-signal-cyan drop-shadow-[0_0_6px_rgba(56,189,248,0.6)]'
            : 'text-ink-muted/45 group-hover:text-ink-muted/80'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </div>
    </button>
  );
}
