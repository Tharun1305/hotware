'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export function FloatingBackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY > 380);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    buttonRef.current.style.setProperty('--fab-glare-x', `${x.toFixed(2)}%`);
    buttonRef.current.style.setProperty('--fab-glare-y', `${y.toFixed(2)}%`);
    buttonRef.current.style.setProperty('--fab-glare-opacity', '1');
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (buttonRef.current) {
      buttonRef.current.style.setProperty('--fab-glare-opacity', '0');
    }
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          ref={buttonRef}
          type="button"
          onClick={scrollToTop}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="!fixed bottom-4 left-4 lg:left-auto lg:bottom-6 lg:right-6 z-40 w-9 h-9 rounded-full liquid-glass-pill border border-border-glass-bright shadow-glass-md hover:border-[#00ff88]/60 hover:shadow-[0_0_20px_rgba(0,255,136,0.30)] flex items-center justify-center cursor-pointer select-none overflow-hidden group transition-colors"
          style={{
            position: 'fixed',
            ['--fab-glare-x' as string]: '50%',
            ['--fab-glare-y' as string]: '50%',
            ['--fab-glare-opacity' as string]: '0',
          }}
          aria-label="Scroll back to top"
          title="Scroll to Top"
        >
          {/* Specular Glare Reflection */}
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-200 z-0 opacity-[var(--fab-glare-opacity,0)] rounded-full overflow-hidden hidden md:block"
            style={{
              background: 'radial-gradient(circle 50px at var(--fab-glare-x,50%) var(--fab-glare-y,50%), rgba(255, 255, 255, 0.20) 0%, rgba(0, 255, 136, 0.15) 50%, transparent 80%)',
            }}
          />

          {/* Top Specular Rim */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none z-10" />

          <ArrowUp className="w-4 h-4 text-[#00ff88] group-hover:-translate-y-0.5 transition-transform relative z-10" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
