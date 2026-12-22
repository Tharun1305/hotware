'use client';

import React from 'react';
import { type ScrollInViewOptions } from './useScrollInView';

export interface SectionBackgroundProps {
  children: React.ReactNode;
  glowColor?: 'green' | 'cyan' | 'purple' | 'amber';
  className?: string;
  options?: ScrollInViewOptions;
}

export function SectionBackground({
  children,
  className = '',
}: SectionBackgroundProps) {
  return <section className={`relative ${className}`}>{children}</section>;
}
