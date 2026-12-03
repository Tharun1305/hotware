'use client';

import React from 'react';
import { PackageSearch, RefreshCw, AlertTriangle, Wifi, ServerCrash } from 'lucide-react';

// ─── Empty State ──────────────────────────────────────────────────
interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  title = 'No results found',
  description = 'Try adjusting your search or filters.',
  icon,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div className={`flex flex-col items-center justify-center py-16 px-6 text-center space-y-4 ${className}`}>
      <div className="w-14 h-14 rounded-full liquid-glass border border-border-glass flex items-center justify-center">
        {icon ?? <PackageSearch className="w-6 h-6 text-ink-muted" />}
      </div>
      <div className="space-y-1.5 max-w-sm">
        <h3 className="text-sm font-mono font-bold text-ink-primary">{title}</h3>
        <p className="text-xs font-sans text-ink-muted leading-relaxed">{description}</p>
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

// ─── Error State ──────────────────────────────────────────────────
interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  type?: 'generic' | 'network' | 'server';
  className?: string;
}

const errorConfig = {
  generic: { icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/30' },
  network: { icon: Wifi, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
  server: { icon: ServerCrash, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' },
};

export function ErrorState({
  title = 'Something went wrong',
  description = 'An unexpected error occurred. Please try again.',
  onRetry,
  type = 'generic',
  className = '',
}: ErrorStateProps) {
  const cfg = errorConfig[type];
  const Icon = cfg.icon;

  return (
    <div className={`flex flex-col items-center justify-center py-16 px-6 text-center space-y-4 ${className}`}>
      <div className={`w-14 h-14 rounded-full border flex items-center justify-center ${cfg.bg}`}>
        <Icon className={`w-6 h-6 ${cfg.color}`} />
      </div>
      <div className="space-y-1.5 max-w-sm">
        <h3 className="text-sm font-mono font-bold text-ink-primary">{title}</h3>
        <p className="text-xs font-sans text-ink-muted leading-relaxed">{description}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-xs font-mono text-ink-secondary hover:text-ink-primary transition-all cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}

// ─── Full Page Loader ─────────────────────────────────────────────
export function PageLoader({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-page/80 backdrop-blur-sm gap-4">
      <svg className="w-10 h-10 text-[#00ff88] animate-spin" viewBox="0 0 24 24" fill="none">
        <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
        <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      <p className="text-xs font-mono text-ink-muted">{message}</p>
    </div>
  );
}

