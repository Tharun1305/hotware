'use client';

import React from 'react';

interface SpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  color?: 'green' | 'white' | 'muted';
  label?: string;
  variant?: 'ring' | 'dots' | 'scan';
}

const sizeMap = {
  xs: 'w-3 h-3',
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-10 h-10',
};

const colorMap = {
  green: 'text-[#00ff88]',
  white: 'text-white',
  muted: 'text-ink-muted',
};

export function Spinner({ size = 'sm', color = 'green', label, variant = 'ring' }: SpinnerProps) {
  if (variant === 'dots') {
    return (
      <span className={`inline-flex items-center gap-1 ${colorMap[color]}`} aria-label={label || 'Loading'} role="status">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`rounded-full bg-current ${size === 'xs' || size === 'sm' ? 'w-1 h-1' : 'w-1.5 h-1.5'} animate-bounce`}
            style={{ animationDelay: `${i * 0.15}s`, animationDuration: '0.6s' }}
          />
        ))}
        {label && <span className="sr-only">{label}</span>}
      </span>
    );
  }

  if (variant === 'scan') {
    return (
      <span
        className={`inline-block relative ${sizeMap[size]} ${colorMap[color]}`}
        aria-label={label || 'Loading'}
        role="status"
      >
        <span className="absolute inset-0 rounded-full border border-current opacity-20" />
        <span
          className="absolute inset-0 rounded-full border border-current opacity-80"
          style={{
            clipPath: 'inset(0 50% 0 0)',
            animation: 'spin 1s linear infinite',
          }}
        />
        {label && <span className="sr-only">{label}</span>}
      </span>
    );
  }

  // Default: smooth ring
  return (
    <svg
      className={`${sizeMap[size]} ${colorMap[color]} animate-spin`}
      viewBox="0 0 24 24"
      fill="none"
      aria-label={label || 'Loading'}
      role="status"
    >
      <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
      {label && <title>{label}</title>}
    </svg>
  );
}

