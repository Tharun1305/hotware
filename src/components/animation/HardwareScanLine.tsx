'use client';

import React from 'react';

export interface HardwareScanLineProps {
  direction?: 'vertical' | 'horizontal';
  color?: 'green' | 'cyan' | 'amber';
  duration?: number; // In seconds
  delay?: number;    // In seconds
  opacity?: number;  // 0 to 1
  className?: string;
}

/**
 * HardwareScanLine:
 * Laser scanning line simulating an electron beam or laser profilometer
 * traversing silicon dies, telemetry charts, or technical schematics.
 */
export function HardwareScanLine({
  direction = 'vertical',
  color = 'green',
  duration = 4,
  delay = 0,
  opacity = 0.65,
  className = '',
}: HardwareScanLineProps) {
  const colorMap = {
    green: {
      line: 'from-transparent via-[#00ff88] to-transparent',
      glow: 'rgba(0, 255, 136, 0.4)',
      trail: 'from-[#00ff88]/15 via-[#00ff88]/5 to-transparent',
    },
    cyan: {
      line: 'from-transparent via-[#38bdf8] to-transparent',
      glow: 'rgba(56, 189, 248, 0.4)',
      trail: 'from-[#38bdf8]/15 via-[#38bdf8]/5 to-transparent',
    },
    amber: {
      line: 'from-transparent via-[#f59e0b] to-transparent',
      glow: 'rgba(245, 158, 11, 0.4)',
      trail: 'from-[#f59e0b]/15 via-[#f59e0b]/5 to-transparent',
    },
  }[color];

  if (direction === 'horizontal') {
    return (
      <div
        aria-hidden="true"
        className={`absolute inset-y-0 w-24 pointer-events-none overflow-hidden z-20 animate-scanline-horizontal ${className}`}
        style={{
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          opacity,
        }}
      >
        {/* Trailing Phosphor Fade */}
        <div className={`absolute inset-y-0 right-0 w-full bg-gradient-to-r ${colorMap.trail}`} />
        {/* Leading Sharp Laser Line */}
        <div 
          className={`absolute top-0 bottom-0 right-0 w-[1.5px] bg-gradient-to-b ${colorMap.line}`}
          style={{ boxShadow: `0 0 10px 1px ${colorMap.glow}` }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`absolute inset-x-0 h-28 pointer-events-none overflow-hidden z-20 animate-scanline-vertical ${className}`}
      style={{
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        opacity,
      }}
    >
      {/* Trailing Phosphor Fade */}
      <div className={`absolute inset-x-0 top-0 h-full bg-gradient-to-b ${colorMap.trail}`} />
      {/* Leading Sharp Laser Line */}
      <div 
        className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-gradient-to-r ${colorMap.line}`}
        style={{ boxShadow: `0 0 10px 1px ${colorMap.glow}` }}
      />
    </div>
  );
}
