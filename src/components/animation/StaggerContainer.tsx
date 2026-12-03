'use client';

import React from 'react';
import { motion, type HTMLMotionProps, type Variants } from 'framer-motion';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface StaggerContainerProps extends Omit<HTMLMotionProps<'div'>, 'initial' | 'animate'> {
  children: React.ReactNode;
  staggerDelay?: number;
  initialDelay?: number;
  className?: string;
  options?: ScrollInViewOptions;
}

export function StaggerContainer({
  children,
  staggerDelay = 0.05,
  initialDelay = 0.02,
  className = '',
  options,
  ...rest
}: StaggerContainerProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLDivElement>(options);

  if (prefersReduced) {
    return (
      <div className={className} {...(rest as any)}>
        {children}
      </div>
    );
  }

  const containerVariants: Variants = {
    hidden: {
      opacity: 0,
      transition: {
        staggerChildren: 0.02,
        staggerDirection: -1,
      },
    },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: initialDelay,
        staggerChildren: staggerDelay,
      },
    },
  };

  return (
    <motion.div
      ref={ref}
      variants={containerVariants}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps extends Omit<HTMLMotionProps<'div'>, 'variants'> {
  children: React.ReactNode;
  className?: string;
  distance?: number;
  scale?: number;
}

export function StaggerItem({
  children,
  className = '',
  distance = 14,
  scale = 0.98,
  ...rest
}: StaggerItemProps) {
  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: distance,
      scale,
      transition: {
        duration: 0.2,
        ease: 'easeOut',
      },
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      },
    },
  };

  return (
    <motion.div variants={itemVariants} className={className} {...rest}>
      {children}
    </motion.div>
  );
}
