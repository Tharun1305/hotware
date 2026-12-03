'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Filter, X } from 'lucide-react';

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface GlassFilterProps {
  label?: string;
  options: FilterOption[];
  selectedId: string;
  onSelect: (id: string) => void;
  onReset?: () => void;
  className?: string;
}

export function GlassFilter({
  label,
  options,
  selectedId,
  onSelect,
  onReset,
  className = '',
}: GlassFilterProps) {
  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <div className="flex items-center justify-between text-xs font-mono text-ink-secondary">
          <span className="flex items-center gap-1.5 uppercase tracking-wider">
            <Filter className="w-3 h-3 text-[#00ff88]" />
            {label}
          </span>
          {onReset && selectedId && (
            <button
              type="button"
              onClick={onReset}
              className="text-[10px] text-ink-muted hover:text-[#00ff88] flex items-center gap-0.5 cursor-pointer transition-colors"
            >
              <X className="w-2.5 h-2.5" />
              Reset
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {options.map(option => {
          const isSelected = selectedId === option.id;
          return (
            <motion.button
              key={option.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelect(option.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-all cursor-pointer select-none flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/40 shadow-[0_0_15px_rgba(0,255,136,0.18)] font-semibold'
                  : 'liquid-glass-pill text-ink-secondary hover:text-ink-primary hover:border-white/20'
              }`}
            >
              <span>{option.label}</span>
              {option.count !== undefined && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected
                      ? 'bg-[#00ff88]/20 text-[#00ff88]'
                      : 'bg-white/5 text-ink-muted'
                  }`}
                >
                  {option.count}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

