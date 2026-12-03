'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface ChartRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  showScanline?: boolean;
  options?: ScrollInViewOptions;
}

export function ChartReveal({
  children,
  className = '',
  delay = 0.05,
  duration = 0.6,
  showScanline = true,
  options,
}: ChartRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  const chartVariants: Variants = {
    hidden: {
      opacity: 0,
      scale: 0.98,
      y: 14,
      transition: {
        duration: 0.25,
        ease: 'easeOut',
      },
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        duration,
        delay,
        ease: [0.21, 0.47, 0.32, 0.98],
      },
    },
  };

  const scanlineVariants: Variants = {
    hidden: { x: '-100%', opacity: 0 },
    visible: {
      x: '100%',
      opacity: [0, 0.8, 0],
      transition: {
        duration: 1.4,
        delay: delay + 0.1,
        ease: 'easeInOut',
      },
    },
  };

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {showScanline && (
        <motion.div
          variants={scanlineVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
          className="absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-[#00ff88]/20 to-transparent pointer-events-none z-20"
        />
      )}
      <motion.div
        variants={chartVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}
