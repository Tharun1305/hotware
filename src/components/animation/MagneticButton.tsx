'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, useSpring } from 'framer-motion';

export interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  strength?: number; // Distance multiplier (default 0.25)
  maxOffset?: number; // Max pixel pull (default 8)
  className?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

/**
 * MagneticButton:
 * Creates an Apple/Arc-style magnetic interaction where the control
 * subtly attracts toward the cursor on desktop pointer hover.
 */
export function MagneticButton({
  children,
  strength = 0.25,
  maxOffset = 8,
  className = '',
  onClick,
  ...props
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    // Check if pointer supports hover and not reduced motion
    const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setCanHover(hoverQuery.matches && !motionQuery.matches);
  }, []);

  const springConfig = { damping: 18, stiffness: 220, mass: 0.2 };
  const x = useSpring(0, springConfig);
  const y = useSpring(0, springConfig);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!canHover || !buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = (e.clientX - centerX) * strength;
      const deltaY = (e.clientY - centerY) * strength;

      // Clamp offset
      const clampedX = Math.max(-maxOffset, Math.min(maxOffset, deltaX));
      const clampedY = Math.max(-maxOffset, Math.min(maxOffset, deltaY));

      x.set(clampedX);
      y.set(clampedY);
    },
    [canHover, maxOffset, strength, x, y]
  );

  const handleMouseEnter = () => {
    if (canHover) setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={buttonRef}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.96 }}
      onClick={onClick}
      className={`relative inline-flex items-center justify-center transition-shadow select-none ${
        isHovered ? 'shadow-glass-md' : ''
      } ${className}`}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
}
