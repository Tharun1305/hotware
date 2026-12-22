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
      style={{
        contain: 'strict',
        transform: 'translate3d(0, 0, 0)',
        WebkitTransform: 'translate3d(0, 0, 0)',
      }}
    >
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
