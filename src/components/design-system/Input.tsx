'use client';

import React from 'react';
import { Search, X } from 'lucide-react';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  icon?: React.ReactNode;
  onClear?: () => void;
  sizeVariant?: 'sm' | 'md' | 'lg';
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ icon, onClear, value, sizeVariant = 'md', className = '', ...props }, ref) => {
    const sizeClasses = {
      sm: 'py-2 px-3 text-xs min-h-[38px]',
      md: 'py-2.5 px-3 text-sm min-h-[46px]',
      lg: 'py-3 px-4 text-sm sm:text-base min-h-[50px]',
    }[sizeVariant];

    const hasValue = value !== undefined && value !== '' && value !== null;

    return (
      <div
        className={`relative flex items-center w-full rounded-full liquid-glass-elevated border border-border-glass shadow-glass-sm focus-within:border-[#00ff88]/60 focus-within:shadow-glass-glow-green transition-all ${className}`}
      >
        <div className="pl-4 pr-1 text-signal-green shrink-0 flex items-center justify-center">
          {icon || <Search className="w-4 h-4" />}
        </div>

        <input
          ref={ref}
          value={value}
          className={`flex-1 min-w-0 bg-transparent text-ink-primary placeholder:text-ink-muted focus:outline-none font-sans tracking-normal ${sizeClasses}`}
          {...props}
        />

        {hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="mr-2 w-7 h-7 rounded-full hover:bg-subtle flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer shrink-0"
            aria-label="Clear Input"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
