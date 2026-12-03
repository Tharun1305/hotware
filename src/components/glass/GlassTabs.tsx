'use client';

import React from 'react';
import { motion } from 'framer-motion';

export interface GlassTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export interface GlassTabsProps {
  tabs: GlassTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutId?: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function GlassTabs({
  tabs,
  activeId,
  onChange,
  layoutId = 'active-glass-tab',
  size = 'md',
  className = '',
}: GlassTabsProps) {
  const sizeClasses = {
    sm: 'p-1 gap-1 text-xs',
    md: 'p-1.5 gap-1.5 text-xs sm:text-sm',
  }[size];

  const itemPadding = {
    sm: 'px-2.5 py-1',
    md: 'px-3.5 py-1.5',
  }[size];

  return (
    <div
      className={`inline-flex items-center rounded-full liquid-glass-pill border border-border-glass shadow-glass-sm font-mono select-none ${sizeClasses} ${className}`}
    >
      {tabs.map(tab => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center gap-1.5 rounded-full transition-colors cursor-pointer ${itemPadding} ${
              isActive
                ? 'text-[#00ff88] font-semibold'
                : 'text-ink-secondary hover:text-ink-primary hover:bg-white/5'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-full liquid-glass border border-[#00ff88]/30 shadow-[0_0_15px_rgba(0,255,136,0.18)] -z-10"
              />
            )}
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span className="relative z-10">{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`text-[9px] px-1.5 py-0.2 rounded-full border ${
                  isActive
                    ? 'bg-[#00ff88]/20 border-[#00ff88]/40 text-[#00ff88]'
                    : 'bg-white/5 border-white/10 text-ink-muted'
                }`}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

