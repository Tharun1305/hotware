'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedCounter } from './AnimatedCounter';

export interface BenchmarkBarProps {
  label: string;
  score: number;
  max: number;
  suffix?: string;
  sublabel?: string;
  color?: 'green' | 'cyan' | 'amber';
  delay?: number;
  className?: string;
}

export function BenchmarkBar({
  label,
  score,
  max,
  suffix = '',
  sublabel,
  color = 'green',
  delay = 0,
  className = '',
}: BenchmarkBarProps) {
  const percentage = Math.min(100, Math.max(3, (score / max) * 100));

  const colorStyles = {
    green: {
      bar: 'from-[#00ff88]/50 via-[#00ff88]/80 to-[#00ff88]',
      text: 'text-[#00ff88]',
      glow: 'rgba(0, 255, 136, 0.45)',
      tip: 'bg-[#00ff88]',
    },
    cyan: {
      bar: 'from-[#38bdf8]/50 via-[#38bdf8]/80 to-[#38bdf8]',
      text: 'text-[#38bdf8]',
      glow: 'rgba(56, 189, 248, 0.45)',
      tip: 'bg-[#38bdf8]',
    },
    amber: {
      bar: 'from-[#f59e0b]/50 via-[#f59e0b]/80 to-[#f59e0b]',
      text: 'text-amber-500',
      glow: 'rgba(245, 158, 11, 0.45)',
      tip: 'bg-amber-400',
    },
  }[color];

  return (
    <div className={`space-y-1.5 font-mono select-none ${className}`}>
      <div className="flex justify-between items-baseline text-xs">
        <span className="text-ink-secondary truncate max-w-[70%]">
          {label}
          {sublabel && <span className="text-[10px] text-ink-muted ml-2">({sublabel})</span>}
        </span>
        <span className={`font-bold flex items-center gap-0.5 ${colorStyles.text}`}>
          <AnimatedCounter value={score} duration={1.2} />
          {suffix && <span className="text-[10px] text-ink-muted font-normal ml-0.5">{suffix}</span>}
        </span>
      </div>

      {/* Progress Track */}
      <div className="h-2 w-full bg-surface/80 rounded-full overflow-hidden border border-border-glass relative">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${percentage}%` }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{
            duration: 1.0,
            delay,
            ease: [0.16, 1, 0.3, 1],
          }}
          className={`h-full bg-gradient-to-r ${colorStyles.bar} rounded-full relative`}
        >
          {/* Luminous Leading Edge Beam */}
          <div
            className={`absolute right-0 top-0 bottom-0 w-2.5 rounded-full ${colorStyles.tip}`}
            style={{
              boxShadow: `0 0 10px 2px ${colorStyles.glow}`,
            }}
          />
        </motion.div>
      </div>
    </div>
  );
}
