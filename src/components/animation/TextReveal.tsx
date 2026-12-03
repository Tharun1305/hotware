'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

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
  options?: ScrollInViewOptions;
}

export function TextReveal({
  text,
  as: Component = 'p',
  mode = 'word',
  className = '',
  delay = 0,
  stagger = 0.025,
  highlightWords = [],
  gradientWords = [],
  highlightClass = 'text-[#00ff88]',
  gradientClass = 'animate-gradient-text font-bold',
  options,
}: TextRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return <Component className={className}>{text}</Component>;
  }

  // Split into words, lines or characters
  const elements = mode === 'line'
    ? text.split('\n')
    : text.split(/\s+/);

  const containerVariants: Variants = {
    hidden: {
      opacity: 0,
      transition: {
        staggerChildren: 0.015,
        staggerDirection: -1,
      },
    },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: delay,
        staggerChildren: stagger,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: mode === 'line' ? 14 : 10,
      filter: 'blur(4px)',
      transition: {
        duration: 0.2,
      },
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <Component className={`relative ${className}`}>
      {/* Screen reader accessible invisible copy */}
      <span className="sr-only">{text}</span>

      <motion.span
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        aria-hidden="true"
        className="inline-block select-text"
      >
        {elements.map((segment, index) => {
          const isHighlighted = highlightWords.some(hw => 
            segment.toLowerCase().includes(hw.toLowerCase())
          );
          const isGradient = gradientWords.some(gw =>
            segment.toLowerCase().includes(gw.toLowerCase())
          );

          const wordClass = isGradient 
            ? gradientClass 
            : isHighlighted 
              ? highlightClass 
              : '';

          if (mode === 'line') {
            return (
              <motion.span
                key={index}
                variants={itemVariants}
                className="block"
              >
                {segment}
              </motion.span>
            );
          }

          return (
            <motion.span
              key={index}
              variants={itemVariants}
              className={`inline-block mr-[0.28em] last:mr-0 whitespace-nowrap ${wordClass}`}
            >
              {segment}
            </motion.span>
          );
        })}
      </motion.span>
    </Component>
  );
}
