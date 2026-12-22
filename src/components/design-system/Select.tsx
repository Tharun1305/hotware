'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  icon?: React.ReactNode;
  label?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, icon, label, className = '', ...props }, ref) => {
    return (
      <div className={`relative inline-flex items-center min-w-0 max-w-full ${className || 'w-full'}`}>
        {icon && (
          <span className="absolute left-3 text-ink-muted pointer-events-none z-10">
            {icon}
          </span>
        )}
        <select
          ref={ref}
          className={`w-full min-w-0 truncate appearance-none liquid-glass-pill py-2 text-xs font-mono text-ink-primary bg-[var(--bg-surface)] border border-border-glass focus:outline-none focus:border-[#00ff88]/60 focus:shadow-glass-glow-green cursor-pointer transition-all ${
            icon ? 'pl-9 pr-9' : 'pl-4 pr-9'
          }`}
          {...props}
        >
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
              className="bg-[var(--bg-surface)] text-ink-primary py-1"
            >
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-3.5 h-3.5 text-ink-muted absolute right-3.5 pointer-events-none" />
      </div>
    );
  }
);

Select.displayName = 'Select';
