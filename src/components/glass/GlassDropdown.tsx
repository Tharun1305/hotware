'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

export interface GlassDropdownItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string;
  disabled?: boolean;
}

export interface GlassDropdownProps {
  items: GlassDropdownItem[];
  selectedId?: string;
  onSelect: (item: GlassDropdownItem) => void;
  placeholder?: string;
  className?: string;
}

export function GlassDropdown({
  items,
  selectedId,
  onSelect,
  placeholder = 'Select option',
  className = '',
}: GlassDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedItem = items.find(i => i.id === selectedId);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className="flex items-center justify-between gap-2.5 px-4 py-2 rounded-full liquid-glass-pill hover:border-white/25 text-xs font-mono text-ink-primary select-none transition-all cursor-pointer shadow-glass-sm"
      >
        <div className="flex items-center gap-2 truncate">
          {selectedItem?.icon && <span className="shrink-0">{selectedItem.icon}</span>}
          <span className="truncate">{selectedItem ? selectedItem.label : placeholder}</span>
        </div>
        <ChevronDown
          className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#00ff88]' : ''
          }`}
        />
      </button>

      {/* Translucent Glass Menu Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            className="absolute left-0 top-full mt-2 min-w-[200px] w-full z-50 p-1.5 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-lg font-mono text-xs overflow-hidden"
          >
            {/* Specular Edge Top Highlight */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none" />

            <div className="space-y-0.5 max-h-60 overflow-y-auto">
              {items.map(item => {
                const isSelected = item.id === selectedId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={item.disabled}
                    onClick={() => {
                      if (!item.disabled) {
                        onSelect(item);
                        setIsOpen(false);
                      }
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#00ff88]/15 text-[#00ff88] font-semibold'
                        : item.disabled
                        ? 'opacity-40 cursor-not-allowed'
                        : 'text-ink-secondary hover:text-ink-primary hover:bg-white/10 dark:hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      {item.icon && <span className="shrink-0">{item.icon}</span>}
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-white/5 border border-white/10 text-ink-muted">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

