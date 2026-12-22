'use client';

import React, { useState, useMemo, useId, useEffect } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { PriceSnapshot } from '@/types/hardware';
import { formatCurrencyINR, formatPriceRangeINR, formatDate } from '@/lib/formatters';
import { SkeletonChart } from '@/components/ui/loading/Skeletons';

interface PriceChartProps {
  data: PriceSnapshot[];
  title?: string;
  msrpINR?: number;
  estimatedMinINR?: number;
  estimatedMaxINR?: number;
  isLoading?: boolean;
}

const NICE_STEPS = [
  100, 200, 250, 500, 1000, 2000, 2500, 5000,
  10000, 20000, 25000, 50000, 100000, 200000, 250000, 500000,
];

function computeNiceAxis(rawMin: number, rawMax: number) {
  const safeRange = rawMax - rawMin;
  const padding = safeRange > 0 ? safeRange * 0.14 : Math.max(500, rawMin * 0.05);
  const targetMin = Math.max(0, rawMin - padding);
  const targetMax = rawMax + padding;
  const rawStep = (targetMax - targetMin) / 4;
  const step = NICE_STEPS.find((s) => s >= rawStep) || Math.ceil(rawStep / 50000) * 50000 || 500;
  const domainMin = Math.max(0, Math.floor(targetMin / step) * step);
  const domainMax = Math.ceil(targetMax / step) * step;
  const ticks: number[] = [];
  for (let v = domainMin; v <= domainMax + step * 0.01; v += step) {
    ticks.push(Math.round(v));
  }
  return { yMin: domainMin, yMax: domainMax, ticks, step };
}

function useIsLightTheme() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const check = () => {
      const root = document.documentElement;
      setIsLight(root.classList.contains('light') || root.getAttribute('data-theme') === 'light');
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    return () => observer.disconnect();
  }, []);

  return isLight;
}

export function PriceChart({
  data,
  title = 'Price Movement Telemetry',
  msrpINR,
  estimatedMinINR,
  estimatedMaxINR,
  isLoading,
}: PriceChartProps) {
  const [timeFilter, setTimeFilter] = useState<'7D' | '30D' | '3M' | '6M' | 'ALL'>('3M');
  const rawId = useId();
  const gradientId = `hw-detail-area-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const isLight = useIsLightTheme();

  const palette = useMemo(
    () =>
      isLight
        ? {
            primary: '#047857',
            fillStart: 'rgba(4, 120, 87, 0.22)',
            fillEnd: 'rgba(4, 120, 87, 0.01)',
            secondary: '#0284c7',
            grid: 'rgba(15, 23, 42, 0.08)',
            axis: 'rgba(15, 23, 42, 0.14)',
            tick: '#475569',
            cursor: 'rgba(15, 23, 42, 0.28)',
            avgLine: 'rgba(71, 85, 105, 0.48)',
            dotRing: '#ffffff',
            spotHalo: 'rgba(4, 120, 87, 0.2)',
          }
        : {
            primary: '#00ff88',
            fillStart: 'rgba(0, 255, 136, 0.24)',
            fillEnd: 'rgba(0, 255, 136, 0.0)',
            secondary: '#38bdf8',
            grid: 'rgba(255, 255, 255, 0.06)',
            axis: 'rgba(255, 255, 255, 0.1)',
            tick: '#94a3b8',
            cursor: 'rgba(148, 163, 184, 0.35)',
            avgLine: 'rgba(148, 163, 184, 0.45)',
            dotRing: '#090b0f',
            spotHalo: 'rgba(0, 255, 136, 0.22)',
          },
    [isLight]
  );

  const filteredData = useMemo(() => {
    if (!data || data.length === 0) return [];
    const countMap: Record<string, number> = {
      '7D': 7,
      '30D': 15,
      '3M': 30,
      '6M': 60,
      'ALL': data.length,
    };
    const take = countMap[timeFilter] || data.length;
    return data.slice(-take);
  }, [data, timeFilter]);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 w-48 rounded-full liquid-glass border border-border-glass animate-pulse" />
        <SkeletonChart height={260} />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center text-xs font-mono text-ink-muted rounded-2xl liquid-glass border border-border-glass">
        No Price Observation Records Available For This Variant.
      </div>
    );
  }

  const prices = filteredData.map((d) => d.priceINR);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = Math.round(prices.reduce((acc, v) => acc + v, 0) / prices.length);
  const currentPrice = filteredData[filteredData.length - 1]?.priceINR || 0;
  const initialPrice = filteredData[0]?.priceINR || currentPrice;
  const displayRangeMin = estimatedMinINR && estimatedMinINR > 0 ? estimatedMinINR : minPrice;
  const displayRangeMax = estimatedMaxINR && estimatedMaxINR > 0 ? estimatedMaxINR : maxPrice;
  const change = currentPrice - initialPrice;
  const changePct = initialPrice > 0 ? ((change / initialPrice) * 100).toFixed(1) : '0.0';
  const { yMin, yMax, ticks, step } = computeNiceAxis(minPrice, maxPrice);
  const showAllDots = filteredData.length <= 16;

  const formatXAxisTick = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr;
    }
  };

  const formatYAxisTick = (val: number) => {
    if (val >= 100000) {
      const lakhs = val / 100000;
      const decimals = Number.isInteger(lakhs) ? 0 : lakhs < 10 ? 2 : 1;
      return `₹${lakhs.toFixed(decimals).replace(/\.?0+$/, '')}L`;
    }
    if (val >= 1000) {
      if (step < 1000 || val % 1000 !== 0) {
        return `₹${(val / 1000).toFixed(1).replace(/\.0$/, '')}k`;
      }
      return `₹${Math.round(val / 1000)}k`;
    }
    return `₹${val}`;
  };

  const renderDot = (dotProps: any) => {
    const { cx, cy, index } = dotProps;
    if (typeof cx !== 'number' || typeof cy !== 'number') return <g key={`d-empty-${index}`} />;
    if (index === filteredData.length - 1) {
      return (
        <g key={`d-last-${index}`}>
          <circle cx={cx} cy={cy} r={8} fill={palette.spotHalo} />
          <circle cx={cx} cy={cy} r={4} fill={palette.primary} stroke={palette.dotRing} strokeWidth={2} />
        </g>
      );
    }
    if (showAllDots) {
      return (
        <circle
          key={`d-dot-${index}`}
          cx={cx}
          cy={cy}
          r={2.5}
          fill={palette.dotRing}
          stroke={palette.primary}
          strokeWidth={1.75}
        />
      );
    }
    return <g key={`d-skip-${index}`} />;
  };

  return (
    <div className="p-4 sm:p-6 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-sm space-y-4">
      {/* Chart Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div className="space-y-1">
          <div className="text-[10px] font-mono text-signal-green uppercase tracking-wider">
            {title} • Estimated Market Price
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xl sm:text-2xl font-mono font-extrabold text-ink-primary tabular-nums tracking-tight">
              {formatPriceRangeINR(displayRangeMin, displayRangeMax)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-mono font-bold border tabular-nums ${
                change <= 0
                  ? 'bg-[#00ff88]/10 border-[#00ff88]/30 text-signal-green'
                  : 'bg-red-500/15 border-red-500/35 text-red-400'
              }`}
            >
              {change <= 0 ? '▼' : '▲'} {changePct}%
            </span>
            {msrpINR && (
              <span className="text-[11px] font-mono text-ink-muted tabular-nums">
                Ref MSRP: {formatCurrencyINR(msrpINR)}
              </span>
            )}
          </div>
        </div>

        {/* Time Filters */}
        <div className="flex flex-wrap items-center gap-1 text-xs font-mono liquid-glass-pill p-1 border border-border-glass w-fit">
          {(['7D', '30D', '3M', '6M', 'ALL'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeFilter(tf)}
              className={`px-3 py-1.5 min-h-[32px] flex items-center justify-center rounded-full transition-all cursor-pointer border ${
                timeFilter === tf
                  ? 'bg-[#00ff88]/15 text-signal-green border-[#00ff88]/40 font-bold'
                  : 'border-transparent text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-[260px] sm:h-[290px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{ top: 14, right: 6, left: 4, bottom: 6 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.fillStart} stopOpacity={1} />
                <stop offset="100%" stopColor={palette.fillEnd} stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke={palette.grid} strokeDasharray="3 4" vertical={false} />

            <XAxis
              dataKey="date"
              stroke={palette.tick}
              fontSize={11}
              fontFamily="var(--font-mono), monospace"
              tickFormatter={formatXAxisTick}
              tickLine={false}
              axisLine={{ stroke: palette.axis }}
              dy={8}
              minTickGap={42}
              interval="preserveStartEnd"
            />

            <YAxis
              orientation="right"
              stroke={palette.tick}
              fontSize={11}
              fontFamily="var(--font-mono), monospace"
              domain={[yMin, yMax]}
              ticks={ticks}
              tickFormatter={formatYAxisTick}
              tickLine={false}
              axisLine={false}
              width={58}
              dx={4}
            />

            <ReferenceLine
              y={avgPrice}
              stroke={palette.avgLine}
              strokeDasharray="4 4"
              strokeWidth={1}
              label={{
                value: `Avg ${formatYAxisTick(avgPrice)}`,
                position: 'insideTopLeft',
                fill: palette.tick,
                fontSize: 10,
                fontFamily: 'var(--font-mono), monospace',
              }}
            />

            <Tooltip
              cursor={{ stroke: palette.cursor, strokeWidth: 1, strokeDasharray: '4 4' }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const item = payload[0].payload as PriceSnapshot;
                return (
                  <div className="p-3 liquid-glass-elevated border border-border-glass-bright rounded-xl text-xs font-mono shadow-glass-lg backdrop-blur-xl space-y-1">
                    <div className="text-ink-muted text-[10px]">{formatDate(item.date)}</div>
                    <div className="font-bold text-sm tabular-nums" style={{ color: palette.primary }}>
                      {formatCurrencyINR(item.priceINR)}
                    </div>
                    <div className="text-[10px] text-ink-secondary">Observed At: {item.retailerName}</div>
                  </div>
                );
              }}
            />

            <Area
              type="linear"
              dataKey="priceINR"
              stroke={palette.primary}
              strokeWidth={2.2}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill={`url(#${gradientId})`}
              fillOpacity={1}
              dot={renderDot}
              activeDot={{ r: 5, fill: palette.primary, stroke: palette.dotRing, strokeWidth: 2 }}
              isAnimationActive
              animationDuration={650}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-3 border-t border-border-subtle text-xs font-mono">
        <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
          <span className="text-[10px] text-ink-muted uppercase tracking-wider block">Period Low</span>
          <span className="text-signal-green font-bold text-sm tabular-nums block">
            {formatCurrencyINR(minPrice)}
          </span>
        </div>
        <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
          <span className="text-[10px] text-ink-muted uppercase tracking-wider block">Period High</span>
          <span className="text-ink-primary font-bold text-sm tabular-nums block">
            {formatCurrencyINR(maxPrice)}
          </span>
        </div>
        <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
          <span className="text-[10px] text-ink-muted uppercase tracking-wider block">Period Average</span>
          <span className="font-bold text-sm tabular-nums block" style={{ color: palette.secondary }}>
            {formatCurrencyINR(avgPrice)}
          </span>
        </div>
        <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
          <span className="text-[10px] text-ink-muted uppercase tracking-wider block">Volatility Spread</span>
          <span className="text-ink-primary font-bold text-sm tabular-nums block">
            {formatCurrencyINR(maxPrice - minPrice)}
          </span>
        </div>
      </div>
    </div>
  );
}
