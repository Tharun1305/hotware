'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

type IntroStage = 'initial' | 'center' | 'sweep' | 'travel' | 'handover';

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
    const introGroup = introGroupRef.current;

    if (navLogo) {
      const rect = navLogo.getBoundingClientRect();
      const targetCenterX = rect.left + rect.width / 2;
      const targetCenterY = rect.top + rect.height / 2;
      const screenCenterX = window.innerWidth / 2;
      const screenCenterY = window.innerHeight / 2;
      const measuredIntroHeight = introGroup
        ? introGroup.getBoundingClientRect().height
        : (window.innerWidth >= 640 ? 64 : 56);
      const scale = rect.height / (measuredIntroHeight || 64);

      return {
        x: targetCenterX - screenCenterX,
        y: targetCenterY - screenCenterY,
        scale: scale || 0.5,
      };
    }

    return {
      x: -(window.innerWidth / 2) + 120,
      y: -(window.innerHeight / 2) + 32,
      scale: 0.5,
    };
  }, []);

  const completeHandover = useCallback(() => {
    if (handoverStartedRef.current) return;
    handoverStartedRef.current = true;

    // 1. Reveal real navbar logo underneath smoothly
    try {
      sessionStorage.setItem('hw_intro_played', 'true');
    } catch { }
    window.dispatchEvent(new CustomEvent('hotware:intro-complete', { detail: { skipped: false } }));

    // 2. Wait two paint frames so navbar logo is guaranteed visible before cross-dissolving overlay
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        updateStage('handover');
        const unmountId = window.setTimeout(() => {
          setIsVisible(false);
        }, 160);
        timersRef.current.push(unmountId);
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

    // Wait for initial hydration/paint frames to settle before scheduling animation timers
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const tCenter = window.setTimeout(() => updateStage('center'), 16);
        const tSweep = window.setTimeout(() => updateStage('sweep'), 160);
        const tTravel = window.setTimeout(() => {
          setTargetVector(calculateTarget());
          updateStage('travel');
        }, 380);

        // Safety failsafe if tab is backgrounded / animation complete event is delayed
        const tFailsafe = window.setTimeout(() => {
          completeHandover();
        }, 1200);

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
    const alreadyPlayed = sessionStorage.getItem('hw_intro_played') === 'true';

    if (prefersReducedMotion || userReducedMotion || testBypass || alreadyPlayed) {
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
        updateStage('handover');
        window.dispatchEvent(new CustomEvent('hotware:intro-complete', { detail: { skipped: true } }));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [clearAllTimers, isVisible, updateStage]);

  if (!isVisible) return null;

  const isTraveling = stage === 'travel' || stage === 'handover';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center select-none overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Solid Backdrop Scrim: dissolves cleanly during travel */}
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: isTraveling ? 0 : 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-page pointer-events-none"
        style={{ willChange: 'opacity' }}
      />

      {/* Specular Horizon Sweep Axis */}
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{
          scaleX: stage === 'sweep' ? 1 : 0,
          opacity: stage === 'sweep' ? 0.6 : 0,
        }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="absolute h-[1.5px] w-full bg-gradient-to-r from-transparent via-[#00ff88] to-transparent pointer-events-none z-10"
        style={{ willChange: 'transform, opacity' }}
      />

      {/* Outer Traveling Wrapper: ONLY animates transform (x, y, scale) and hands over cleanly in onAnimationComplete */}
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
          duration: isTraveling ? 0.38 : 0.16,
          ease: [0.32, 0.72, 0, 1],
        }}
        onAnimationComplete={() => {
          if (stageRef.current === 'travel') {
            completeHandover();
          }
        }}
        className="relative z-20 origin-center pointer-events-none"
        style={{ willChange: 'transform' }}
      >
        {/* Inner Cross-Dissolve Layer: separates opacity fade from outer transform so WAAPI never restarts */}
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: stage === 'handover' ? 0 : 1 }}
          transition={{ duration: 0.1, ease: 'easeOut' }}
          className="flex items-center gap-[17.5px] sm:gap-5 pointer-events-none"
          style={{ willChange: 'opacity' }}
        >
          {/* Emblem Circle (proportion-matched 2x to navbar logo; softens border & shadow during flight to match resting navbar pill) */}
          <motion.div
            initial={{ scale: 0.72, opacity: 0, rotate: -18 }}
            animate={{
              scale: stage !== 'initial' ? 1 : 0.72,
              opacity: stage !== 'initial' ? 1 : 0,
              rotate: 0,
            }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full border flex items-center justify-center relative overflow-hidden shrink-0 transition-[border-color,background-color] duration-300 ${
              isTraveling
                ? 'bg-white/[0.06] border-white/15'
                : 'bg-[#11151b] border-white/25'
            }`}
            style={{ willChange: 'transform, opacity' }}
          >
            <motion.div
              initial={{ x: '-140%' }}
              animate={{
                x: stage === 'sweep' ? '220%' : '-140%',
              }}
              transition={{ duration: 0.38, ease: 'easeInOut' }}
              className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/35 to-transparent skew-x-[-20deg] pointer-events-none"
              style={{ willChange: 'transform' }}
            />
            <Zap className="w-7 h-7 sm:w-8 sm:h-8 text-[#00ff88]" />
          </motion.div>

          {/* Wordmark (exact proportional match to navbar text, pure GPU transform + opacity) */}
          <motion.div
            initial={{ opacity: 0, x: 14 }}
            animate={{
              opacity: stage !== 'initial' ? 1 : 0,
              x: stage !== 'initial' ? 0 : 14,
            }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1], delay: 0.03 }}
            className="relative flex items-center select-none"
            style={{ willChange: 'transform, opacity' }}
          >
            <div className="font-display font-bold tracking-tight text-[28px] sm:text-4xl leading-8 sm:leading-10 text-ink-primary">
              HOT<span className="text-[#00ff88] font-mono">WARE</span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
