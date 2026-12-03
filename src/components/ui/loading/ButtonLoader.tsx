'use client';

import React from 'react';
import { Spinner } from './Spinner';

interface ButtonLoaderProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingText?: string;
  children: React.ReactNode;
  variant?: 'primary' | 'glass' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

const variantClasses = {
  primary:
    'bg-[#00ff88] hover:bg-[#00ff88]/90 text-black font-bold shadow-[0_0_15px_rgba(0,255,136,0.3)] disabled:opacity-50',
  glass:
    'liquid-glass-pill hover:border-[#00ff88]/40 text-ink-primary disabled:opacity-50',
  danger:
    'bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-400 disabled:opacity-50',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-xs rounded-full',
  md: 'px-4 py-2 text-sm rounded-full',
  lg: 'px-6 py-3 text-sm rounded-full',
};

export function ButtonLoader({
  loading = false,
  loadingText,
  children,
  variant = 'glass',
  size = 'md',
  disabled,
  className = '',
  ...props
}: ButtonLoaderProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-mono transition-all cursor-pointer ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {loading && <Spinner size="xs" color={variant === 'primary' ? 'white' : 'green'} />}
      <span>{loading && loadingText ? loadingText : children}</span>
    </button>
  );
}

