'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface AnimatedDataTextProps {
  dataKey: string | number;
  children: React.ReactNode;
  className?: string;
  as?: 'div' | 'span' | 'p' | 'h2' | 'h3';
  direction?: 'up' | 'down' | 'fade';
}

export function AnimatedDataText({
  dataKey,
  children,
  className = '',
  as: Component = 'div',
  direction = 'up',
}: AnimatedDataTextProps) {
  const initialY = direction === 'up' ? 8 : direction === 'down' ? -8 : 0;
  const exitY = direction === 'up' ? -8 : direction === 'down' ? 8 : 0;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={dataKey}
        initial={{ opacity: 0, y: initialY, filter: 'blur(2px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={{ opacity: 0, y: exitY, filter: 'blur(2px)' }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
