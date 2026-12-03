'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useScrollInView, type ScrollInViewOptions } from './useScrollInView';

export interface AnimatedCounterProps {
  value: number;
  duration?: number; // seconds
  prefix?: string;
  suffix?: string;
  decimals?: number;
  separator?: string;
  formatter?: (val: number) => string;
  className?: string;
  options?: ScrollInViewOptions;
}

export function AnimatedCounter({
  value,
  duration = 1.2,
  prefix = '',
  suffix = '',
  decimals = 0,
  separator = ',',
  formatter,
  className = '',
  options,
}: AnimatedCounterProps) {
  const { ref, isInView, prefersReduced } = useScrollInView<HTMLSpanElement>(options);
  const [displayValue, setDisplayValue] = useState(prefersReduced ? value : 0);
  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (prefersReduced) {
      setDisplayValue(value);
      return;
    }

    if (isInView) {
      // Start counting animation
      startTimeRef.current = null;
      const durationMs = duration * 1000;

      const step = (timestamp: number) => {
        if (!startTimeRef.current) startTimeRef.current = timestamp;
        const progress = Math.min((timestamp - startTimeRef.current) / durationMs, 1);
        
        // Easing: Apple-style cubic ease-out (1 - (1 - progress)^3)
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const current = easeProgress * value;

        setDisplayValue(current);

        if (progress < 1) {
          animRef.current = requestAnimationFrame(step);
        } else {
          setDisplayValue(value);
        }
      };

      animRef.current = requestAnimationFrame(step);
    } else {
      // Reset when scrolled out of view, so re-entering triggers re-animation
      if (animRef.current) cancelAnimationFrame(animRef.current);
      setDisplayValue(0);
    }

    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isInView, value, duration, prefersReduced]);

  const formatNumber = (val: number): string => {
    if (formatter) return formatter(val);

    const fixed = val.toFixed(decimals);
    if (!separator) return fixed;

    const parts = fixed.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, separator);
    return parts.join('.');
  };

  return (
    <span ref={ref} className={`font-mono tabular-nums ${className}`}>
      {prefix}
      {formatNumber(displayValue)}
      {suffix}
    </span>
  );
}
