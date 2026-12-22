'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

type IntroStage = 'initial' | 'center' | 'sweep' | 'travel' | 'done';

export function HotwareOpeningAnimation() {
  const [isVisible, setIsVisible] = useState(true);
  const [stage, setStage] = useState<IntroStage>('initial');
  const [targetVector, setTargetVector] = useState<{ x: number; y: number; scale: number } | null>(null);

  const introGroupRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<IntroStage>('initial');
  const handoverStartedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  const updateStage = useCallback((next: IntroStage) => {
    stageRef.current = next;
    setStage(next);
  }, []);

  const calculateTarget = useCallback(() => {
    const navLogo = document.getElementById('hotware-navbar-logo');

    if (navLogo) {
      const rect = navLogo.getBoundingClientRect();
      // Exact 2x intro geometry -> 0.5x target scale aligns every icon/glyph pixel-for-pixel
      const targetCenterX = Math.round(rect.left + rect.width / 2);
      const targetCenterY = Math.round(rect.top + rect.height / 2);
      const screenCenterX = Math.round(window.innerWidth / 2);
      const screenCenterY = Math.round(window.innerHeight / 2);

      return {
        x: targetCenterX - screenCenterX,
        y: targetCenterY - screenCenterY,
        scale: 0.5,
      };
    }

    return {
      x: Math.round(-(window.innerWidth / 2) + 96),
      y: Math.round(-(window.innerHeight / 2) + 32),
      scale: 0.5,
    };
  }, []);

  const completeHandover = useCallback(() => {
    if (handoverStartedRef.current) return;
    handoverStartedRef.current = true;

    // Reveal the crisp native-resolution navbar logo directly underneath and unmount cleanly
    // in the next paint frame — zero lingering scaled-down bitmap ghost or blur over the logo.
    window.dispatchEvent(new CustomEvent('hotware:intro-complete', { detail: { skipped: false } }));
    updateStage('done');

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setIsVisible(false);
      });
    });
  }, [updateStage]);

  const runChoreography = useCallback(() => {
    clearAllTimers();
    handoverStartedRef.current = false;
    setIsVisible(true);
    updateStage('initial');
    setTargetVector(null);

    let raf1 = 0;
    let raf2 = 0;

    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const tCenter = window.setTimeout(() => updateStage('center'), 20);
        const tSweep = window.setTimeout(() => updateStage('sweep'), 260);
        const tTravel = window.setTimeout(() => {
          setTargetVector(calculateTarget());
          updateStage('travel');
        }, 620);

        // Safety failsafe if tab is backgrounded / animation complete event is delayed
        const tFailsafe = window.setTimeout(() => {
          completeHandover();
        }, 1500);

        timersRef.current.push(tCenter, tSweep, tTravel, tFailsafe);
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      clearAllTimers();
    };
  }, [calculateTarget, clearAllTimers, completeHandover, updateStage]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const userReducedMotion = localStorage.getItem('hw_reduced_motion') === 'true';
    const testBypass = sessionStorage.getItem('hotware_test_bypass') === 'true';

    if (prefersReducedMotion || userReducedMotion || testBypass) {
      setIsVisible(false);
      window.dispatchEvent(new CustomEvent('hotware:intro-complete', { detail: { skipped: true } }));
      return;
    }

    return runChoreography();
  }, [runChoreography]);

  // Support manual replay from footer/navbar
  useEffect(() => {
    const handleReplay = () => {
      runChoreography();
    };

    window.addEventListener('hotware:replay-intro', handleReplay);
    return () => window.removeEventListener('hotware:replay-intro', handleReplay);
  }, [runChoreography]);

  // Allow Esc key to dismiss immediately
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isVisible) {
        clearAllTimers();
        setIsVisible(false);
        updateStage('done');
        window.dispatchEvent(new CustomEvent('hotware:intro-complete', { detail: { skipped: true } }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearAllTimers, isVisible, updateStage]);

  if (!isVisible) return null;

  const isTraveling = stage === 'travel' || stage === 'done';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center select-none overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Solid Backdrop Scrim: clears slightly before logo lands so destination is razor-sharp */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isTraveling ? 0 : 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-page pointer-events-none"
      />

      {/* Specular Horizon Sweep Axis */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{
          scaleX: stage === 'sweep' ? 1 : 0,
          opacity: stage === 'sweep' ? 0.5 : 0,
        }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute h-[1.5px] w-full bg-gradient-to-r from-transparent via-signal-green to-transparent pointer-events-none z-10"
      />

      {/* Traveling Logo Group: EXACT 2x dimensions of #hotware-navbar-logo -> lands cleanly at scale(0.5) */}
      <motion.div
        ref={introGroupRef}
        initial={{ x: 0, y: 0, scale: 1 }}
        animate={
          isTraveling && targetVector
            ? {
                x: targetVector.x,
                y: targetVector.y,
                scale: targetVector.scale,
              }
            : { x: 0, y: 0, scale: 1 }
        }
        transition={{
          duration: isTraveling ? 0.52 : 0.18,
          ease: [0.22, 1, 0.36, 1],
        }}
        onAnimationComplete={() => {
          if (stageRef.current === 'travel') {
            completeHandover();
          }
        }}
        className="relative z-20 origin-center pointer-events-none flex items-center gap-[20px]"
        style={{ backfaceVisibility: 'hidden', WebkitFontSmoothing: 'antialiased' }}
      >
        {/* Emblem Circle: pure non-blur surface (no backdrop-filter) so it never smears during travel */}
        <motion.div
          initial={{ scale: 0.82, opacity: 0, rotate: -12 }}
          animate={{
            scale: stage !== 'initial' ? 1 : 0.82,
            opacity: stage !== 'initial' ? 1 : 0,
            rotate: 0,
          }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          className={`w-16 h-16 rounded-full border flex items-center justify-center relative overflow-hidden shrink-0 transition-[border-color,background-color,box-shadow] duration-200 ${
            isTraveling
              ? 'bg-transparent border-transparent shadow-none'
              : 'bg-[var(--bg-surface)] border-border-glass-bright shadow-glass-sm'
          }`}
        >
          <motion.div
            initial={{ x: '-140%' }}
            animate={{
              x: stage === 'sweep' ? '220%' : '-140%',
            }}
            transition={{ duration: 0.42, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg] pointer-events-none"
          />
          <Zap className="w-8 h-8 text-signal-green" />
        </motion.div>

        {/* Wordmark: EXACT 2x of Header.tsx (16px/24px mobile -> 32px/48px, 18px/28px desktop -> 36px/56px) */}
        <motion.div
          initial={{ opacity: 0, x: 12 }}
          animate={{
            opacity: stage !== 'initial' ? 1 : 0,
            x: stage !== 'initial' ? 0 : 12,
          }}
          transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1], delay: 0.04 }}
          className="relative flex items-center select-none whitespace-nowrap"
        >
          <div className="font-display font-bold tracking-tight text-[32px] leading-[48px] sm:text-[36px] sm:leading-[56px] text-ink-primary">
            HOT<span className="text-signal-green font-mono">WARE</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
