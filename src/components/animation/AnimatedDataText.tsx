'use client';

import React from 'react';

export interface AnimatedDataTextProps {
  dataKey: string | number;
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'span' | 'p' | 'h2' | 'h3';
  direction?: 'up' | 'down' | 'fade';
}

export function AnimatedDataText({
  children,
  className = '',
  as: Component = 'div',
}: AnimatedDataTextProps) {
  return <Component className={className}>{children}</Component>;
}
