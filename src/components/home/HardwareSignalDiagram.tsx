'use client';

import React, { useState } from 'react';
import { Cpu, CircuitBoard, Gauge, DollarSign, Sparkles } from 'lucide-react';
import { HardwareScanLine } from '@/components/animation';

const STAGES = [
  {
    id: 'stage-1',
    coordinate: 'STAGE 01',
    title: 'SILICON ARCHITECTURE',
    subtitle: 'Micro-op cache, P/E-core IPC, bus width & lithography',
    icon: Cpu,
    stat: '3nm / 4N TSMC Nodes',
    color: '#38bdf8'
  },
  {
    id: 'stage-2',
    coordinate: 'STAGE 02',
    title: 'THERMAL & TGP LIMITS',
    subtitle: 'Chassis wattage envelope & sustained dissipation',
    icon: Gauge,
    stat: '35W - 140W Range',
    color: '#00ff88'
  },
  {
    id: 'stage-3',
    coordinate: 'STAGE 03',
    title: 'LABORATORY BENCHMARKS',
    subtitle: 'Multi-pass Geekbench 6, Blender Cycles, 1% low FPS',
    icon: CircuitBoard,
    stat: 'Deterministic Data',
    color: '#f59e0b'
  },
  {
    id: 'stage-4',
    coordinate: 'STAGE 04',
    title: 'PRICE TELEMETRY',
    subtitle: '180-day historical retailer trends across Indian vendors',
    icon: DollarSign,
    stat: 'Daily INR Snapshots',
    color: '#a78bfa'
  },
  {
    id: 'stage-5',
    coordinate: 'STAGE 05',
    title: 'AI WORKLOAD SOLVER',
    subtitle: 'Deterministic match for ROS 2, PyTorch, Rendering, Gaming',
    icon: Sparkles,
    stat: 'Grounded Output',
    color: '#00ff88'
  }
];

export function HardwareSignalDiagram() {
  const [activeStage, setActiveStage] = useState(1);

  return (
    <div className="w-full rounded-2xl liquid-glass-elevated border border-border-glass-bright p-5 sm:p-6 relative overflow-hidden shadow-glass-sm">
      {/* Top Specular Rim */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />

      {/* Background Graticule Lines */}
      <div className="absolute inset-0 bg-grid-pattern opacity-30 pointer-events-none" />

      {/* Animated Hardware Optical Scan Line */}
      <HardwareScanLine direction="vertical" color="green" duration={6} opacity={0.35} />
      
      {/* Top Diagram Metadata Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-3 border-b border-border-subtle relative z-10">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5" aria-hidden="true">
            <span className="w-2.5 h-2.5 rounded-full bg-[#00ff88] animate-pulse" />
            <span className="w-2.5 h-2.5 rounded-full bg-[#38bdf8]" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          </div>
          <span className="text-xs font-mono text-ink-primary font-medium tracking-wider uppercase">
            TELEMETRY PIPELINE • HARDWARE DECISION ENGINE
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-ink-muted">
          <span>CLOCK: 100MHz BUS</span>
          <span aria-hidden="true" className="hidden sm:inline">•</span>
          <span className="text-[#00ff88]">STATUS: ZERO HALLUCINATIONS</span>
        </div>
      </div>

      {/* Interactive Process Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 relative z-10" role="tablist" aria-label="Hardware telemetry pipeline stages">
        {STAGES.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = activeStage === idx;
          return (
            <div
              key={stage.id}
              role="tab"
              aria-selected={isActive}
              tabIndex={0}
              onClick={() => setActiveStage(idx)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setActiveStage(idx); }}
              onMouseEnter={() => setActiveStage(idx)}
              className={`p-5 rounded-2xl cursor-pointer transition-all relative flex flex-col justify-between ${
                isActive
                  ? 'bg-[#00ff88]/10 border border-[#00ff88]/50 shadow-glass-glow-green'
                  : 'liquid-glass-card hover:border-border-active'
              }`}
            >
              {/* Active Pip Marker */}
              {isActive && (
                <div className="absolute -top-2.5 left-4 px-2.5 py-0.5 bg-[#00ff88] text-black text-xs font-mono font-bold uppercase rounded-full shadow-sm">
                  ACTIVE TRACE
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-3 text-xs font-mono">
                  <span className={isActive ? 'text-[#00ff88] font-bold' : 'text-ink-muted'}>
                    {stage.coordinate}
                  </span>
                  <div className={`p-1.5 rounded-full liquid-glass-pill ${isActive ? 'text-[#00ff88]' : 'text-ink-muted'}`}>
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>

                <div className={`text-xs font-mono font-bold tracking-tight mb-1 ${isActive ? 'text-[#00ff88]' : 'text-ink-primary'}`}>
                  {stage.title}
                </div>

                <p className="text-xs text-ink-secondary font-sans leading-relaxed">
                  {stage.subtitle}
                </p>
              </div>

              <div className="mt-4 pt-2.5 border-t border-border-subtle text-xs font-mono">
                <span className={isActive ? 'text-[#00ff88] font-bold' : 'text-ink-muted'}>
                  {stage.stat}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Pipeline Status Terminal */}
      <div className="mt-6 pt-4 border-t border-border-subtle flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-mono relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-ink-muted">CURRENT AUDIT:</span>
          <span className="text-ink-primary font-bold">
            {STAGES[activeStage].title} — {STAGES[activeStage].subtitle}
          </span>
        </div>
        <div className="text-xs text-[#00ff88]">
          [LIVE CALIBRATION ACTIVE]
        </div>
      </div>
    </div>
  );
}
