'use client';

import React from 'react';

export interface AnimatedGradientTextProps {
  children: React.ReactNode;
  variant?: 'green-cyan' | 'cyan-green' | 'amber-green';
  className?: string;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p' | 'div';
}

export function AnimatedGradientText({
  children,
  variant = 'green-cyan',
  className = '',
  as: Component = 'span',
}: AnimatedGradientTextProps) {
  const gradientClass = {
    'green-cyan': 'animate-gradient-text',
    'cyan-green': 'animate-gradient-cyan',
    'amber-green': 'bg-gradient-to-r from-amber-400 via-[#00ff88] to-[#38bdf8] bg-clip-text text-transparent',
  }[variant];

  return (
    <Component className={`inline-block font-bold ${gradientClass} ${className}`}>
      {children}
    </Component>
  );
}
