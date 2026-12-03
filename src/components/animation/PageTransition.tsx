'use client';

import React from 'react';

export interface PageTransitionProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * PageTransition:
 * Zero-overhead layout wrapper avoiding full-tree Framer Motion remounts on route changes.
 */
export function PageTransition({ children, className = '' }: PageTransitionProps) {
  return (
    <div className={className}>
      {children}
    </div>
  );
}
