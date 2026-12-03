'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatCurrencyINR, formatProductPriceRangeINR } from '@/lib/formatters';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';
import { ProductPriceIntelligence } from '@/lib/prices/types';
import {
  SkeletonChart,
  toast,
  Badge,
} from '@/components/design-system';
import {
  AnimatedDataText,
  ScrollReveal,
  TextReveal,
  ParagraphReveal,
  StaggerContainer,
  StaggerItem,
} from '@/components/animation';
import dynamic from 'next/dynamic';

const DualPriceComparisonChart = dynamic(
  () => import('@/components/prices/DualPriceComparisonChart').then((mod) => mod.DualPriceComparisonChart),
  { loading: () => <SkeletonChart height={380} /> }
);

function findSnapshotAtDate<T extends { date: string; priceINR: number; retailerName?: string }>(
  sortedHistory: T[],
  dateStr: string
): T | null {
  if (!sortedHistory || sortedHistory.length === 0) return null;
  let candidate: T | null = null;
  for (let i = 0; i < sortedHistory.length; i++) {
    const pt = sortedHistory[i];
    if (pt.date <= dateStr) {
      candidate = pt;
    } else {
      break;
    }
  }
  return candidate || sortedHistory[0];
}

function PricesContent({
  initialProducts,
}: {
  initialProducts: ProductComplete[];
  totalCatalogCount?: number;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlProductId = searchParams.get('product');
  const urlCompareId = searchParams.get('compare');

  const [productsById, setProductsById] = useState<Record<string, ProductComplete>>(() => {
    const map: Record<string, ProductComplete> = {};
    for (const p of initialProducts) map[p.id] = p;
    return map;
  });

  const defaultId = initialProducts[0]?.id || '';
  const [selectedProductId, setSelectedProductId] = useState<string>(urlProductId || defaultId);
  const returnUrlCompare = urlCompareId && urlCompareId !== (urlProductId || defaultId) ? urlCompareId : '';
  const [comparisonProductId, setComparisonProductId] = useState<string>(returnUrlCompare);
  const [timeRange, setTimeRange] = useState<'7D' | '30D' | '3M' | '6M' | '1Y'>('3M');

  const [priceIntel, setPriceIntel] = useState<ProductPriceIntelligence | null>(null);
  const [compareIntel, setCompareIntel] = useState<ProductPriceIntelligence | null>(null);

  // Sync URL params and lazily fetch any product ID not in initial seed
  useEffect(() => {
    const targetPrimary = urlProductId || defaultId;
    const targetCompare = urlCompareId && urlCompareId !== targetPrimary ? urlCompareId : '';

    if (urlProductId) setSelectedProductId(urlProductId);
    if (urlCompareId !== null) setComparisonProductId(targetCompare);

    const missing = [targetPrimary, targetCompare].filter((id): id is string => Boolean(id) && !productsById[id]);
    if (missing.length === 0) return;

    let cancelled = false;
    fetch(`/api/products?ids=${encodeURIComponent(missing.join(','))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.products?.length) {
          setProductsById((prev) => {
            const next = { ...prev };
            for (const p of data.products as ProductComplete[]) next[p.id] = p;
            return next;
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [urlProductId, urlCompareId, defaultId, productsById]);

  useEffect(() => {
    if (!selectedProductId) return;
    let isCancelled = false;
    setPriceIntel(null);
    const fetchTelemetry = async () => {
      try {
        const res = await fetch(`/api/prices?product=${selectedProductId}`);
        if (res.ok) {
          const data = await res.json();
          if (!isCancelled && data.product) {
            setPriceIntel(data.product);
          }
        }
      } catch (err) {
        console.error('Failed to load primary price intelligence:', err);
      }
    };
    fetchTelemetry();
    return () => {
      isCancelled = true;
    };
  }, [selectedProductId]);

  useEffect(() => {
    setCompareIntel(null);
    if (!comparisonProductId) return;
    let isCancelled = false;
    const fetchCompareTelemetry = async () => {
      try {
        const res = await fetch(`/api/prices?product=${comparisonProductId}`);
        if (res.ok) {
          const data = await res.json();
          if (!isCancelled && data.product) {
            setCompareIntel(data.product);
          }
        }
      } catch (err) {
        console.error('Failed to load comparison price intelligence:', err);
      }
    };
    fetchCompareTelemetry();
    return () => {
      isCancelled = true;
    };
  }, [comparisonProductId]);

  const primaryProduct = productsById[selectedProductId] || initialProducts[0];
  const compareProduct = comparisonProductId ? productsById[comparisonProductId] : undefined;

  const handleSelectPrimary = (id: string) => {
    setSelectedProductId(id);
    const params = new URLSearchParams(searchParams.toString());
    params.set('product', id);
    if (comparisonProductId === id) {
      params.delete('compare');
      setComparisonProductId('');
    }
    router.replace(`/prices?${params.toString()}`, { scroll: false });
  };

  const handleSelectCompare = (id: string) => {
    setComparisonProductId(id);
    const params = new URLSearchParams(searchParams.toString());
    if (id) {
      params.set('compare', id);
    } else {
      params.delete('compare');
    }
    router.replace(`/prices?${params.toString()}`, { scroll: false });
  };

  const chartData = useMemo(() => {
    const rawPrimary =
      priceIntel && priceIntel.historicalSnapshots.length > 0
        ? priceIntel.historicalSnapshots
        : primaryProduct?.priceHistory || [];

    if (!primaryProduct || rawPrimary.length === 0) {
      return [];
    }

    const primarySorted = [...rawPrimary].sort((a, b) => a.date.localeCompare(b.date));
    const rawCompare = compareProduct
      ? compareIntel && compareIntel.historicalSnapshots.length > 0
        ? compareIntel.historicalSnapshots
        : compareProduct.priceHistory || []
      : [];
    const compareSorted = [...rawCompare].sort((a, b) => a.date.localeCompare(b.date));

    const lastPrimaryDate = primarySorted[primarySorted.length - 1].date;
    const lastCompareDate = compareSorted.length > 0 ? compareSorted[compareSorted.length - 1].date : '';
    const latestStr = lastCompareDate > lastPrimaryDate ? lastCompareDate : lastPrimaryDate;
    const latestDate = new Date(latestStr);

    const daysMap: Record<string, number> = {
      '7D': 7,
      '30D': 30,
      '3M': 90,
      '6M': 180,
      '1Y': 365,
    };
    const days = daysMap[timeRange] || 90;
    const cutoff = new Date(latestDate);
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];

    const dateSet = new Set<string>();
    primarySorted.forEach((pt) => {
      if (pt.date >= cutoffStr) dateSet.add(pt.date);
    });
    compareSorted.forEach((pt) => {
      if (pt.date >= cutoffStr) dateSet.add(pt.date);
    });

    if (dateSet.size < 2) {
      dateSet.add(cutoffStr);
      dateSet.add(latestStr);
      primarySorted.slice(-3).forEach((pt) => dateSet.add(pt.date));
    }

    const timelineDates = Array.from(dateSet).sort((a, b) => a.localeCompare(b));

    return timelineDates.map((dateStr) => {
      const pMatch = findSnapshotAtDate(primarySorted, dateStr);
      const row: Record<string, unknown> = {
        date: dateStr,
        [primaryProduct.name]: pMatch?.priceINR ?? primaryProduct.currentLowestPriceINR,
        primaryRetailer: pMatch?.retailerName,
      };

      if (compareProduct) {
        const cMatch = findSnapshotAtDate(compareSorted, dateStr);
        row[compareProduct.name] = cMatch?.priceINR ?? compareProduct.currentLowestPriceINR;
        row.compareRetailer = cMatch?.retailerName;
      }

      return row;
    });
  }, [primaryProduct, compareProduct, timeRange, priceIntel, compareIntel]);

  const stats = useMemo(() => {
    if (!primaryProduct) return null;

    if (priceIntel && priceIntel.stats) {
      const pStats = priceIntel.stats;
      const current = pStats.currentLowestINR;
      const msrp = pStats.msrpINR || primaryProduct.msrpINR || 0;
      const msrpSavings = msrp > current ? msrp - current : 0;
      const msrpSavingsPercent = msrp > 0 ? Math.round((msrpSavings / msrp) * 100) : 0;

      const range = pStats.maxObservedINR - pStats.minObservedINR;
      const corridorPercent =
        range > 0
          ? Math.min(100, Math.max(0, Math.round(((current - pStats.minObservedINR) / range) * 100)))
          : 50;

      let comparisonSpread: { diff: number; percent: number; isCheaper: boolean } | null = null;
      if (compareProduct && compareProduct.currentLowestPriceINR > 0) {
        const comparePrice = compareIntel ? compareIntel.stats.currentLowestINR : compareProduct.currentLowestPriceINR;
        const diff = current - comparePrice;
        const pct = Math.round((diff / comparePrice) * 100);
        comparisonSpread = {
          diff,
          percent: pct,
          isCheaper: diff < 0,
        };
      }

      return {
        current,
        lowest: pStats.minObservedINR,
        highest: pStats.maxObservedINR,
        allTimeLowest: pStats.minObservedINR,
        allTimeHighest: pStats.maxObservedINR,
        avg: pStats.avgObservedINR,
        median: pStats.medianObservedINR,
        change: pStats.priceMovement.changeINR,
        percentChange: pStats.priceMovement.percentChange,
        isDrop: pStats.priceMovement.direction === 'DOWN',
        isAllTimeLow: pStats.priceMovement.isAllTimeLow,
        msrp,
        msrpSavings,
        msrpSavingsPercent,
        corridorPercent,
        comparisonSpread,
        sampleCount: pStats.totalSnapshots,
        firstTrackedDate: pStats.firstTrackedDate,
        lastTrackedDate: pStats.lastTrackedDate,
        daysTracked: pStats.daysTracked,
        totalSnapshots: pStats.totalSnapshots,
        hasSufficientHistory: pStats.hasSufficientHistory,
        trackingNotice: pStats.trackingNotice,
        availabilityStatus: pStats.availabilityStatus,
      };
    }

    if (!primaryProduct.priceHistory || primaryProduct.priceHistory.length === 0) {
      return null;
    }

    const windowPrices = chartData
      .map((d) => d[primaryProduct.name])
      .filter((p): p is number => typeof p === 'number' && p > 0);

    const fullHistory = primaryProduct.priceHistory.map((h) => h.priceINR);
    const pricesToUse = windowPrices.length > 0 ? windowPrices : fullHistory;

    const current = primaryProduct.currentLowestPriceINR;
    const lowest = Math.min(...pricesToUse);
    const highest = Math.max(...pricesToUse);
    const allTimeLowest = Math.min(...fullHistory);
    const allTimeHighest = Math.max(...fullHistory);
    const sum = pricesToUse.reduce((a, b) => a + b, 0);
    const avg = Math.round(sum / pricesToUse.length);
    const sorted = [...pricesToUse].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];

    const startPrice = pricesToUse[0] || current;
    const change = current - startPrice;
    const percentChange = startPrice > 0 ? Math.round((change / startPrice) * 100) : 0;

    const msrp = primaryProduct.msrpINR || 0;
    const msrpSavings = msrp > current ? msrp - current : 0;
    const msrpSavingsPercent = msrp > 0 ? Math.round((msrpSavings / msrp) * 100) : 0;

    const range = highest - lowest;
    const corridorPercent =
      range > 0 ? Math.min(100, Math.max(0, Math.round(((current - lowest) / range) * 100))) : 50;

    let comparisonSpread: { diff: number; percent: number; isCheaper: boolean } | null = null;
    if (compareProduct && compareProduct.currentLowestPriceINR > 0) {
      const diff = current - compareProduct.currentLowestPriceINR;
      const pct = Math.round((diff / compareProduct.currentLowestPriceINR) * 100);
      comparisonSpread = {
        diff,
        percent: pct,
        isCheaper: diff < 0,
      };
    }

    return {
      current,
      lowest,
      highest,
      allTimeLowest,
      allTimeHighest,
      avg,
      median,
      change,
      percentChange,
      isDrop: change <= 0,
      isAllTimeLow: current <= allTimeLowest,
      msrp,
      msrpSavings,
      msrpSavingsPercent,
      corridorPercent,
      comparisonSpread,
      sampleCount: pricesToUse.length,
      firstTrackedDate: primaryProduct.priceHistory[0]?.date || '2026-11-04',
      lastTrackedDate: primaryProduct.priceHistory[primaryProduct.priceHistory.length - 1]?.date || '2026-11-22',
      daysTracked: primaryProduct.priceHistory.length,
      totalSnapshots: primaryProduct.priceHistory.length,
      hasSufficientHistory: true,
      availabilityStatus: primaryProduct.status === 'discontinued' ? 'DISCONTINUED' : 'IN_STOCK',
    };
  }, [primaryProduct, compareProduct, chartData, priceIntel, compareIntel]);

  const sortedRetailers = useMemo(() => {
    if (priceIntel && priceIntel.currentRetailers.length > 0) {
      return [...priceIntel.currentRetailers].sort((a, b) => a.priceINR - b.priceINR);
    }
    if (!primaryProduct || !primaryProduct.retailerPrices) return [];
    return [...primaryProduct.retailerPrices]
      .map((r) => ({
        id: r.retailerId,
        productId: primaryProduct.id,
        productSlug: primaryProduct.slug,
        modelNumber: primaryProduct.modelNumber,
        retailerId: r.retailerId,
        retailerName: r.retailerName,
        priceINR: r.priceINR,
        inStock: r.inStock,
        productUrl: r.productUrl,
        observedAt: new Date(r.lastCheckedDate).getTime(),
        date: r.lastCheckedDate,
        matchedVariant: 'Official Standard Packaging',
      }))
      .sort((a, b) => a.priceINR - b.priceINR);
  }, [primaryProduct, priceIntel]);

  if (!primaryProduct) {
    return (
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12 text-center">
        <div className="p-8 rounded-2xl liquid-glass-card max-w-lg mx-auto space-y-4">
          <AlertCircle className="w-8 h-8 text-amber-400 mx-auto" />
          <h2 className="text-lg font-mono font-bold text-ink-primary">Product Not Found</h2>
          <p className="text-xs text-ink-secondary">
            Unable to locate the requested hardware asset in the current catalog index.
          </p>
          <button
            type="button"
            onClick={() => handleSelectPrimary(defaultId)}
            className="px-4 py-2 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/50 text-xs font-mono text-[#00ff88] font-bold cursor-pointer"
          >
            Reset to Flagship Component
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-5 sm:space-y-6">
      <div className="relative z-30">
        <div className="relative z-30 p-4 sm:p-5 rounded-2xl liquid-glass border border-border-glass flex flex-col justify-between space-y-4 shadow-glass-sm overflow-visible">
          <div className="space-y-3 text-center">
            <div className="flex items-center justify-center gap-2 text-[10px] font-mono pb-2.5 border-b border-border-subtle/80">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" aria-hidden="true" />
              <span className="text-[#00ff88] font-bold uppercase tracking-wider">
                HOTWARE AUTOMATED PRICE INTELLIGENCE
              </span>
            </div>

            <div className="space-y-1.5 flex flex-col items-center text-center">
              <TextReveal
                text="Hardware Price History & Market Movements"
                as="h1"
                className="text-xl sm:text-2xl font-sans font-bold text-ink-primary tracking-tight text-center"
              />
              <ParagraphReveal
                text="Deterministic retail spot discovery, MSRP delta benchmarks, and multi-asset comparison across verified Indian vendors."
                className="text-xs font-sans text-ink-secondary leading-relaxed max-w-2xl mx-auto text-center"
                delay={0.06}
              />
            </div>
          </div>

          <div className="pt-2 relative z-40 w-full max-w-xl mx-auto">
            <UniversalSearchBar
              variant="header-compact"
              placeholder="Search CPUs, GPUs, laptops or parts to inspect or compare..."
              onSelectProduct={(p) => {
                setProductsById((prev) => ({ ...prev, [p.id]: p }));
                handleSelectPrimary(p.id);
                toast.success('Primary Asset Updated', p.name);
              }}
              onCompareProduct={(p) => {
                if (p.id === selectedProductId) {
                  toast.info('Already Primary Asset', 'Select a different SKU to overlay.');
                  return;
                }
                setProductsById((prev) => ({ ...prev, [p.id]: p }));
                handleSelectCompare(p.id);
                toast.success('Comparison Overlay Loaded', p.name);
              }}
              compareButtonLabel="Overlay"
            />
          </div>
        </div>
      </div>

      {stats && stats.trackingNotice && (
        <div className="p-4 rounded-2xl liquid-glass border border-amber-500/40 text-xs font-mono text-amber-400 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div className="space-y-0.5">
            <strong className="text-amber-300 font-bold uppercase tracking-wide">Tracking Baseline Notice:</strong>
            <p className="text-ink-secondary leading-relaxed">
              {stats.trackingNotice} Tracked since {stats.firstTrackedDate} ({stats.daysTracked} day
              {stats.daysTracked > 1 ? 's' : ''} of verified observations). Long-term moving averages will populate
              automatically as daily observations accumulate.
            </p>
          </div>
        </div>
      )}

      <div className="relative overflow-hidden p-4 sm:p-5 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-sm space-y-4">
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded-full liquid-glass-pill text-[10px] font-mono text-ink-muted uppercase">
                  {primaryProduct.category}
                </span>
                <span className="text-xs font-mono text-ink-secondary">SKU: {primaryProduct.modelNumber}</span>

                {stats?.availabilityStatus === 'DISCONTINUED' ? (
                  <Badge variant="amber" size="xs">DISCONTINUED / EOL</Badge>
                ) : stats?.availabilityStatus === 'OUT_OF_STOCK' ? (
                  <Badge variant="red" size="xs">OUT OF STOCK</Badge>
                ) : (
                  <Badge variant="green" size="xs">IN STOCK &amp; TRADING</Badge>
                )}

                {stats?.isAllTimeLow && (
                  <Badge variant="green" size="xs" pulsingDot>ALL-TIME LOW</Badge>
                )}

                {compareProduct && (
                  <span className="px-2 py-0.5 rounded-full bg-[#38bdf8]/15 border border-[#38bdf8]/30 text-[#38bdf8] text-[10px] font-mono font-bold">
                    VS {compareProduct.name}
                  </span>
                )}
              </div>

              <AnimatedDataText dataKey={`${selectedProductId}-${timeRange}`} className="flex flex-wrap items-baseline gap-3 pt-0.5">
                <h2 className="text-lg sm:text-xl font-mono font-bold text-ink-primary">{primaryProduct.name}</h2>
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                    Estimated Market Price
                  </div>
                  <div className="text-xl sm:text-2xl font-mono font-extrabold text-[#00ff88] tracking-tight tabular-nums">
                    {formatProductPriceRangeINR(primaryProduct)}
                  </div>
                </div>

                {stats && (
                  <span
                    className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1 border ${
                      stats.isDrop
                        ? 'bg-[#00ff88]/15 border-[#00ff88]/40 text-[#00ff88]'
                        : 'bg-red-500/15 border-red-500/40 text-red-400'
                    }`}
                  >
                    {stats.isDrop ? <TrendingDown className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />}
                    <span>
                      {stats.isDrop ? '-' : '+'}
                      {formatCurrencyINR(Math.abs(stats.change))} ({stats.percentChange}%)
                    </span>
                  </span>
                )}
              </AnimatedDataText>

              <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-ink-muted">
                {sortedRetailers[0] && (
                  <span>
                    Verified Lowest: <strong className="text-ink-primary">{sortedRetailers[0].retailerName}</strong>
                  </span>
                )}
                {stats?.comparisonSpread && (
                  <>
                    <span>•</span>
                    <span className="text-[#38bdf8]">
                      Benchmark Spread: {stats.comparisonSpread.diff >= 0 ? '+' : ''}
                      {formatCurrencyINR(stats.comparisonSpread.diff)} ({stats.comparisonSpread.percent}%)
                    </span>
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
              <div className="flex flex-wrap items-center justify-center sm:justify-end gap-1 text-xs font-mono liquid-glass-pill p-1 border border-border-glass w-fit">
                {(['7D', '30D', '3M', '6M', '1Y'] as const).map((tr) => (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => setTimeRange(tr)}
                    className={`min-h-[32px] sm:min-h-[36px] px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full transition-all text-center text-[11px] sm:text-xs font-mono flex items-center justify-center cursor-pointer ${
                      timeRange === tr
                        ? 'bg-[#00ff88]/20 text-[#00ff88] font-bold border border-[#00ff88]/50 shadow-sm'
                        : 'text-ink-secondary hover:text-ink-primary'
                    }`}
                  >
                    {tr}
                  </button>
                ))}
              </div>
              <div className="text-[10px] font-mono text-ink-muted">
                {chartData.length} Daily Observations • Tracked Since {stats?.firstTrackedDate || '2026-11-04'}
              </div>
            </div>
          </div>

          {chartData.length > 0 ? (
            <div className="relative">
              <DualPriceComparisonChart
                chartData={chartData}
                primaryProduct={primaryProduct}
                compareProduct={compareProduct}
              />
            </div>
          ) : (
            <div className="h-[280px] sm:h-[340px] md:h-[380px] w-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <AlertCircle className="w-8 h-8 text-ink-muted" />
              <div className="text-sm font-mono text-ink-primary font-bold">No Historical Snapshots Available</div>
              <p className="text-xs text-ink-secondary max-w-sm">
                No recorded retailer price points exist in the selected time horizon.
              </p>
            </div>
          )}
        </div>

      <ScrollReveal
        distance={14}
        duration={0.44}
        className="mt-6 p-4 sm:p-5 rounded-2xl liquid-glass-card border border-border-glass space-y-3 shadow-glass-sm"
      >
        <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
          <span className="text-[11px] font-mono text-ink-primary font-bold uppercase tracking-wider flex items-center gap-2">
            <span>Live Retail Outlets ({sortedRetailers.length})</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30">
              VERIFIED STACK
            </span>
          </span>
          <span className="text-[10px] font-mono text-ink-muted">Real-Time Indian Retail Pricing (INR ₹)</span>
        </div>

        <StaggerContainer
          staggerDelay={0.04}
          className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5"
        >
          {sortedRetailers.map((ret, idx) => (
            <StaggerItem key={idx} distance={10}>
              <a
                href={ret.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl liquid-glass hover:border-[#00ff88]/50 flex flex-col justify-between transition-all group block border border-border-subtle h-full"
                title={`Open ${ret.retailerName} product listing in new tab`}
              >
                <div>
                  <div className="font-mono text-xs font-bold text-ink-primary group-hover:text-[#00ff88] flex items-center justify-between transition-colors">
                    <span className="truncate">{ret.retailerName}</span>
                    <ExternalLink className="w-2.5 h-2.5 text-ink-muted group-hover:text-[#00ff88] shrink-0" />
                  </div>
                  <div className="text-[9px] font-mono text-ink-muted mt-1 flex items-center gap-1">
                    {ret.inStock ? (
                      <span className="text-[#00ff88]">● In Stock</span>
                    ) : (
                      <span className="text-red-400">○ Out of Stock</span>
                    )}
                  </div>
                </div>
                <div className="mt-2 pt-1.5 border-t border-border-subtle flex items-baseline justify-between">
                  <span className="font-mono font-bold text-xs sm:text-sm text-ink-primary">
                    {formatCurrencyINR(ret.priceINR)}
                  </span>
                  {idx === 0 && ret.inStock && (
                    <span className="text-[8px] font-mono text-[#00ff88] uppercase font-bold">Lowest</span>
                  )}
                </div>
              </a>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </ScrollReveal>
    </div>
  );
}

export function PricesClient({
  initialProducts,
  totalCatalogCount,
}: {
  initialProducts: ProductComplete[];
  totalCatalogCount: number;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fade-slide-up">
          <div className="p-6 rounded-2xl liquid-glass border border-border-glass space-y-3">
            <div className="h-5 w-48 rounded-full liquid-glass border border-border-glass animate-pulse" />
            <div className="h-8 w-96 rounded-xl liquid-glass border border-border-glass animate-pulse" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <SkeletonChart height={380} />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <div className="h-64 rounded-2xl liquid-glass border border-border-glass animate-pulse" />
              <div className="h-48 rounded-2xl liquid-glass border border-border-glass animate-pulse" />
            </div>
          </div>
        </div>
      }
    >
      <PricesContent initialProducts={initialProducts} totalCatalogCount={totalCatalogCount} />
    </Suspense>
  );
}
