'use client';

import React, { useRef, useCallback } from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface GlassCardProps extends HTMLMotionProps<'div'> {
  elevated?: boolean;
  interactiveGlare?: boolean;
  hoverLift?: boolean;
  perspectiveTilt?: boolean; // Subtle 3D perspective tracking on desktop
  animatedBorder?: boolean;   // Traveling specular border beam on hover
  accentGlow?: boolean; // Subtle neon green halo in the reflection
  children?: React.ReactNode;
  className?: string;
}

export const GlassCard = React.forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      elevated = false,
      interactiveGlare = true,
      hoverLift = true,
      perspectiveTilt = false,
      animatedBorder = false,
      accentGlow = true,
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
    const cardRef = useRef<HTMLDivElement | null>(null);

    // Direct DOM property manipulation: 0 React re-renders on mousemove
    // Adapts to high refresh displays (60Hz, 120Hz, 144Hz, 240Hz)
    const handleMouseMove = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        if (interactiveGlare) {
          cardRef.current.style.setProperty('--glare-x', `${x.toFixed(2)}%`);
          cardRef.current.style.setProperty('--glare-y', `${y.toFixed(2)}%`);
          cardRef.current.style.setProperty('--glare-opacity', '1');
        }

        if (perspectiveTilt) {
          const tiltX = (((y / 100) - 0.5) * -3.5).toFixed(2);
          const tiltY = (((x / 100) - 0.5) * 3.5).toFixed(2);
          cardRef.current.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-2px)`;
        }

        onMouseMove?.(e);
      },
      [interactiveGlare, perspectiveTilt, onMouseMove]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (cardRef.current) {
          if (interactiveGlare) {
            cardRef.current.style.setProperty('--glare-opacity', '0');
          }
          if (perspectiveTilt) {
            cardRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
          }
        }
        onMouseLeave?.(e);
      },
      [interactiveGlare, perspectiveTilt, onMouseLeave]
    );

    const handleTouchStart = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (interactiveGlare && cardRef.current) {
          cardRef.current.style.setProperty('--glare-opacity', '0.5');
        }
        onTouchStart?.(e);
      },
      [interactiveGlare, onTouchStart]
    );

    const handleTouchEnd = useCallback(
      (e: React.TouchEvent<HTMLDivElement>) => {
        if (interactiveGlare && cardRef.current) {
          setTimeout(() => {
            if (cardRef.current) cardRef.current.style.setProperty('--glare-opacity', '0');
          }, 200);
        }
        onTouchEnd?.(e);
      },
      [interactiveGlare, onTouchEnd]
    );

    return (
      <motion.div
        ref={node => {
          cardRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        whileHover={hoverLift ? { y: -1.5 } : undefined}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className={`relative overflow-hidden hover:will-change-transform contain-paint ${elevated ? 'liquid-glass-elevated rounded-2xl' : 'liquid-glass-card rounded-2xl'
          } ${className}`}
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
                ? 'radial-gradient(circle 280px at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255, 255, 255, 0.12) 0%, rgba(0, 255, 136, 0.07) 40%, transparent 75%)'
                : 'radial-gradient(circle 280px at var(--glare-x, 50%) var(--glare-y, 50%), rgba(255, 255, 255, 0.10) 0%, transparent 75%)',
            }}
          />
        )}

        {/* Specular Edge Top Highlight */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/30 to-transparent pointer-events-none z-10" />

        {/* Content */}
        <div className="relative z-10 w-full h-full">{children}</div>
      </motion.div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
