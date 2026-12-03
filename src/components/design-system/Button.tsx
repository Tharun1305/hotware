'use client';

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { motion, HTMLMotionProps, useSpring } from 'framer-motion';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'cyan' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  magnetic?: boolean; // Subtle magnetic cursor pull on desktop
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
  children?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      fullWidth = false,
      magnetic = false,
      icon,
      iconRight,
      loading = false,
      children,
      className = '',
      disabled,
      onMouseMove,
      onMouseLeave,
      ...props
    },
    ref
  ) => {
    const internalRef = useRef<HTMLButtonElement | null>(null);
    const [canHover, setCanHover] = useState(false);

    useEffect(() => {
      const hoverQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
      const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setCanHover(hoverQuery.matches && !motionQuery.matches);
    }, []);

    const springConfig = { damping: 18, stiffness: 220, mass: 0.2 };
    const magX = useSpring(0, springConfig);
    const magY = useSpring(0, springConfig);

    const handleMouseMove = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        if (magnetic && canHover && internalRef.current) {
          const rect = internalRef.current.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const centerY = rect.top + rect.height / 2;
          const deltaX = (e.clientX - centerX) * 0.22;
          const deltaY = (e.clientY - centerY) * 0.22;
          magX.set(Math.max(-6, Math.min(6, deltaX)));
          magY.set(Math.max(-6, Math.min(6, deltaY)));
        }
        onMouseMove?.(e);
      },
      [magnetic, canHover, magX, magY, onMouseMove]
    );

    const handleMouseLeave = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        if (magnetic && canHover) {
          magX.set(0);
          magY.set(0);
        }
        onMouseLeave?.(e);
      },
      [magnetic, canHover, magX, magY, onMouseLeave]
    );

    const sizeClasses = {
      sm: 'px-3.5 py-2 text-xs min-h-[38px] gap-1.5',
      md: 'px-4 py-2.5 text-xs sm:text-sm min-h-[42px] gap-2',
      lg: 'px-6 py-3 text-sm sm:text-base min-h-[48px] gap-2.5',
    }[size];

    const variantClasses = {
      primary:
        'bg-[#00ff88]/12 hover:bg-[#00ff88]/22 text-[#00ff88] border border-transparent hover:border-[#00ff88]/45 hover:shadow-[0_0_16px_rgba(0,255,136,0.25)] font-bold',
      secondary:
        'bg-white/[0.04] text-ink-primary border border-transparent hover:border-[#00ff88]/40 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.18)]',
      cyan:
        'bg-[#38bdf8]/12 hover:bg-[#38bdf8]/22 text-[#38bdf8] border border-transparent hover:border-[#38bdf8]/45 hover:shadow-[0_0_16px_rgba(56,189,248,0.25)] font-bold',
      ghost:
        'bg-transparent hover:bg-white/5 text-ink-secondary hover:text-ink-primary border border-transparent hover:border-white/15',
      danger:
        'bg-red-500/12 hover:bg-red-500/22 text-red-400 border border-transparent hover:border-red-500/40 hover:shadow-[0_0_14px_rgba(239,68,68,0.2)]',
    }[variant];

    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={node => {
          internalRef.current = node;
          if (typeof ref === 'function') ref(node);
          else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
        }}
        style={magnetic && canHover ? { x: magX, y: magY } : undefined}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileTap={{ scale: isDisabled ? 1 : 0.97 }}
        whileHover={{ scale: isDisabled ? 1 : 1.015, y: isDisabled ? 0 : -1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 25 }}
        disabled={isDisabled}
        className={`relative inline-flex items-center justify-center font-mono font-medium rounded-full cursor-pointer select-none transition-all overflow-hidden ${sizeClasses} ${variantClasses} ${
          fullWidth ? 'w-full' : ''
        } ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''} ${className}`}
        {...props}
      >
        {/* Subtle Specular Top Highlight */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

        {loading ? (
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin shrink-0" />
        ) : (
          icon && <span className="shrink-0 transition-transform group-hover:scale-110">{icon}</span>
        )}

        {children && <span>{children}</span>}

        {iconRight && !loading && <span className="shrink-0 transition-transform group-hover:translate-x-0.5">{iconRight}</span>}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
