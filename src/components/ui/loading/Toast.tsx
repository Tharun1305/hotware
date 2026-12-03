'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────
export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextValue {
  addToast: (toast: Omit<ToastItem, 'id'>) => void;
}

// ─── Context ──────────────────────────────────────────────────────
const ToastContext = createContext<ToastContextValue | null>(null);

// ─── Singleton helper so toast() can be called outside components ─
let _addToast: ((t: Omit<ToastItem, 'id'>) => void) | null = null;

export const toast = {
  success: (title: string, description?: string) =>
    _addToast?.({ type: 'success', title, description }),
  error: (title: string, description?: string) =>
    _addToast?.({ type: 'error', title, description }),
  warning: (title: string, description?: string) =>
    _addToast?.({ type: 'warning', title, description }),
  info: (title: string, description?: string) =>
    _addToast?.({ type: 'info', title, description }),
};

// ─── Config per type ──────────────────────────────────────────────
const typeConfig: Record<ToastType, { icon: React.ElementType; border: string; iconColor: string }> = {
  success: { icon: CheckCircle2, border: 'border-[#00ff88]/40', iconColor: 'text-[#00ff88]' },
  error:   { icon: XCircle,      border: 'border-red-500/40',   iconColor: 'text-red-400' },
  warning: { icon: AlertTriangle, border: 'border-amber-500/40', iconColor: 'text-amber-400' },
  info:    { icon: Info,          border: 'border-blue-500/40',  iconColor: 'text-blue-400' },
};

// ─── Single Toast Item ────────────────────────────────────────────
function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: (id: string) => void }) {
  const cfg = typeConfig[item.type];
  const Icon = cfg.icon;

  React.useEffect(() => {
    const dur = item.duration ?? 4000;
    const timer = setTimeout(() => onDismiss(item.id), dur);
    return () => clearTimeout(timer);
  }, [item.id, item.duration, onDismiss]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className={`pointer-events-auto relative overflow-hidden w-full max-w-sm liquid-glass-elevated border ${cfg.border} rounded-2xl shadow-glass-lg p-4 flex items-start gap-3 select-none`}
      role="alert"
      aria-live="assertive"
    >
      {/* Specular Edge Top Highlight */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none z-10" />

      <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${cfg.iconColor}`} />
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className="text-xs font-mono font-semibold text-ink-primary leading-tight">{item.title}</p>
        {item.description && (
          <p className="text-[11px] font-sans text-ink-muted leading-relaxed">{item.description}</p>
        )}
      </div>
      <button
        onClick={() => onDismiss(item.id)}
        className="shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}

// ─── Provider ─────────────────────────────────────────────────────
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counterRef = useRef(0);

  const addToast = useCallback((t: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${counterRef.current++}`;
    setToasts(prev => [...prev.slice(-4), { ...t, id }]); // cap at 5
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Wire up singleton
  _addToast = addToast;

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}

      {/* Toast tray — bottom-right */}
      <div
        className="fixed bottom-6 right-4 sm:right-6 z-[200] flex flex-col gap-2.5 items-end pointer-events-none"
        aria-live="polite"
        aria-label="Notifications"
      >
        <AnimatePresence mode="popLayout">
          {toasts.map(item => (
            <Toast key={item.id} item={item} onDismiss={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

