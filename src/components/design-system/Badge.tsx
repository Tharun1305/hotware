'use client';

import React from 'react';

export type BadgeVariant = 'green' | 'cyan' | 'amber' | 'red' | 'purple' | 'muted' | 'default' | 'outline';
export type BadgeSize = 'xs' | 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  pulsingDot?: boolean;
  children: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, string> = {
  green: 'bg-[#00ff88]/15 border-[#00ff88]/40 text-[#00ff88] shadow-[0_0_10px_rgba(0,255,136,0.15)]',
  cyan: 'bg-[#38bdf8]/15 border-[#38bdf8]/40 text-[#38bdf8] shadow-[0_0_10px_rgba(56,189,248,0.15)]',
  amber: 'bg-amber-500/15 border-amber-500/40 text-amber-400',
  red: 'bg-red-500/15 border-red-500/40 text-red-400',
  purple: 'bg-purple-500/15 border-purple-500/40 text-purple-400',
  muted: 'bg-subtle/80 border-border-subtle text-ink-muted',
  default: 'liquid-glass-pill border-border-glass text-ink-secondary hover:text-ink-primary',
  outline: 'bg-transparent border-border-glass text-ink-secondary',
};

const sizeStyles: Record<BadgeSize, string> = {
  xs: 'text-[9px] px-2 py-0.5 gap-1',
  sm: 'text-[10px] px-2.5 py-0.5 gap-1.5',
  md: 'text-xs px-3 py-1 gap-1.5',
};

export function Badge({
  variant = 'default',
  size = 'sm',
  icon,
  pulsingDot = false,
  children,
  className = '',
  ...props
}: BadgeProps) {
  const dotColor = {
    green: 'bg-[#00ff88]',
    cyan: 'bg-[#38bdf8]',
    amber: 'bg-amber-400',
    red: 'bg-red-400',
    purple: 'bg-purple-400',
    muted: 'bg-ink-muted',
    default: 'bg-[#00ff88]',
    outline: 'bg-ink-muted',
  }[variant];

  return (
    <span
      className={`inline-flex items-center font-mono font-medium rounded-full border transition-all select-none max-w-full break-words whitespace-normal leading-relaxed ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {pulsingDot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColor} animate-pulse shrink-0`} aria-hidden="true" />
      )}
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate sm:overflow-visible sm:whitespace-normal">{children}</span>
    </span>
  );
}
