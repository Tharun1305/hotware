'use client';

import { useRef, useEffect, useCallback } from 'react';

export interface UseLiquidGlareOptions {
  enabled?: boolean;
  accent?: 'white' | 'green' | 'cyan';
  radius?: number; // e.g. 260
}

/**
 * useLiquidGlare
 * 
 * High-performance, zero-re-render pointer glare tracking for Apple-inspired liquid glass surfaces.
 * Directly mutates CSS custom variables (--glare-x, --glare-y, --glare-opacity) on the referenced element.
 * 
 * - Desktop: smooth 120Hz/240Hz pointer Fresnel reflection.
 * - Mobile / Touch: disables pointer tracking to preserve 60fps scrolling; provides touch tap pulse.
 */
export function useLiquidGlare<T extends HTMLElement = HTMLDivElement>({
  enabled = true,
  accent = 'green',
  radius = 260,
}: UseLiquidGlareOptions = {}) {
  const ref = useRef<T | null>(null);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;

      el.style.setProperty('--glare-x', `${x.toFixed(2)}%`);
      el.style.setProperty('--glare-y', `${y.toFixed(2)}%`);
      el.style.setProperty('--glare-opacity', '1');
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--glare-opacity', '0');
  }, []);

  const handleTouchStart = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty('--glare-opacity', '0.6');
  }, []);

  const handleTouchEnd = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setTimeout(() => {
      if (el) el.style.setProperty('--glare-opacity', '0');
    }, 250);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    // Check if device supports fine hover (desktop mouse)
    const isPointerFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    if (isPointerFine) {
      el.addEventListener('mousemove', handleMouseMove, { passive: true });
      el.addEventListener('mouseleave', handleMouseLeave, { passive: true });
    } else {
      el.addEventListener('touchstart', handleTouchStart, { passive: true });
      el.addEventListener('touchend', handleTouchEnd, { passive: true });
      el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    }

    return () => {
      el.removeEventListener('mousemove', handleMouseMove);
      el.removeEventListener('mouseleave', handleMouseLeave);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, [enabled, handleMouseMove, handleMouseLeave, handleTouchStart, handleTouchEnd]);

  return ref;
}
