'use client';

import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from 'recharts';
import { formatCurrencyINR, formatDate } from '@/lib/formatters';
import { ProductComplete } from '@/types/hardware';
import { HardwareScanLine } from '@/components/animation';

interface DualPriceComparisonChartProps {
  chartData: any[];
  primaryProduct: ProductComplete;
  compareProduct?: ProductComplete | null;
  height?: number;
  className?: string;
}

export function DualPriceComparisonChart({
  chartData,
  primaryProduct,
  compareProduct,
  height,
  className = '',
}: DualPriceComparisonChartProps) {
  // Calculate dynamic Y-axis domain so real price movements and drops are clearly visible
  const { yMin, yMax } = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return { yMin: 0, yMax: 100000 };
    }

    const prices: number[] = [];
    chartData.forEach(d => {
      const p1 = d[primaryProduct.name];
      if (typeof p1 === 'number' && p1 > 0) prices.push(p1);
      if (compareProduct) {
        const p2 = d[compareProduct.name];
        if (typeof p2 === 'number' && p2 > 0) prices.push(p2);
      }
    });

    if (prices.length === 0) return { yMin: 0, yMax: 100000 };

    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const range = max - min;

    // Use sensible padding (minimum ₹500 or 12% of range)
    const padding = Math.max(500, Math.round(range * 0.15) || Math.round(min * 0.05));
    const calculatedMin = Math.max(0, Math.floor((min - padding) / 500) * 500);
    const calculatedMax = Math.ceil((max + padding) / 500) * 500;

    return {
      yMin: calculatedMin,
      yMax: calculatedMax
    };
  }, [chartData, primaryProduct, compareProduct]);

  // Format date tick on X axis: e.g. "14 Nov"
  const formatXAxisTick = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
    } catch {
      return dateStr;
    }
  };

  // Format currency tick on Y axis: e.g. "₹38k" or "₹1.4L"
  const formatYAxisTick = (val: number) => {
    if (val >= 100000) {
      const lakhs = val / 100000;
      return `₹${lakhs % 1 === 0 ? lakhs.toFixed(0) : lakhs.toFixed(1)}L`;
    }
    return `₹${Math.round(val / 1000)}k`;
  };

  return (
    <div 
      className={`w-full relative overflow-hidden ${!height ? 'h-[280px] sm:h-[340px] md:h-[380px]' : ''} ${className}`}
      style={height ? { height } : undefined}
    >
      {/* Laser Scanning Line across Financial Chart */}
      <HardwareScanLine direction="horizontal" color="green" duration={8} opacity={0.25} />

      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 12, right: 12, left: -4, bottom: 4 }}>
          {/* Subtle horizontal grid lines for clean financial charting */}
          <CartesianGrid
            stroke="rgba(255, 255, 255, 0.05)"
            strokeDasharray="3 3"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            stroke="#6e6e73"
            fontSize={11}
            fontFamily="monospace"
            tickFormatter={formatXAxisTick}
            tickLine={false}
            axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
            dy={6}
            minTickGap={36}
            interval="preserveStartEnd"
          />

          <YAxis
            domain={[yMin, yMax]}
            stroke="#6e6e73"
            fontSize={11}
            fontFamily="monospace"
            tickFormatter={formatYAxisTick}
            tickLine={false}
            axisLine={{ stroke: 'rgba(255,255,255,0.08)' }}
            dx={-4}
          />

          <Tooltip
            content={({ active, payload }) => {
              if (active && payload && payload.length) {
                const dataPoint = payload[0].payload;
                const primaryVal = dataPoint[primaryProduct.name];
                const compareVal = compareProduct ? dataPoint[compareProduct.name] : null;
                const hasPrimary = typeof primaryVal === 'number' && primaryVal > 0;
                const hasCompare = typeof compareVal === 'number' && compareVal > 0;

                return (
                  <div className="p-3 sm:p-3.5 rounded-xl liquid-glass-elevated border border-border-glass-bright text-xs font-mono shadow-glass-lg min-w-[200px] max-w-[280px] sm:min-w-[240px] space-y-2 pointer-events-none z-50">
                    {/* Timestamp & Verification Flag */}
                    <div className="flex items-center justify-between pb-1.5 border-b border-border-subtle text-[10px] text-ink-muted">
                      <span>{formatDate(dataPoint.date)}</span>
                      <span className="text-[#00ff88]">VERIFIED SPOT</span>
                    </div>

                    {/* Primary Product Row */}
                    <div className="space-y-0.5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-ink-secondary text-[11px] truncate max-w-[150px]">
                          <span className="w-2 h-2 rounded-full bg-[#00ff88] shrink-0" />
                          <span className="truncate">{primaryProduct.name}</span>
                        </span>
                        <span className="text-[#00ff88] font-bold text-xs shrink-0">
                          {hasPrimary ? formatCurrencyINR(primaryVal) : 'No Data'}
                        </span>
                      </div>
                      {dataPoint.primaryRetailer && (
                        <div className="text-[10px] text-ink-muted pl-3.5">
                          Feed: {dataPoint.primaryRetailer}
                        </div>
                      )}
                    </div>

                    {/* Compare Product Row */}
                    {compareProduct && (
                      <div className="space-y-0.5 pt-1.5 border-t border-border-subtle/50">
                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-1.5 text-ink-secondary text-[11px] truncate max-w-[150px]">
                            <span className="w-2 h-2 rounded-full bg-[#38bdf8] shrink-0" />
                            <span className="truncate">{compareProduct.name}</span>
                          </span>
                          <span className="text-[#38bdf8] font-bold text-xs shrink-0">
                            {hasCompare ? formatCurrencyINR(compareVal) : 'No Data Recorded'}
                          </span>
                        </div>
                        {dataPoint.compareRetailer && (
                          <div className="text-[10px] text-ink-muted pl-3.5">
                            Feed: {dataPoint.compareRetailer}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Differential Spread if both are active */}
                    {hasPrimary && hasCompare && (
                      <div className="pt-2 border-t border-border-subtle flex items-center justify-between text-[10px] font-mono">
                        <span className="text-ink-muted uppercase">Spot Differential:</span>
                        <span className={`font-bold ${primaryVal >= compareVal ? 'text-[#38bdf8]' : 'text-[#00ff88]'}`}>
                          {primaryVal >= compareVal ? '+' : ''}{formatCurrencyINR(primaryVal - compareVal)} (
                          {(((primaryVal - compareVal) / compareVal) * 100).toFixed(1)}%)
                        </span>
                      </div>
                    )}
                  </div>
                );
              }
              return null;
            }}
          />

          {/* Primary Product Trace Line: High-contrast Emerald with Progressive Reveal */}
          <Line
            type="monotone"
            dataKey={primaryProduct.name}
            stroke="#00ff88"
            strokeWidth={2.5}
            connectNulls={true}
            dot={chartData.length <= 14 ? { r: 3, fill: '#00ff88' } : false}
            activeDot={{ r: 5, fill: '#00ff88', stroke: '#070709', strokeWidth: 2 }}
            isAnimationActive={true}
            animationDuration={700}
            animationEasing="ease-out"
          />

          {/* Comparison Product Trace Line: High-contrast Cyan Dashed with Progressive Reveal */}
          {compareProduct && (
            <Line
              type="monotone"
              dataKey={compareProduct.name}
              stroke="#38bdf8"
              strokeWidth={2}
              strokeDasharray="4 4"
              connectNulls={true}
              dot={chartData.length <= 14 ? { r: 3, fill: '#38bdf8' } : false}
              activeDot={{ r: 5, fill: '#38bdf8', stroke: '#070709', strokeWidth: 2 }}
              isAnimationActive={true}
              animationDuration={800}
              animationEasing="ease-out"
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default DualPriceComparisonChart;
