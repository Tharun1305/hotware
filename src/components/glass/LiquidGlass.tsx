'use client';

import React, { useRef, useCallback } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface LiquidGlassProps extends HTMLMotionProps<'div'> {
  variant?: 'standard' | 'elevated' | 'pill' | 'card' | 'interactive';
  interactiveGlare?: boolean;
  accentGlow?: boolean;
  specularTop?: boolean;
  children?: React.ReactNode;
  className?: string;
  as?: React.ElementType;
}

export const LiquidGlass = React.forwardRef<HTMLDivElement, LiquidGlassProps>(
  (
    {
      variant = 'standard',
      interactiveGlare = true,
      accentGlow = true,
      specularTop = true,
      children,
      className = '',
      style,
      onMouseMove,
      onMouseLeave,
      onTouchStart,
      onTouchEnd,
      ...props
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);

    const handleMouseMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (!interactiveGlare || !containerRef.current) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        containerRef.current.style.setProperty('--glare-x', `${x.toFixed(2)}%`);
        containerRef.current.style.setProperty('--glare-y', `${y.toFixed(2)}%`);
        containerRef.current.style.setProperty('--glare-opacity', '1');
        onMouseMove?.(e);
      },
      [interactiveGlare, onMouseMove]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (interactiveGlare && containerRef.current) {
          containerRef.current.style.setProperty('--glare-opacity', '0');
        }
        onMouseLeave?.(e);
      },
      [interactiveGlare, onMouseLeave]
    );

    const handleTouchStart = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (interactiveGlare && containerRef.current) {
          containerRef.current.style.setProperty('--glare-opacity', '0.5');
        }
        onTouchStart?.(e);
      },
      [interactiveGlare, onTouchStart]
    );

    const handleTouchEnd = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (interactiveGlare && containerRef.current) {
          setTimeout(() => {
            if (containerRef.current) containerRef.current.style.setProperty('--glare-opacity', '0');
          }, 200);
        }
        onTouchEnd?.(e);
      },
      [interactiveGlare, onTouchEnd]
    );

    const variantClasses = {
      standard: 'liquid-glass rounded-2xl',
      elevated: 'liquid-glass-elevated rounded-3xl',
      pill: 'liquid-glass-pill',
      card: 'liquid-glass-card rounded-2xl',
      interactive: 'liquid-glass-interactive rounded-2xl',
    }[variant];

    return (
      <motion.div
        ref={node => {
          containerRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative overflow-hidden ${variantClasses} ${className}`}
        style={{
          ...style,
          ['--glare-x' as string]: '50%',
          ['--glare-y' as string]: '50%',
          ['--glare-opacity' as string]: '0',
        }}
        {...props}
      >
        {/* Apple iOS Specular Fresnel Glare Layer with dual-stop optical reflection */}
        {interactiveGlare && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-250 z-0 opacity-[var(--glare-opacity,0)]"
            style={{
              background: accentGlow
                ? 'radial-gradient(circle 260px at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255, 255, 255, 0.12) 0%, rgba(0, 255, 136, 0.07) 45%, transparent 75%)'
                : 'radial-gradient(circle 260px at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255, 255, 255, 0.10) 0%, transparent 75%)',
            }}
          />
        )}

        {/* Specular Edge Top Highlight */}
        {specularTop && (
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none z-10" />
        )}

        {/* Content plane */}
        <div className="relative z-10 w-full h-full">{children}</div>
      </motion.div>
    );
  }
);

LiquidGlass.displayName = 'LiquidGlass';
