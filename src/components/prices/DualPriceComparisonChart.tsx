'use client';

import React, { useMemo, useId, useState, useEffect } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { formatCurrencyINR, formatDate } from '@/lib/formatters';
import { ProductComplete } from '@/types/hardware';

interface DualPriceComparisonChartProps {
  chartData: Record<string, any>[];
  primaryProduct: ProductComplete;
  compareProduct?: ProductComplete | null;
  height?: number;
  className?: string;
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

export function DualPriceComparisonChart({
  chartData,
  primaryProduct,
  compareProduct,
  height,
  className = '',
}: DualPriceComparisonChartProps) {
  const rawId = useId();
  const gradientId = `hw-price-area-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const compareGradientId = `hw-compare-area-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const isLight = useIsLightTheme();

  const palette = useMemo(
    () =>
      isLight
        ? {
            primary: '#047857',
            primaryFillStart: 'rgba(4, 120, 87, 0.22)',
            primaryFillEnd: 'rgba(4, 120, 87, 0.01)',
            secondary: '#0284c7',
            secondaryFillStart: 'rgba(2, 132, 199, 0.14)',
            secondaryFillEnd: 'rgba(2, 132, 199, 0.0)',
            grid: 'rgba(15, 23, 42, 0.08)',
            axis: 'rgba(15, 23, 42, 0.14)',
            tick: '#475569',
            cursor: 'rgba(15, 23, 42, 0.28)',
            avgLine: 'rgba(71, 85, 105, 0.48)',
            avgText: '#475569',
            dotRing: '#ffffff',
            spotHalo: 'rgba(4, 120, 87, 0.2)',
          }
        : {
            primary: '#00ff88',
            primaryFillStart: 'rgba(0, 255, 136, 0.24)',
            primaryFillEnd: 'rgba(0, 255, 136, 0.0)',
            secondary: '#38bdf8',
            secondaryFillStart: 'rgba(56, 189, 248, 0.14)',
            secondaryFillEnd: 'rgba(56, 189, 248, 0.0)',
            grid: 'rgba(255, 255, 255, 0.06)',
            axis: 'rgba(255, 255, 255, 0.1)',
            tick: '#94a3b8',
            cursor: 'rgba(148, 163, 184, 0.35)',
            avgLine: 'rgba(148, 163, 184, 0.45)',
            avgText: '#94a3b8',
            dotRing: '#090b0f',
            spotHalo: 'rgba(0, 255, 136, 0.22)',
          },
    [isLight]
  );

  const metrics = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return {
        yMin: 0,
        yMax: 100000,
        ticks: [0, 25000, 50000, 75000, 100000],
        step: 25000,
        primaryLow: 0,
        primaryLowDate: '',
        primaryHigh: 0,
        primaryHighDate: '',
        primaryAvg: 0,
        primaryStart: 0,
        primarySpread: 0,
        primarySpreadPct: 0,
        lastPrimaryIndex: -1,
        lastCompareIndex: -1,
        primaryCount: 0,
      };
    }

    const allPrices: number[] = [];
    const primaryPoints: { price: number; date: string; index: number }[] = [];
    let lastCompareIndex = -1;

    chartData.forEach((d, idx) => {
      const p1 = d[primaryProduct.name];
      if (typeof p1 === 'number' && p1 > 0) {
        allPrices.push(p1);
        primaryPoints.push({ price: p1, date: String(d.date || ''), index: idx });
      }
      if (compareProduct) {
        const p2 = d[compareProduct.name];
        if (typeof p2 === 'number' && p2 > 0) {
          allPrices.push(p2);
          lastCompareIndex = idx;
        }
      }
    });

    if (allPrices.length === 0) {
      return {
        yMin: 0,
        yMax: 100000,
        ticks: [0, 25000, 50000, 75000, 100000],
        step: 25000,
        primaryLow: 0,
        primaryLowDate: '',
        primaryHigh: 0,
        primaryHighDate: '',
        primaryAvg: 0,
        primaryStart: 0,
        primarySpread: 0,
        primarySpreadPct: 0,
        lastPrimaryIndex: -1,
        lastCompareIndex: -1,
        primaryCount: 0,
      };
    }

    const { yMin, yMax, ticks, step } = computeNiceAxis(Math.min(...allPrices), Math.max(...allPrices));

    let lowPoint = primaryPoints[0] || { price: 0, date: '', index: -1 };
    let highPoint = primaryPoints[0] || { price: 0, date: '', index: -1 };
    let sum = 0;

    primaryPoints.forEach((pt) => {
      sum += pt.price;
      if (pt.price < lowPoint.price) lowPoint = pt;
      if (pt.price > highPoint.price) highPoint = pt;
    });

    const primaryAvg = primaryPoints.length > 0 ? Math.round(sum / primaryPoints.length) : 0;
    const primarySpread = Math.max(0, highPoint.price - lowPoint.price);
    const primarySpreadPct = lowPoint.price > 0 ? (primarySpread / lowPoint.price) * 100 : 0;

    return {
      yMin,
      yMax,
      ticks,
      step,
      primaryLow: lowPoint.price,
      primaryLowDate: lowPoint.date,
      primaryHigh: highPoint.price,
      primaryHighDate: highPoint.date,
      primaryAvg,
      primaryStart: primaryPoints[0]?.price || 0,
      primarySpread,
      primarySpreadPct,
      lastPrimaryIndex: primaryPoints[primaryPoints.length - 1]?.index ?? -1,
      lastCompareIndex,
      primaryCount: primaryPoints.length,
    };
  }, [chartData, primaryProduct, compareProduct]);

  const formatXAxisTick = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr;
    }
  };

  const formatShortDate = (dateStr: string) => {
    if (!dateStr) return '—';
    return formatXAxisTick(dateStr);
  };

  const formatYAxisTick = (val: number) => {
    if (val >= 100000) {
      const lakhs = val / 100000;
      const decimals = Number.isInteger(lakhs) ? 0 : lakhs < 10 ? 2 : 1;
      return `₹${lakhs.toFixed(decimals).replace(/\.?0+$/, '')}L`;
    }
    if (val >= 1000) {
      if (metrics.step < 1000 || val % 1000 !== 0) {
        return `₹${(val / 1000).toFixed(1).replace(/\.0$/, '')}k`;
      }
      return `₹${Math.round(val / 1000)}k`;
    }
    return `₹${val}`;
  };

  const showAllDots = chartData.length <= 16;

  const renderPrimaryDot = (dotProps: any) => {
    const { cx, cy, index, value } = dotProps;
    if (typeof cx !== 'number' || typeof cy !== 'number' || typeof value !== 'number' || value <= 0) {
      return <g key={`p-empty-${index}`} />;
    }
    const isLast = index === metrics.lastPrimaryIndex;
    if (isLast) {
      return (
        <g key={`p-last-${index}`}>
          <circle cx={cx} cy={cy} r={8} fill={palette.spotHalo} />
          <circle cx={cx} cy={cy} r={4} fill={palette.primary} stroke={palette.dotRing} strokeWidth={2} />
        </g>
      );
    }
    if (showAllDots) {
      return (
        <circle
          key={`p-dot-${index}`}
          cx={cx}
          cy={cy}
          r={2.5}
          fill={palette.dotRing}
          stroke={palette.primary}
          strokeWidth={1.75}
        />
      );
    }
    return <g key={`p-skip-${index}`} />;
  };

  const renderCompareDot = (dotProps: any) => {
    const { cx, cy, index, value } = dotProps;
    if (typeof cx !== 'number' || typeof cy !== 'number' || typeof value !== 'number' || value <= 0) {
      return <g key={`c-empty-${index}`} />;
    }
    if (index === metrics.lastCompareIndex) {
      return (
        <circle
          key={`c-last-${index}`}
          cx={cx}
          cy={cy}
          r={3.5}
          fill={palette.secondary}
          stroke={palette.dotRing}
          strokeWidth={2}
        />
      );
    }
    return <g key={`c-skip-${index}`} />;
  };

  return (
    <div className={`w-full space-y-4 ${className}`}>
      {/* Clean Legend Row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 text-ink-secondary">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: palette.primary }} />
            <span className="truncate max-w-[220px] sm:max-w-[300px] text-ink-primary font-semibold">
              {primaryProduct.name}
            </span>
          </span>

          {compareProduct ? (
            <span className="inline-flex items-center gap-2 text-ink-secondary">
              <span className="w-3 h-0 border-t-2 border-dashed shrink-0" style={{ borderColor: palette.secondary }} />
              <span className="truncate max-w-[220px] sm:max-w-[300px]">{compareProduct.name}</span>
            </span>
          ) : (
            metrics.primaryAvg > 0 && (
              <span className="inline-flex items-center gap-2 text-ink-muted">
                <span className="w-3.5 h-0 border-t border-dashed shrink-0" style={{ borderColor: palette.avgLine }} />
                <span className="tabular-nums">Period Avg: {formatCurrencyINR(metrics.primaryAvg)}</span>
              </span>
            )
          )}
        </div>

        <span className="text-[10px] text-ink-muted uppercase tracking-wider hidden sm:inline">
          INR (₹) • Daily Spot Trace
        </span>
      </div>

      {/* Main Chart Canvas */}
      <div
        className={`w-full relative ${!height ? 'h-[260px] sm:h-[320px] md:h-[350px]' : ''}`}
        style={height ? { height } : undefined}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 14, right: 6, left: 4, bottom: 6 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.primaryFillStart} stopOpacity={1} />
                <stop offset="100%" stopColor={palette.primaryFillEnd} stopOpacity={0} />
              </linearGradient>
              <linearGradient id={compareGradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.secondaryFillStart} stopOpacity={1} />
                <stop offset="100%" stopColor={palette.secondaryFillEnd} stopOpacity={0} />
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
              domain={[metrics.yMin, metrics.yMax]}
              ticks={metrics.ticks}
              stroke={palette.tick}
              fontSize={11}
              fontFamily="var(--font-mono), monospace"
              tickFormatter={formatYAxisTick}
              tickLine={false}
              axisLine={false}
              width={58}
              dx={4}
            />

            {!compareProduct && metrics.primaryAvg > 0 && (
              <ReferenceLine
                y={metrics.primaryAvg}
                stroke={palette.avgLine}
                strokeDasharray="4 4"
                strokeWidth={1}
                label={{
                  value: `Avg ${formatYAxisTick(metrics.primaryAvg)}`,
                  position: 'insideTopLeft',
                  fill: palette.avgText,
                  fontSize: 10,
                  fontFamily: 'var(--font-mono), monospace',
                }}
              />
            )}

            <Tooltip
              cursor={{ stroke: palette.cursor, strokeWidth: 1, strokeDasharray: '4 4' }}
              content={({ active, payload }) => {
                if (!active || !payload || !payload.length) return null;
                const dataPoint = payload[0].payload;
                const primaryVal = dataPoint[primaryProduct.name];
                const compareVal = compareProduct ? dataPoint[compareProduct.name] : null;
                const hasPrimary = typeof primaryVal === 'number' && primaryVal > 0;
                const hasCompare = typeof compareVal === 'number' && compareVal > 0;
                const deltaFromStart = hasPrimary && metrics.primaryStart > 0 ? primaryVal - metrics.primaryStart : null;
                const deltaPct =
                  deltaFromStart !== null && metrics.primaryStart > 0
                    ? (deltaFromStart / metrics.primaryStart) * 100
                    : null;

                return (
                  <div className="p-3 sm:p-3.5 rounded-xl liquid-glass-elevated border border-border-glass-bright text-xs font-mono shadow-glass-lg min-w-[215px] max-w-[290px] space-y-2 pointer-events-none z-50 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-4 pb-1.5 border-b border-border-subtle text-[10px]">
                      <span className="text-ink-primary font-semibold">{formatDate(dataPoint.date)}</span>
                      <span className="text-signal-green uppercase tracking-wider">Verified Spot</span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-ink-secondary text-[11px] truncate max-w-[155px]">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: palette.primary }}
                          />
                          <span className="truncate">{primaryProduct.name}</span>
                        </span>
                        <span
                          className="font-bold text-xs shrink-0 tabular-nums"
                          style={{ color: palette.primary }}
                        >
                          {hasPrimary ? formatCurrencyINR(primaryVal) : 'No Data'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3 pl-3.5 text-[10px] text-ink-muted">
                        <span className="truncate">
                          {dataPoint.primaryRetailer ? `Feed: ${dataPoint.primaryRetailer}` : 'Spot Observation'}
                        </span>
                        {deltaFromStart !== null && deltaPct !== null && (
                          <span
                            className={`shrink-0 tabular-nums font-semibold ${
                              deltaFromStart <= 0 ? 'text-signal-green' : 'text-red-400'
                            }`}
                          >
                            {deltaFromStart <= 0 ? '' : '+'}
                            {deltaPct.toFixed(1)}%
                          </span>
                        )}
                      </div>
                    </div>

                    {compareProduct && (
                      <div className="space-y-1 pt-1.5 border-t border-border-subtle/60">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-1.5 text-ink-secondary text-[11px] truncate max-w-[155px]">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ backgroundColor: palette.secondary }}
                            />
                            <span className="truncate">{compareProduct.name}</span>
                          </span>
                          <span
                            className="font-bold text-xs shrink-0 tabular-nums"
                            style={{ color: palette.secondary }}
                          >
                            {hasCompare ? formatCurrencyINR(compareVal) : 'No Data'}
                          </span>
                        </div>
                        {dataPoint.compareRetailer && (
                          <div className="text-[10px] text-ink-muted pl-3.5 truncate">
                            Feed: {dataPoint.compareRetailer}
                          </div>
                        )}
                      </div>
                    )}

                    {hasPrimary && hasCompare && (
                      <div className="pt-2 border-t border-border-subtle flex items-center justify-between text-[10px] font-mono">
                        <span className="text-ink-muted uppercase">Differential:</span>
                        <span
                          className="font-bold tabular-nums"
                          style={{ color: primaryVal >= compareVal ? palette.secondary : palette.primary }}
                        >
                          {primaryVal >= compareVal ? '+' : ''}
                          {formatCurrencyINR(primaryVal - compareVal)} (
                          {(((primaryVal - compareVal) / compareVal) * 100).toFixed(1)}%)
                        </span>
                      </div>
                    )}
                  </div>
                );
              }}
            />

            <Area
              type="linear"
              dataKey={primaryProduct.name}
              stroke={palette.primary}
              strokeWidth={2.2}
              strokeLinejoin="round"
              strokeLinecap="round"
              fill={`url(#${gradientId})`}
              fillOpacity={1}
              connectNulls
              dot={renderPrimaryDot}
              activeDot={{
                r: 5,
                fill: palette.primary,
                stroke: palette.dotRing,
                strokeWidth: 2,
              }}
              isAnimationActive
              animationDuration={600}
              animationEasing="ease-out"
            />

            {compareProduct && (
              <Line
                type="linear"
                dataKey={compareProduct.name}
                stroke={palette.secondary}
                strokeWidth={2}
                strokeDasharray="5 4"
                strokeLinejoin="round"
                strokeLinecap="round"
                connectNulls
                dot={renderCompareDot}
                activeDot={{
                  r: 4.5,
                  fill: palette.secondary,
                  stroke: palette.dotRing,
                  strokeWidth: 2,
                }}
                isAnimationActive
                animationDuration={700}
                animationEasing="ease-out"
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Period Summary Telemetry Strip */}
      {metrics.primaryCount > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3 border-t border-border-subtle">
          <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-wider block">
              Period Low
            </span>
            <span className="text-sm sm:text-base font-mono font-bold text-signal-green tabular-nums block">
              {formatCurrencyINR(metrics.primaryLow)}
            </span>
            <span className="text-[10px] font-mono text-ink-muted block">
              {formatShortDate(metrics.primaryLowDate)}
            </span>
          </div>

          <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-wider block">
              Period High
            </span>
            <span className="text-sm sm:text-base font-mono font-bold text-ink-primary tabular-nums block">
              {formatCurrencyINR(metrics.primaryHigh)}
            </span>
            <span className="text-[10px] font-mono text-ink-muted block">
              {formatShortDate(metrics.primaryHighDate)}
            </span>
          </div>

          <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-wider block">
              Period Average
            </span>
            <span
              className="text-sm sm:text-base font-mono font-bold tabular-nums block"
              style={{ color: palette.secondary }}
            >
              {formatCurrencyINR(metrics.primaryAvg)}
            </span>
            <span className="text-[10px] font-mono text-ink-muted block">
              Across {metrics.primaryCount} {metrics.primaryCount === 1 ? 'Point' : 'Points'}
            </span>
          </div>

          <div className="p-3 rounded-xl liquid-glass border border-border-glass space-y-0.5">
            <span className="text-[10px] font-mono text-ink-muted uppercase tracking-wider block">
              Volatility Spread
            </span>
            <span className="text-sm sm:text-base font-mono font-bold text-ink-primary tabular-nums block">
              {formatCurrencyINR(metrics.primarySpread)}
            </span>
            <span className="text-[10px] font-mono text-ink-muted block tabular-nums">
              {metrics.primarySpreadPct.toFixed(1)}% Range Swing
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default DualPriceComparisonChart;
