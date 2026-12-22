'use client';

import React from 'react';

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
      {tabs.map((tab) => {
        const isActive = activeId === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={`relative flex items-center gap-1.5 rounded-full transition-colors duration-150 cursor-pointer border ${itemPadding} ${
              isActive
                ? 'border-[#00ff88]/40 bg-[#00ff88]/10 text-signal-green font-semibold'
                : 'border-transparent text-ink-secondary hover:text-ink-primary hover:bg-subtle'
            }`}
          >
            {tab.icon && <span className="shrink-0">{tab.icon}</span>}
            <span>{tab.label}</span>
            {tab.badge !== undefined && (
              <span
                className={`text-[9px] px-1.5 py-0.5 rounded-full border ${
                  isActive
                    ? 'bg-[#00ff88]/15 border-[#00ff88]/35 text-signal-green'
                    : 'bg-surface border-border-glass text-ink-muted'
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
