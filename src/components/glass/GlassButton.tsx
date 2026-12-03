'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

export interface GlassButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      variant = 'secondary',
      size = 'md',
      fullWidth = false,
      icon,
      children,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const sizeClasses = {
      sm: 'px-3 py-1 text-xs gap-1.5',
      md: 'px-4 py-2 text-xs sm:text-sm gap-2',
      lg: 'px-6 py-2.5 sm:py-3 text-sm sm:text-base gap-2.5',
    }[size];

    const variantClasses = {
      primary:
        'bg-[#00ff88]/15 hover:bg-[#00ff88]/25 text-[#00ff88] border border-[#00ff88]/40 shadow-sm hover:shadow-[0_0_12px_rgba(0,255,136,0.22)]',
      secondary:
        'liquid-glass-pill text-ink-primary hover:border-white/30 hover:bg-white/10 dark:hover:bg-white/10 shadow-glass-sm',
      ghost:
        'bg-transparent hover:bg-white/5 text-ink-secondary hover:text-ink-primary border border-transparent hover:border-white/10',
      danger:
        'bg-red-500/15 hover:bg-red-500/25 text-red-400 border border-red-500/35 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
    }[variant];

    return (
      <motion.button
        ref={ref}
        whileTap={{ scale: disabled ? 1 : 0.96 }}
        whileHover={{ scale: disabled ? 1 : 1.015, y: disabled ? 0 : -1 }}
        transition={{ type: 'spring', stiffness: 450, damping: 25 }}
        disabled={disabled}
        className={`relative inline-flex items-center justify-center font-mono font-medium rounded-full cursor-pointer select-none transition-colors overflow-hidden ${sizeClasses} ${variantClasses} ${
          fullWidth ? 'w-full' : ''
        } ${disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''} ${className}`}
        {...props}
      >
        {/* Subtle Specular Top Highlight */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />

        {icon && <span className="shrink-0">{icon}</span>}
        {children && <span>{children}</span>}
      </motion.button>
    );
  }
);

GlassButton.displayName = 'GlassButton';

