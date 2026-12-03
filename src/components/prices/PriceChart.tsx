'use client';

import React, { useState } from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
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

export function PriceChart({
  data,
  title = 'Price Movement Telemetry',
  msrpINR,
  estimatedMinINR,
  estimatedMaxINR,
  isLoading,
}: PriceChartProps) {
  const [timeFilter, setTimeFilter] = useState<'7D' | '30D' | '3M' | '6M' | 'ALL'>('3M');

  const filteredData = React.useMemo(() => {
    if (!data || data.length === 0) return [];
    const countMap: Record<string, number> = {
      '7D': 7,
      '30D': 15,
      '3M': 30,
      '6M': 60,
      'ALL': data.length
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
      <div className="p-8 text-center text-xs font-mono text-ink-muted rounded-3xl liquid-glass border border-border-glass">
        No price observation records available for this variant.
      </div>
    );
  }

  const prices = filteredData.map(d => d.priceINR);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const currentPrice = filteredData[filteredData.length - 1]?.priceINR || 0;
  const initialPrice = filteredData[0]?.priceINR || currentPrice;
  const displayRangeMin = estimatedMinINR && estimatedMinINR > 0 ? estimatedMinINR : minPrice;
  const displayRangeMax = estimatedMaxINR && estimatedMaxINR > 0 ? estimatedMaxINR : maxPrice;
  const change = currentPrice - initialPrice;
  const changePct = initialPrice > 0 ? ((change / initialPrice) * 100).toFixed(1) : '0';

  return (
    <div className="p-6 rounded-3xl liquid-glass-elevated border border-border-glass shadow-glass-md space-y-4">
      {/* Chart Header & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <div className="text-[10px] font-mono text-[#00ff88] uppercase tracking-wider">
            {title} • Estimated Market Price
          </div>
          <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
            <span className="text-xl sm:text-2xl font-mono font-bold text-ink-primary tabular-nums">
              {formatPriceRangeINR(displayRangeMin, displayRangeMax)}
            </span>
            <span className={`text-xs font-mono font-semibold ${change <= 0 ? 'text-[#00ff88]' : 'text-red-400'}`}>
              {change <= 0 ? '▼' : '▲'} {changePct}%
            </span>
            {msrpINR && (
              <span className="text-[11px] font-mono text-ink-muted ml-2">
                (Ref MSRP: {formatCurrencyINR(msrpINR)})
              </span>
            )}
          </div>
        </div>

        {/* Time Filters */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
          {(['7D', '30D', '3M', '6M', 'ALL'] as const).map(tf => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeFilter(tf)}
              className={`px-3 py-1.5 min-h-[34px] sm:min-h-[36px] flex items-center justify-center rounded-full transition-all cursor-pointer ${
                timeFilter === tf
                  ? 'bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/50 font-bold shadow-[0_0_12px_rgba(0,255,136,0.18)]'
                  : 'liquid-glass-pill text-ink-secondary hover:text-ink-primary hover:border-white/20'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={filteredData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              stroke="var(--ink-muted)" 
              fontSize={10} 
              tickFormatter={(v) => formatDate(v).slice(0, 6)}
              tickLine={false}
            />
            <YAxis 
              stroke="var(--ink-muted)" 
              fontSize={10} 
              domain={[Math.floor(minPrice * 0.95), Math.ceil(maxPrice * 1.05)]}
              tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
              tickLine={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const item = payload[0].payload as PriceSnapshot;
                  return (
                    <div className="p-3 liquid-glass-elevated border border-border-glass-bright rounded-2xl text-xs font-mono shadow-glass-lg backdrop-blur-md">
                      <div className="text-ink-muted text-[10px]">{formatDate(item.date)}</div>
                      <div className="text-[#00ff88] font-bold text-sm mt-0.5">
                        {formatCurrencyINR(item.priceINR)}
                      </div>
                      <div className="text-[10px] text-ink-secondary mt-0.5">
                        Observed at: {item.retailerName}
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line 
              type="monotone" 
              dataKey="priceINR" 
              stroke="#00ff88" 
              strokeWidth={2.5} 
              dot={false}
              activeDot={{ r: 5, fill: '#00ff88', stroke: 'var(--bg-page)', strokeWidth: 2 }}
              isAnimationActive={true}
              animationDuration={1200}
              animationEasing="ease-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-border-subtle text-xs font-mono">
        <div className="p-2.5 rounded-2xl liquid-glass border border-border-glass">
          <span className="text-[10px] text-ink-muted block">LOWEST OBSERVED</span>
          <span className="text-[#00ff88] font-bold text-sm">{formatCurrencyINR(minPrice)}</span>
        </div>
        <div className="p-2.5 rounded-2xl liquid-glass border border-border-glass">
          <span className="text-[10px] text-ink-muted block">HIGHEST OBSERVED</span>
          <span className="text-ink-primary font-bold text-sm">{formatCurrencyINR(maxPrice)}</span>
        </div>
        <div className="p-2.5 rounded-2xl liquid-glass border border-border-glass">
          <span className="text-[10px] text-ink-muted block">MEDIAN PRICE</span>
          <span className="text-[#38bdf8] font-bold text-sm">{formatCurrencyINR(Math.round((minPrice + maxPrice) / 2))}</span>
        </div>
        <div className="p-2.5 rounded-2xl liquid-glass border border-border-glass">
          <span className="text-[10px] text-ink-muted block">VOLATILITY SPREAD</span>
          <span className="text-ink-primary font-bold text-sm">{formatCurrencyINR(maxPrice - minPrice)}</span>
        </div>
      </div>
    </div>
  );
}
