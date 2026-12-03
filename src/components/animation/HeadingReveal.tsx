'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface HeadingRevealProps {
  title: string | React.ReactNode;
  kicker?: string | React.ReactNode;
  subtitle?: string | React.ReactNode;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  align?: 'left' | 'center' | 'right';
  className?: string;
  delay?: number;
  options?: ScrollInViewOptions;
}

export function HeadingReveal({
  title,
  kicker,
  subtitle,
  badge,
  action,
  align = 'left',
  className = '',
  delay = 0,
  options,
}: HeadingRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return (
      <div className={`${align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left'} ${className}`}>
        {kicker && <div className="text-[11px] font-mono text-[#00ff88] uppercase tracking-wider mb-1.5">{kicker}</div>}
        <div className="flex items-center gap-3">
          <h2 className="text-2xl sm:text-3xl font-sans font-bold text-ink-primary tracking-tight">{title}</h2>
          {badge}
        </div>
        {subtitle && <p className="text-xs sm:text-sm font-sans text-ink-secondary mt-1.5 max-w-2xl">{subtitle}</p>}
        {action && <div className="mt-3">{action}</div>}
      </div>
    );
  }

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: 0.07,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 14,
      filter: 'blur(4px)',
      transition: { duration: 0.2, ease: 'easeOut' },
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.48,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={`${align === 'center' ? 'text-center flex flex-col items-center' : align === 'right' ? 'text-right flex flex-col items-end' : 'text-left'} ${className}`}
    >
      {kicker && (
        <motion.div variants={itemVariants} className="text-[11px] font-mono font-bold text-[#00ff88] uppercase tracking-wider mb-1.5">
          {kicker}
        </motion.div>
      )}

      <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl sm:text-3xl font-sans font-bold text-ink-primary tracking-tight">
          {title}
        </h2>
        {badge}
      </motion.div>

      {subtitle && (
        <motion.p variants={itemVariants} className="text-xs sm:text-sm font-sans text-ink-secondary leading-relaxed mt-2 max-w-2xl">
          {subtitle}
        </motion.p>
      )}

      {action && (
        <motion.div variants={itemVariants} className="mt-4">
          {action}
        </motion.div>
      )}
    </motion.div>
  );
}
