'use client';

import React from 'react';

export interface ScrollRevealProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  options?: { amount?: number | 'some' | 'all'; margin?: string; once?: boolean };
}

/**
 * ScrollReveal: renders content immediately with zero opacity-0/blur flicker
 * when switching routes, tabs, filters, or options.
 */
export function ScrollReveal({
  children,
  className = '',
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  direction: _direction,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  distance: _distance,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  delay: _delay,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  duration: _duration,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  options: _options,
  ...rest
}: ScrollRevealProps) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}
