'use client';
/* eslint-disable @next/next/no-img-element */

import React from 'react';

export interface ImageRevealProps {
  children?: React.ReactNode;
  src?: string;
  alt?: string;
  className?: string;
  aspectRatio?: string;
  delay?: number;
  duration?: number;
  scaleFrom?: number;
  options?: { amount?: number | 'some' | 'all'; margin?: string; once?: boolean };
}

export function ImageReveal({
  children,
  src,
  alt = 'Hotware Hardware',
  className = '',
  aspectRatio = 'aspect-video',
}: ImageRevealProps) {
  return (
    <div className={`overflow-hidden relative ${aspectRatio} ${className}`}>
      {children || (src && <img src={src} alt={alt} className="w-full h-full object-cover" />)}
    </div>
  );
}
