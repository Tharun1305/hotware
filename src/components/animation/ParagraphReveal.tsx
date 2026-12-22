'use client';

import React from 'react';

export interface ParagraphRevealProps {
  text?: string;
  children?: React.ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  options?: { amount?: number | 'some' | 'all'; margin?: string; once?: boolean };
}

export function ParagraphReveal({
  text,
  children,
  className = '',
}: ParagraphRevealProps) {
  return <p className={className}>{text || children}</p>;
}
