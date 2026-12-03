'use client';

import React from 'react';
import { motion, type HTMLMotionProps, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface ScrollRevealProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate' | 'exit'> {
  children: React.ReactNode;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  distance?: number;
  delay?: number;
  duration?: number;
  className?: string;
  options?: ScrollInViewOptions;
}

export function ScrollReveal({
  children,
  direction = 'up',
  distance = 14,
  delay = 0,
  duration = 0.45,
  className = '',
  options,
  ...rest
}: ScrollRevealProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return (
      <div className={className} {...(rest as any)}>
        {children}
      </div>
    );
  }

  const offsetMap = {
    up: { y: distance, x: 0 },
    down: { y: -distance, x: 0 },
    left: { x: distance, y: 0 },
    right: { x: -distance, y: 0 },
    none: { x: 0, y: 0 },
  };

  const initialOffset = offsetMap[direction] || offsetMap.up;

  const variants: Variants = {
    hidden: {
      opacity: 0,
      x: initialOffset.x,
      y: initialOffset.y,
      scale: 0.99,
      transition: {
        duration: 0.2,
        ease: [0.32, 0, 0.67, 0],
      },
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // Apple fluid spring curve
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={variants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
