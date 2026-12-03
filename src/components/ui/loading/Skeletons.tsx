'use client';

import React from 'react';

// ─── Shimmer base ────────────────────────────────────────────────
function Shimmer({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div
      style={style}
      className={`relative overflow-hidden rounded-xl bg-white/5 before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.6s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/8 before:to-transparent ${className}`}
    />
  );
}

// ─── Generic product card skeleton ───────────────────────────────
export function SkeletonCard({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-3xl liquid-glass border border-border-glass p-5 space-y-4 ${className}`}>
      {/* Badge row */}
      <div className="flex items-center gap-2">
        <Shimmer className="h-5 w-20 rounded-full" />
        <Shimmer className="h-5 w-14 rounded-full" />
      </div>
      {/* Title */}
      <div className="space-y-2">
        <Shimmer className="h-5 w-4/5" />
        <Shimmer className="h-4 w-3/5" />
      </div>
      {/* Spec grid */}
      <div className="grid grid-cols-2 gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="rounded-2xl bg-white/5 p-3 space-y-1">
            <Shimmer className="h-3 w-14" />
            <Shimmer className="h-5 w-20" />
          </div>
        ))}
      </div>
      {/* Price + button */}
      <div className="flex items-center justify-between pt-2 border-t border-white/5">
        <Shimmer className="h-7 w-24" />
        <Shimmer className="h-9 w-24 rounded-full" />
      </div>
    </div>
  );
}

// ─── Compact product card skeleton (search / explorer grid) ──────
export function SkeletonProductCard({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-2xl liquid-glass border border-border-glass p-4 space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <Shimmer className="h-4 w-32" />
        <Shimmer className="h-5 w-16 rounded-full" />
      </div>
      <Shimmer className="h-3 w-full" />
      <Shimmer className="h-3 w-4/5" />
      <div className="flex items-center justify-between pt-1">
        <Shimmer className="h-6 w-20" />
        <Shimmer className="h-7 w-20 rounded-full" />
      </div>
    </div>
  );
}

// ─── Table skeleton (comparison pages) ───────────────────────────
export function SkeletonTable({ rows = 6, cols = 3 }: { rows?: number; cols?: number }) {
  return (
    <div className="rounded-3xl liquid-glass border border-border-glass overflow-hidden">
      {/* Header row */}
      <div
        className="grid gap-px bg-white/5 border-b border-white/5"
        style={{ gridTemplateColumns: `repeat(${cols + 1}, minmax(0,1fr))` }}
      >
        <div className="p-4 bg-black/30" />
        {[...Array(cols)].map((_, i) => (
          <div key={i} className="p-4 bg-black/30 space-y-1.5">
            <Shimmer className="h-4 w-32" />
            <Shimmer className="h-3 w-20" />
          </div>
        ))}
      </div>
      {/* Body rows */}
      {[...Array(rows)].map((_, r) => (
        <div
          key={r}
          className="grid gap-px border-b border-white/5 last:border-0"
          style={{ gridTemplateColumns: `repeat(${cols + 1}, minmax(0,1fr))` }}
        >
          <div className="p-3 bg-black/20">
            <Shimmer className="h-3 w-24" />
          </div>
          {[...Array(cols)].map((_, c) => (
            <div key={c} className="p-3">
              <Shimmer className="h-4 w-20" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── Chart skeleton ───────────────────────────────────────────────
export function SkeletonChart({ height = 220 }: { height?: number }) {
  return (
    <div
      className="w-full rounded-2xl liquid-glass border border-border-glass overflow-hidden relative"
      style={{ height }}
    >
      {/* Y-axis labels */}
      <div className="absolute left-3 inset-y-4 flex flex-col justify-between">
        {[...Array(5)].map((_, i) => (
          <Shimmer key={i} className="h-2.5 w-12" />
        ))}
      </div>
      {/* Line placeholder */}
      <svg
        className="absolute inset-0 w-full h-full opacity-10"
        viewBox="0 0 400 200"
        preserveAspectRatio="none"
      >
        <polyline
          points="0,160 60,120 120,140 180,80 240,100 300,60 360,90 400,50"
          fill="none"
          stroke="#00ff88"
          strokeWidth="2"
        />
      </svg>
      {/* Shimmer overlay */}
      <Shimmer className="absolute inset-0" />
    </div>
  );
}

// ─── News article card skeleton ───────────────────────────────────
export function SkeletonNewsCard({ className = '' }: { className?: string }) {
  return (
    <div className={`rounded-3xl liquid-glass border border-border-glass p-5 space-y-3 ${className}`}>
      <div className="flex items-center gap-2">
        <Shimmer className="h-4 w-16 rounded-full" />
        <Shimmer className="h-4 w-12 rounded-full" />
      </div>
      <Shimmer className="h-5 w-full" />
      <Shimmer className="h-4 w-11/12" />
      <Shimmer className="h-4 w-4/5" />
      <Shimmer className="h-3 w-24" />
    </div>
  );
}

// ─── Advisor message skeleton ─────────────────────────────────────
export function SkeletonAdvisorMessage() {
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-2 px-2">
        <Shimmer className="h-3 w-28" />
        <Shimmer className="h-3 w-10" />
      </div>
      <div className="max-w-3xl w-full rounded-3xl liquid-glass border border-border-glass p-5 space-y-2.5">
        {[100, 90, 95, 70, 85].map((w, i) => (
          <Shimmer key={i} className={`h-3.5`} style={{ width: `${w}%` } as React.CSSProperties} />
        ))}
        <div className="pt-2 space-y-2">
          {[75, 80].map((w, i) => (
            <Shimmer key={i} className="h-3" style={{ width: `${w}%` } as React.CSSProperties} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Search result skeleton ───────────────────────────────────────
export function SkeletonSearchResult() {
  return (
    <div className="px-5 py-4 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Shimmer className="w-9 h-9 rounded-full shrink-0" />
        <div className="space-y-1.5">
          <Shimmer className="h-4 w-40" />
          <Shimmer className="h-3 w-28" />
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right space-y-1">
          <Shimmer className="h-4 w-20" />
          <Shimmer className="h-3 w-14" />
        </div>
        <div className="flex items-center gap-1.5">
          <Shimmer className="h-7 w-16 rounded-full" />
          <Shimmer className="w-7 h-7 rounded-full" />
          <Shimmer className="w-7 h-7 rounded-full" />
        </div>
      </div>
    </div>
  );
}

