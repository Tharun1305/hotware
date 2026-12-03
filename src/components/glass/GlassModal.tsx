'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export interface GlassModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}

export function GlassModal({
  isOpen,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'lg',
  className = '',
}: GlassModalProps) {
  const modalRef = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!modalRef.current) return;
    const rect = modalRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    modalRef.current.style.setProperty('--modal-glare-x', `${x.toFixed(2)}%`);
    modalRef.current.style.setProperty('--modal-glare-y', `${y.toFixed(2)}%`);
    modalRef.current.style.setProperty('--modal-glare-opacity', '1');
  };

  const handleMouseLeave = () => {
    if (modalRef.current) {
      modalRef.current.style.setProperty('--modal-glare-opacity', '0');
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const maxWidthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
  }[maxWidth];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Ambient Backdrop Blur */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Liquid Glass Modal Surface */}
          <motion.div
            ref={modalRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            className={`relative w-full ${maxWidthClass} rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-lg z-10 overflow-hidden ${className}`}
            style={{
              ['--modal-glare-x' as string]: '50%',
              ['--modal-glare-y' as string]: '50%',
              ['--modal-glare-opacity' as string]: '0',
            }}
          >
            {/* Desktop Specular Glare */}
            <div
              className="absolute inset-0 pointer-events-none transition-opacity duration-250 z-0 opacity-[var(--modal-glare-opacity,0)] rounded-2xl overflow-hidden hidden md:block"
              style={{
                background: 'radial-gradient(circle 320px at var(--modal-glare-x,50%) var(--modal-glare-y,50%), rgba(255, 255, 255, 0.12) 0%, rgba(0, 255, 136, 0.06) 45%, transparent 75%)',
              }}
            />

            {/* Specular Edge Top Highlight */}
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />

            {/* Header */}
            {(title || subtitle) && (
              <div className="flex items-center justify-between p-5 pb-3 border-b border-border-subtle">
                <div>
                  {typeof title === 'string' ? (
                    <h3 className="font-sans font-bold text-lg text-ink-primary tracking-tight">
                      {title}
                    </h3>
                  ) : (
                    title
                  )}
                  {subtitle && (
                    <p className="text-xs font-mono text-ink-secondary mt-0.5">{subtitle}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full liquid-glass-pill hover:border-white/30 flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Content */}
            <div className="p-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

