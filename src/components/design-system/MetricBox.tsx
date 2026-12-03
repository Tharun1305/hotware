'use client';

import React from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { AnimatedCounter } from '@/components/animation/AnimatedCounter';

export interface MetricBoxProps {
  label: string;
  value?: React.ReactNode;
  numericValue?: number;
  prefix?: string;
  suffix?: string;
  subtext?: React.ReactNode;
  trend?: {
    value: string | number;
    direction: 'up' | 'down';
    label?: string;
  };
  accentColor?: 'green' | 'cyan' | 'amber' | 'default';
  className?: string;
}

export function MetricBox({
  label,
  value,
  numericValue,
  prefix = '',
  suffix = '',
  subtext,
  trend,
  accentColor = 'default',
  className = '',
}: MetricBoxProps) {
  const accentClasses = {
    green: 'border-l-2 border-l-[#00ff88]',
    cyan: 'border-l-2 border-l-[#38bdf8]',
    amber: 'border-l-2 border-l-amber-400',
    default: '',
  }[accentColor];

  const valueColor = {
    green: 'text-[#00ff88]',
    cyan: 'text-[#38bdf8]',
    amber: 'text-amber-400',
    default: 'text-ink-primary',
  }[accentColor];

  return (
    <div className={`p-3 sm:p-3.5 rounded-2xl liquid-glass border border-border-glass shadow-glass-sm hover:border-[#00ff88]/30 hover:-translate-y-0.5 hover:shadow-[0_8px_22px_-6px_rgba(0,255,136,0.18)] transition-all duration-200 space-y-1 relative overflow-hidden group ${accentClasses} ${className}`}>
      {/* Subtle Specular Top Rim */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />
      
      <div className="flex items-center justify-between text-xs font-sans font-medium text-ink-muted tracking-normal">
        <span>{label}</span>
        {trend && (
          <span
            className={`inline-flex items-center gap-0.5 font-mono font-bold ${
              trend.direction === 'down' ? 'text-[#00ff88]' : 'text-red-400'
            }`}
          >
            {trend.direction === 'down' ? (
              <TrendingDown className="w-2.5 h-2.5" />
            ) : (
              <TrendingUp className="w-2.5 h-2.5" />
            )}
            <span>{trend.value}</span>
          </span>
        )}
      </div>

      <div className={`text-lg sm:text-xl font-mono font-bold tracking-tight tabular-nums ${valueColor}`}>
        {numericValue !== undefined ? (
          <AnimatedCounter value={numericValue} prefix={prefix} suffix={suffix} />
        ) : typeof value === 'number' ? (
          <AnimatedCounter value={value} prefix={prefix} suffix={suffix} />
        ) : (
          value
        )}
      </div>

      {subtext && (
        <div className="text-xs font-sans text-ink-secondary leading-snug">
          {subtext}
        </div>
      )}
    </div>
  );
}
