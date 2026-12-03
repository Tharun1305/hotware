'use client';

import React from 'react';

interface ProgressBarProps {
  /** 0–100. If undefined, renders indeterminate. */
  value?: number;
  label?: string;
  size?: 'xs' | 'sm' | 'md';
  color?: 'green' | 'blue' | 'amber';
  className?: string;
  showValue?: boolean;
}

const colorMap = {
  green: 'from-[#00ff88]/60 to-[#00ff88]',
  blue: 'from-blue-400/60 to-blue-400',
  amber: 'from-amber-400/60 to-amber-400',
};

const heightMap = {
  xs: 'h-0.5',
  sm: 'h-1',
  md: 'h-1.5',
};

export function ProgressBar({
  value,
  label,
  size = 'sm',
  color = 'green',
  className = '',
  showValue = false,
}: ProgressBarProps) {
  const isIndeterminate = value === undefined;

  return (
    <div className={`space-y-1.5 ${className}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      {(label || showValue) && (
        <div className="flex items-center justify-between text-[11px] font-mono text-ink-muted">
          {label && <span>{label}</span>}
          {showValue && value !== undefined && <span>{Math.round(value)}%</span>}
        </div>
      )}
      <div className={`w-full bg-white/5 rounded-full overflow-hidden ${heightMap[size]}`}>
        {isIndeterminate ? (
          <div
            className={`h-full w-1/3 rounded-full bg-gradient-to-r ${colorMap[color]} animate-[indeterminate_1.4s_ease-in-out_infinite]`}
          />
        ) : (
          <div
            className={`h-full rounded-full bg-gradient-to-r ${colorMap[color]} transition-all duration-500 ease-out`}
            style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          />
        )}
      </div>
    </div>
  );
}

