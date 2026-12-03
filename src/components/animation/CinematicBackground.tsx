'use client';

import React from 'react';

/**
 * CinematicBackground:
 * Lightweight, zero-JS-overhead ambient backdrop using pure CSS radial gradients
 * and technical graticule grid (no expensive GPU blur filters or rAF loops).
 */
export function CinematicBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-50 overflow-hidden select-none max-w-full"
      style={{ contain: 'strict' }}
    >
      {/* Pure CSS radial gradients (naturally soft without costly CSS blur filters) */}
      <div
        className="absolute -top-32 left-[10%] w-[520px] h-[520px] opacity-35 dark:opacity-25 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(0, 255, 136, 0.14) 0%, rgba(0, 255, 136, 0.03) 45%, transparent 72%)',
        }}
      />

      <div
        className="absolute top-[30%] -right-24 w-[580px] h-[580px] opacity-30 dark:opacity-20 pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, rgba(56, 189, 248, 0.02) 48%, transparent 72%)',
        }}
      />

      {/* Fine Technical Engineering Graticule Grid */}
      <div
        className="absolute inset-0 bg-technical-grid opacity-50 dark:opacity-35"
        style={{
          maskImage: 'radial-gradient(ellipse 70% 70% at 50% 40%, black 20%, transparent 85%)',
          WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 40%, black 20%, transparent 85%)',
        }}
      />
    </div>
  );
}
