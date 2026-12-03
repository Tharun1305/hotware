'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface ParagraphRevealProps {
  text?: string;
  children?: React.ReactNode;
  className?: string;
  delay?: number;
  stagger?: number; // 0.04s
  options?: ScrollInViewOptions;
}

export function ParagraphReveal({
  text,
  children,
  className = '',
  delay = 0.05,
  stagger = 0.04,
  options,
}: ParagraphRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return <p className={className}>{text || children}</p>;
  }

  // If text string is provided, split by sentence or newline for line-by-line reveal
  const lines = text ? text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean) : null;

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const lineVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 8,
      filter: 'blur(2px)',
      transition: { duration: 0.2 },
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.5,
        ease: [0.21, 0.47, 0.32, 0.98],
      },
    },
  };

  if (!lines) {
    // Reveal children directly as a block
    return (
      <motion.p
        ref={ref}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        variants={lineVariants}
        className={className}
      >
        {children}
      </motion.p>
    );
  }

  return (
    <motion.p
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={`select-text ${className}`}
    >
      {lines.map((line, idx) => (
        <motion.span
          key={idx}
          variants={lineVariants}
          className="inline mr-1"
        >
          {line}{' '}
        </motion.span>
      ))}
    </motion.p>
  );
}
