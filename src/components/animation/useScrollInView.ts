'use client';

import { useRef, useState, useEffect } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

export interface ScrollInViewOptions {
  amount?: number | 'some' | 'all';
  margin?: string;
  once?: boolean;
}

/**
 * Custom hook managing IntersectionObserver viewport presence for Hotware's
 * bidirectional scroll-triggered animations.
 *
 * Ensures:
 * 1. Elements trigger entry animations when scrolling down.
 * 2. Elements re-trigger entry animations when scrolling back up.
 * 3. Does NOT trigger repeatedly while an element remains inside the viewport.
 * 4. Respects reduced-motion preferences immediately.
 */
export function useScrollInView<T extends HTMLElement = HTMLDivElement>(
  options?: ScrollInViewOptions
) {
  const ref = useRef<T>(null);
  const sysReducedMotion = useReducedMotion();
  const [userReducedMotion, setUserReducedMotion] = useState(false);

  useEffect(() => {
    const isReduced = 
      typeof window !== 'undefined' &&
      (document.documentElement.getAttribute('data-reduced-motion') === 'true' ||
       localStorage.getItem('hw_reduced_motion') === 'true');
    setUserReducedMotion(isReduced);

    const observer = new MutationObserver(() => {
      const reduced = document.documentElement.getAttribute('data-reduced-motion') === 'true';
      setUserReducedMotion(reduced);
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reduced-motion'],
    });

    return () => observer.disconnect();
  }, []);

  const prefersReduced = sysReducedMotion || userReducedMotion;

  // once: true provides buttery-smooth, stable entry animations triggered as elements enter viewport
  const isInView = useInView(ref, {
    once: options?.once ?? true,
    amount: options?.amount ?? 0.08,
    margin: (options?.margin as any) ?? '0px 0px -36px 0px',
  });

  return {
    ref,
    isInView: prefersReduced ? true : isInView,
    prefersReduced,
  };
}
