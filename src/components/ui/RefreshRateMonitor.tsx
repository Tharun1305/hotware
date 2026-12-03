'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Activity } from 'lucide-react';

export function RefreshRateMonitor() {
  const [refreshRate, setRefreshRate] = useState<number | null>(null);
  const [isHighRefresh, setIsHighRefresh] = useState(false);
  const frameTimesRef = useRef<number[]>([]);
  const lastTimeRef = useRef<number>(performance.now());
  const rafIdRef = useRef<number | null>(null);

  useEffect(() => {
    // Collect 40 frame interval samples to calculate display refresh rate
    let count = 0;
    const maxSamples = 40;

    const measure = (now: number) => {
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;

      if (delta > 0 && delta < 50) {
        frameTimesRef.current.push(delta);
      }

      count++;
      if (count < maxSamples) {
        rafIdRef.current = requestAnimationFrame(measure);
      } else {
        // Compute average frame delta
        const times = frameTimesRef.current;
        if (times.length > 10) {
          const sum = times.reduce((a, b) => a + b, 0);
          const avg = sum / times.length;
          const calculatedHz = Math.round(1000 / avg);

          // Snap to standard monitor refresh rates
          let snappedHz = calculatedHz;
          if (calculatedHz >= 230 && calculatedHz <= 250) snappedHz = 240;
          else if (calculatedHz >= 160 && calculatedHz <= 175) snappedHz = 165;
          else if (calculatedHz >= 140 && calculatedHz <= 150) snappedHz = 144;
          else if (calculatedHz >= 115 && calculatedHz <= 125) snappedHz = 120;
          else if (calculatedHz >= 85 && calculatedHz <= 95) snappedHz = 90;
          else if (calculatedHz >= 55 && calculatedHz <= 65) snappedHz = 60;

          setRefreshRate(snappedHz);
          setIsHighRefresh(snappedHz >= 120);
        }
      }
    };

    rafIdRef.current = requestAnimationFrame(measure);

    return () => {
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, []);

  if (!refreshRate) {
    return (
      <span className="flex items-center gap-1 text-[#5e5e68]">
        <Activity className="w-3 h-3 text-[#5e5e68]" />
        <span>SYNCING DISPLAY...</span>
      </span>
    );
  }

  return (
    <span 
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-mono transition-colors ${
        isHighRefresh
          ? 'bg-[#00ff88]/10 text-[#00ff88] border-[#00ff88]/30 shadow-[0_0_10px_rgba(0,255,136,0.15)]'
          : 'bg-[#14141e] text-[#9a9aa2] border-[#22222e]'
      }`}
      title={`Display calibrated at ${refreshRate}Hz hardware refresh rate`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${isHighRefresh ? 'bg-[#00ff88] animate-pulse' : 'bg-[#787884]'}`} />
      <span>{refreshRate}Hz DISPLAY {isHighRefresh ? 'HIGH-REFRESH' : 'STANDARD'}</span>
    </span>
  );
}

