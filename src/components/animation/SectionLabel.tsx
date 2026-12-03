'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface SectionLabelProps {
  label: string;
  badge?: string;
  icon?: React.ReactNode;
  accent?: 'green' | 'cyan' | 'amber';
  className?: string;
  options?: ScrollInViewOptions;
}

export function SectionLabel({
  label,
  badge,
  icon,
  accent = 'green',
  className = '',
  options,
}: SectionLabelProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  const accentColor = {
    green: 'text-[#00ff88] border-[#00ff88]/40 bg-[#00ff88]/12',
    cyan: 'text-[#38bdf8] border-[#38bdf8]/40 bg-[#38bdf8]/12',
    amber: 'text-amber-400 border-amber-400/40 bg-amber-400/12',
  }[accent];

  const dotColor = {
    green: 'bg-[#00ff88]',
    cyan: 'bg-[#38bdf8]',
    amber: 'bg-amber-400',
  }[accent];

  if (prefersReduced) {
    return (
      <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-pill text-xs font-sans select-none ${className}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
        <span className="font-semibold tracking-wide text-ink-primary">{label}</span>
        {badge && <span className={`text-xs font-mono px-1.5 py-0.5 rounded-full border ${accentColor}`}>{badge}</span>}
      </div>
    );
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0, scale: 0.94, y: 6 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: [0.21, 0.47, 0.32, 0.98],
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-pill border border-border-glass shadow-glass-sm text-xs font-sans select-none overflow-hidden ${className}`}
    >
      {/* Specular Edge Top Highlight */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

      {icon ? (
        <span className="shrink-0">{icon}</span>
      ) : (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor} animate-pulse shrink-0`} aria-hidden="true" />
      )}

      <span className="font-semibold tracking-wide text-ink-primary">{label}</span>

      {badge && (
        <span className={`text-xs font-mono px-1.5 py-0.5 rounded-full border font-bold ${accentColor}`}>
          {badge}
        </span>
      )}
    </motion.div>
  );
}
