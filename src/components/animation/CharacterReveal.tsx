'use client';

import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface CharacterRevealProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'span' | 'div';
  className?: string;
  delay?: number;
  stagger?: number; // default ~0.02s per char
  highlightWords?: string[];
  gradientWords?: string[];
  highlightClass?: string;
  options?: ScrollInViewOptions;
}

export function CharacterReveal({
  text,
  as: Component = 'h1',
  className = '',
  delay = 0,
  stagger = 0.018,
  highlightWords = [],
  gradientWords = [],
  highlightClass = 'text-[#00ff88]',
  options,
}: CharacterRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return <Component className={className}>{text}</Component>;
  }

  // Split into words, each containing characters
  const words = text.split(/\s+/);

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const effectiveStagger = isMobile ? Math.min(stagger, 0.008) : Math.min(stagger, 0.012);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: isMobile ? Math.min(delay, 0.01) : delay,
        staggerChildren: effectiveStagger,
      },
    },
  };

  const charVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 4,
      filter: 'none',
      transition: { duration: 0.12 },
    },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'none',
      transition: {
        duration: isMobile ? 0.2 : 0.25,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <Component className={`relative ${className}`}>
      {/* Screen Reader Accessible Fallback */}
      <span className="sr-only">{text}</span>

      {/* Cinematic Animated Characters */}
      <motion.span
        ref={ref}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? 'visible' : 'hidden'}
        aria-hidden="true"
        className="inline-block select-text"
      >
        {words.map((word, wordIndex) => {
          const isHighlighted = highlightWords.some(hw =>
            word.toLowerCase().includes(hw.toLowerCase())
          );
          const isGradient = gradientWords.some(gw =>
            word.toLowerCase().includes(gw.toLowerCase())
          );

          const wordClass = isGradient
            ? 'animate-gradient-text font-bold'
            : isHighlighted
              ? highlightClass
              : '';

          return (
            <span
              key={wordIndex}
              className={`inline-block mr-[0.28em] whitespace-nowrap ${wordClass}`}
            >
              {word.split('').map((char, charIndex) => (
                <motion.span
                  key={charIndex}
                  variants={charVariants}
                  className="inline-block"
                >
                  {char}
                </motion.span>
              ))}
            </span>
          );
        })}
      </motion.span>
    </Component>
  );
}
