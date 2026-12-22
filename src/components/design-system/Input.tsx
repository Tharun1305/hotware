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
      md: 'py-2.5 px-4 text-xs sm:text-sm min-h-[42px]',
      lg: 'py-3.5 px-5 text-sm min-h-[48px]',
    }[sizeVariant];

    const hasValue = value !== undefined && value !== '' && value !== null;

    return (
      <div className={`relative flex items-center w-full rounded-full liquid-glass-pill border border-border-glass focus-within:border-[#00ff88]/60 focus-within:shadow-glass-glow-green transition-all ${className}`}>
        {icon ? (
          <div className="pl-3.5 pr-1 text-ink-muted shrink-0 flex items-center justify-center">
            {icon}
          </div>
        ) : (
          <div className="pl-3.5 pr-1 text-ink-muted shrink-0 flex items-center justify-center">
            <Search className="w-3.5 h-3.5" />
          </div>
        )}

        <input
          ref={ref}
          value={value}
          className={`flex-1 min-w-0 bg-transparent text-ink-primary placeholder:text-ink-muted focus:outline-none font-mono ${sizeClasses}`}
          {...props}
        />

        {hasValue && onClear && (
          <button
            type="button"
            onClick={onClear}
            className="pr-3 pl-1 text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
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
