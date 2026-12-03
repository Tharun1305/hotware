'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface GlassTooltipProps {
  content: React.ReactNode;
  children: React.ReactNode;
  position?: 'top' | 'bottom';
  className?: string;
}

export function GlassTooltip({
  content,
  children,
  position = 'top',
  className = '',
}: GlassTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  const posClass = {
    top: 'bottom-full mb-2 left-1/2 -translate-x-1/2',
    bottom: 'top-full mt-2 left-1/2 -translate-x-1/2',
  }[position];

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: position === 'top' ? 4 : -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: position === 'top' ? 4 : -4 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className={`absolute ${posClass} z-50 pointer-events-none whitespace-nowrap px-3 py-1.5 rounded-full liquid-glass-pill border border-border-glass-bright shadow-glass-md text-[11px] font-mono text-ink-primary`}
          >
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />
            {content}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

