'use client';

import React from 'react';

export interface TextRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'p' | 'span' | 'div';
  mode?: 'word' | 'line' | 'character';
  className?: string;
  delay?: number;
  stagger?: number;
  highlightWords?: string[];
  gradientWords?: string[];
  highlightClass?: string;
  gradientClass?: string;
  options?: { amount?: number | 'some' | 'all'; margin?: string; once?: boolean };
}

export function TextReveal({
  text,
  as: Component = 'p',
  className = '',
}: TextRevealProps) {
  return <Component className={className}>{text}</Component>;
}
