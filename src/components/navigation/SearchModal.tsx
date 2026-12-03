'use client';

import React, { useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CornerDownLeft, Sparkles } from 'lucide-react';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K') && isOpen) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Ensure any background in-page dropdowns are instantly dismissed
  useEffect(() => {
    if (isOpen) {
      window.dispatchEvent(new CustomEvent('hotware:close-search-dropdowns'));
    }
  }, [isOpen]);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!modalRef.current) return;
    const rect = modalRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    modalRef.current.style.setProperty('--search-glare-x', `${x.toFixed(2)}%`);
    modalRef.current.style.setProperty('--search-glare-y', `${y.toFixed(2)}%`);
    modalRef.current.style.setProperty('--search-glare-opacity', '1');
  }, []);

  const handleMouseLeave = useCallback(() => {
    if (modalRef.current) {
      modalRef.current.style.setProperty('--search-glare-opacity', '0');
    }
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[80] flex items-start justify-center pt-12 md:pt-20 px-4 bg-black/80 backdrop-blur-md"
        >
          <div 
            className="fixed inset-0" 
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div 
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -12 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="relative w-full max-w-3xl max-h-[86vh] flex flex-col rounded-3xl liquid-glass-elevated border border-border-glass-bright shadow-glass-lg overflow-hidden z-10"
            style={{
              ['--search-glare-x' as string]: '50%',
              ['--search-glare-y' as string]: '50%',
              ['--search-glare-opacity' as string]: '0',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Desktop Specular Glare */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-250 z-0 opacity-[var(--search-glare-opacity,0)] rounded-3xl overflow-hidden hidden md:block"
              style={{
                background: 'radial-gradient(circle 340px at var(--search-glare-x,50%) var(--search-glare-y,50%), rgba(255, 255, 255, 0.12) 0%, rgba(0, 255, 136, 0.06) 45%, transparent 75%)',
              }}
            />

            {/* Specular Edge Top Highlight */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none z-20" />

            {/* Top Header Controls with Liquid Glass Styling */}
            <div className="px-5 py-3.5 bg-subtle/60 border-b border-border-subtle flex items-center justify-between shrink-0 relative z-10">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse shrink-0" />
                <span className="text-xs font-mono font-bold text-ink-primary tracking-wider">
                  UNIVERSAL HARDWARE SEARCH
                </span>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-7 h-7 rounded-full liquid-glass-pill flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
                title="Close Search (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Embedded Universal Search Bar */}
            <div className="p-4 sm:p-5 flex-1 min-h-0 flex flex-col relative z-10">
              <UniversalSearchBar
                variant="full-modal"
                autoFocus
                onSelectProduct={() => onClose()}
              />
            </div>

            {/* Footer shortcuts */}
            <div className="px-5 py-2.5 bg-subtle/60 border-t border-border-subtle flex items-center justify-between text-[11px] font-mono text-ink-muted shrink-0 relative z-10">
              <div className="flex items-center gap-4">
                <span className="text-[#00ff88] flex items-center gap-1 font-bold">
                  <Sparkles className="w-3 h-3" />
                  HOTWARE Live Search • HW-AI
                </span>
                <span>•</span>
                <span>Currency: INR (₹)</span>
              </div>
              <div className="flex items-center gap-2 text-ink-muted">
                <span>Navigate [↑/↓]</span>
                <span>Select [↵]</span>
                <CornerDownLeft className="w-3 h-3 text-[#00ff88]" />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
