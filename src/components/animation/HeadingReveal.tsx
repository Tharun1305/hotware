'use client';

import React from 'react';

export interface HeadingRevealProps {
  title: string | React.ReactNode;
  kicker?: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
  delay?: number;
  options?: { amount?: number | 'some' | 'all'; margin?: string; once?: boolean };
}

export function HeadingReveal({
  title,
  kicker,
  subtitle,
  badge,
  action,
  align = 'left',
  className = '',
}: HeadingRevealProps) {
  return (
    <div
      className={`${
        align === 'center'
          ? 'text-center flex flex-col items-center'
          : align === 'right'
            ? 'text-right flex flex-col items-end'
            : 'text-left'
      } ${className}`}
    >
      {kicker && (
        <div className="text-[11px] font-mono font-bold text-signal-green uppercase tracking-wider mb-1.5">
          {kicker}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl sm:text-3xl font-sans font-bold text-ink-primary tracking-tight">
          {title}
        </h2>
        {badge}
      </div>

      {subtitle && (
        <p className="text-xs sm:text-sm font-sans text-ink-secondary leading-relaxed mt-2 max-w-2xl">
          {subtitle}
        </p>
      )}

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
