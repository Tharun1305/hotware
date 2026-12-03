'use client';
/* eslint-disable @next/next/no-img-element */

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface ImageRevealProps {
  children?: React.ReactNode;
  src?: string;
  alt?: string;
  className?: string;
  aspectRatio?: string;
  delay?: number;
  duration?: number;
  scaleFrom?: number;
  options?: ScrollInViewOptions;
}

export function ImageReveal({
  children,
  src,
  alt = 'Hotware Silicon Hardware',
  className = '',
  aspectRatio = 'aspect-video',
  delay = 0,
  duration = 0.65,
  scaleFrom = 1.06,
  options,
}: ImageRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return (
      <div className={`overflow-hidden ${aspectRatio} ${className}`}>
        {children || (src && <img src={src} alt={alt} className="w-full h-full object-cover" />)}
      </div>
    );
  }

  const imageVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: scaleFrom,
      filter: 'blur(4px)',
      transition: {
        duration: 0.3,
        ease: 'easeOut',
      },
    },
    visible: {
      opacity: 1,
      scale: 1,
      filter: 'blur(0px)',
      transition: {
        duration,
        delay,
        ease: [0.21, 0.47, 0.32, 0.98],
      },
    },
  };

  return (
    <div ref={ref} className={`overflow-hidden relative ${aspectRatio} ${className}`}>
      <motion.div
        variants={imageVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        className="w-full h-full"
      >
        {children || (src && <img src={src} alt={alt} className="w-full h-full object-cover" />)}
      </motion.div>
    </div>
  );
}
