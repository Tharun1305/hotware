'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface SectionBackgroundProps {
  children: React.ReactNode;
  glowColor?: 'green' | 'cyan' | 'purple' | 'amber';
  className?: string;
  options?: ScrollInViewOptions;
}

export function SectionBackground({
  children,
  glowColor = 'green',
  className = '',
  options,
}: SectionBackgroundProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  const glowStyles = {
    green: 'from-[#00ff88]/10 via-[#00ff88]/3 to-transparent',
    cyan: 'from-[#38bdf8]/10 via-[#38bdf8]/3 to-transparent',
    purple: 'from-[#a855f7]/10 via-[#a855f7]/3 to-transparent',
    amber: 'from-[#f59e0b]/10 via-[#f59e0b]/3 to-transparent',
  };

  if (prefersReduced) {
    return <section className={`relative ${className}`}>{children}</section>;
  }

  const bgVariants: Variants = {
    hidden: {
      opacity: 0.25,
      scale: 0.95,
      transition: { duration: 0.4, ease: 'easeOut' },
    },
    visible: {
      opacity: 0.85,
      scale: 1,
      transition: { duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] },
    },
  };

  return (
    <section ref={ref} className={`relative ${className}`}>
      {/* Dynamic Scroll-Triggered Ambient Aura */}
      <motion.div
        variants={bgVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        className={`absolute -inset-x-10 -inset-y-6 bg-gradient-radial ${glowStyles[glowColor]} pointer-events-none rounded-[3rem] blur-2xl -z-10`}
      />
      {children}
    </section>
  );
}
