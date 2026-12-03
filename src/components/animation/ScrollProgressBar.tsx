'use client';

import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

/**
 * ScrollProgressBar:
 * Razor-thin liquid emerald/cyan progress trace pinned to the top viewport edge
 * giving continuous spring-damped feedback while scrolling across any page.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2px] z-[90] origin-left pointer-events-none bg-gradient-to-r from-[#00ff88] via-[#38bdf8] to-[#00ff88] opacity-80"
      style={{ scaleX }}
    />
  );
}
