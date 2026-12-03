'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface SpecHighlightProps {
  label?: string;
  value: React.ReactNode;
  unit?: string;
  variant?: 'green' | 'cyan' | 'amber' | 'neutral';
  pulse?: boolean;
  className?: string;
  options?: ScrollInViewOptions;
}

export function SpecHighlight({
  label,
  value,
  unit,
  variant = 'green',
  pulse = false,
  className = '',
  options,
}: SpecHighlightProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  const variantStyles = {
    green: 'text-[#00ff88] border-[#00ff88]/30 bg-[#00ff88]/10',
    cyan: 'text-[#38bdf8] border-[#38bdf8]/30 bg-[#38bdf8]/10',
    amber: 'text-amber-400 border-amber-400/30 bg-amber-400/10',
    neutral: 'text-ink-primary border-border-glass bg-white/5',
  }[variant];

  if (prefersReduced) {
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-mono font-bold ${variantStyles} ${className}`}>
        {label && <span className="text-[10px] text-ink-muted uppercase font-normal">{label}:</span>}
        <span>{value}</span>
        {unit && <span className="text-[10px] opacity-80">{unit}</span>}
      </span>
    );
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0, scale: 0.92, y: 4 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration: 0.35,
        ease: [0.21, 0.47, 0.32, 0.98],
      },
    },
  };

  return (
    <motion.span
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-mono font-bold select-text ${variantStyles} ${
        pulse ? 'animate-spec-pulse' : ''
      } ${className}`}
    >
      {label && <span className="text-[10px] text-ink-muted uppercase font-normal">{label}:</span>}
      <span>{value}</span>
      {unit && <span className="text-[10px] opacity-80">{unit}</span>}
    </motion.span>
  );
}
