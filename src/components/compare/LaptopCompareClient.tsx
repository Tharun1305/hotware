'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { X, Sparkles, ArrowRight, ChevronDown } from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatProductPriceRangeINR } from '@/lib/formatters';
import { SkeletonTable } from '@/components/ui/loading/Skeletons';
import { PageHeader } from '@/components/design-system';
import { CompareToolbar, buildCompareUrl } from '@/components/compare/CompareToolbar';

function LaptopCompareContent({
  initialLaptops,
  totalIndexedCount,
}: {
  initialLaptops: ProductComplete[];
  totalIndexedCount: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [laptopsBySlug, setLaptopsBySlug] = useState<Record<string, ProductComplete>>(() => {
    const map: Record<string, ProductComplete> = {};
    for (const l of initialLaptops) {
      map[l.slug] = l;
    }
    return map;
  });
  const [showAllSpecs, setShowAllSpecs] = useState(false);

  const uniqueSlugs = useMemo(() => {
    const raw = [
      searchParams.get('left'),
      searchParams.get('right'),
      searchParams.get('third'),
      searchParams.get('fourth'),
    ].filter((s): s is string => Boolean(s));
    return Array.from(new Set(raw)).slice(0, 4);
  }, [searchParams]);

  useEffect(() => {
    const missing = uniqueSlugs.filter((slug) => !laptopsBySlug[slug]);
    if (missing.length === 0) return;

    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(missing.join(','))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.products?.length) {
          setLaptopsBySlug((prev) => {
            const next = { ...prev };
            for (const p of data.products as ProductComplete[]) {
              next[p.slug] = p;
            }
            return next;
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [uniqueSlugs, laptopsBySlug]);

  const selectedLaptops = uniqueSlugs
    .map((slug) => laptopsBySlug[slug])
    .filter((l): l is ProductComplete => Boolean(l));
  const selectedSlugs = selectedLaptops.map((l) => l.slug);

  const handleAddLaptop = (slug: string) => {
    if (selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    router.push(buildCompareUrl('/compare/laptop', [...selectedSlugs, slug]), { scroll: false });
  };

  const handleRemoveLaptop = (slugToRemove: string) => {
    const remaining = selectedSlugs.filter((s) => s !== slugToRemove);
    router.push(remaining.length === 0 ? '/compare/laptop' : buildCompareUrl('/compare/laptop', remaining), { scroll: false });
  };

  const handleRemoteSearch = useCallback(async (q: string) => {
    const res = await fetch(`/api/products?category=laptops&q=${encodeURIComponent(q)}&limit=25`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || []) as ProductComplete[];
  }, []);

  const handleSelectRemoteItem = useCallback((item: ProductComplete) => {
    setLaptopsBySlug((prev) => ({ ...prev, [item.slug]: item }));
  }, []);

  const quickAddLaptops = initialLaptops.filter((l) => !selectedSlugs.includes(l.slug));

  const laptopVerdict = React.useMemo(() => {
    if (selectedLaptops.length < 2) return null;
    const maxTgp = Math.max(1, ...selectedLaptops.map((l) => l.laptopSpecs?.gpuConfiguredTGPWatts || 0));
    const maxHz = Math.max(1, ...selectedLaptops.map((l) => l.laptopSpecs?.displayRefreshHz || 60));
    const maxBat = Math.max(1, ...selectedLaptops.map((l) => l.laptopSpecs?.batteryWattHours || 50));

    const scored = selectedLaptops.map((l) => {
      const tgpNorm = (l.laptopSpecs?.gpuConfiguredTGPWatts || 0) / maxTgp;
      const hzNorm = (l.laptopSpecs?.displayRefreshHz || 60) / maxHz;
      const batNorm = (l.laptopSpecs?.batteryWattHours || 50) / maxBat;
      const upgradeBonus = l.laptopSpecs?.isRamSoldered ? 0 : 0.1;
      const overall = tgpNorm * 0.5 + hzNorm * 0.25 + batNorm * 0.15 + upgradeBonus;
      const valueRatio = (tgpNorm * 100000) / Math.max(1, l.currentLowestPriceINR);
      return { laptop: l, overall, valueRatio };
    });

    const bestOverall = [...scored].sort((a, b) => b.overall - a.overall)[0].laptop;
    const bestValue = [...scored].sort((a, b) => b.valueRatio - a.valueRatio)[0].laptop;
    return { bestOverall, bestValue };
  }, [selectedLaptops]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        align="center"
        kicker="LAPTOP COMPARATOR"
        badge={`${totalIndexedCount.toLocaleString()} LAPTOPS INDEXED`}
        badgeVariant="amber"
        title="Laptop Comparator"
        description="Side-By-Side Processors, Configured GPU TGP, RAM Expandability, And Display Specs."
      />

      <CompareToolbar
        itemLabel="Laptop"
        items={initialLaptops}
        quickPicks={quickAddLaptops}
        selectedSlugs={selectedSlugs}
        onAddSlug={handleAddLaptop}
        totalCount={totalIndexedCount}
        onRemoteSearch={handleRemoteSearch}
        onSelectRemoteItem={handleSelectRemoteItem}
        getSubMeta={(lap) =>
          `${lap.laptopSpecs?.gpuModel || 'GPU'} (${lap.laptopSpecs?.gpuConfiguredTGPWatts || 0}W)`
        }
      />

      {selectedLaptops.length === 0 ? (
        <div className="max-w-xl mx-auto p-8 rounded-2xl liquid-glass text-center space-y-2">
          <p className="text-sm font-sans text-ink-secondary">
            Search And Select Up To 4 Laptops Above To Compare Them Side By Side.
          </p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-4 mb-6">
            {selectedLaptops.map((laptop) => {
              const isWinner = laptopVerdict?.bestOverall.slug === laptop.slug;
              return (
                <div key={laptop.id} className={`rounded-2xl liquid-glass-card p-4 space-y-3 ${isWinner ? 'border border-[#00ff88]/40' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-amber-400">{laptop.brandId.toUpperCase()}</span>
                        {isWinner && <span className="text-[10px] font-mono font-bold text-[#00ff88]">★ BEST</span>}
                      </div>
                      <h3 className="font-display font-bold text-base text-ink-primary">{laptop.name}</h3>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted mt-1">Estimated Market Price</div>
                      <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums">
                        {formatProductPriceRangeINR(laptop)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveLaptop(laptop.slug)}
                      className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 flex items-center justify-center text-ink-muted hover:text-red-400 shrink-0"
                      title="Remove Laptop"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2.5 px-3 rounded-xl bg-white/[0.03] border border-border-subtle/50">
                    <div>
                      <div className="text-ink-muted font-sans">CPU</div>
                      <div className="font-mono font-semibold text-ink-primary truncate">{laptop.laptopSpecs?.cpuModel || '—'}</div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">GPU &amp; TGP</div>
                      <div className="font-mono font-semibold text-[#00ff88] truncate">{laptop.laptopSpecs?.gpuModel || '—'} ({laptop.laptopSpecs?.gpuConfiguredTGPWatts ?? '—'}W)</div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">Display</div>
                      <div className="font-mono font-semibold text-[#38bdf8] truncate">{laptop.laptopSpecs?.displayResolution || 'FHD'} • {laptop.laptopSpecs?.displayRefreshHz ?? 144}Hz</div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">RAM / Battery</div>
                      <div className="font-mono font-semibold text-ink-primary truncate">
                        {laptop.laptopSpecs?.isRamSoldered ? 'Soldered' : `${laptop.laptopSpecs?.ramMaxUpgradableGB ?? 64}GB Max`} • {laptop.laptopSpecs?.batteryWattHours ?? '—'}Wh
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/product/${laptop.slug}`}
                      className="flex-1 py-2 rounded-full bg-white/[0.04] text-xs font-sans font-medium text-ink-primary text-center hover:text-[#00ff88]"
                    >
                      View Specs
                    </Link>
                    <Link
                      href={`/advisor?q=${encodeURIComponent(`Analyze ${laptop.name} (SKU: ${laptop.laptopSpecs?.sku || laptop.modelNumber}), TGP of ${laptop.laptopSpecs?.gpuConfiguredTGPWatts || 0}W and estimated market price of ${formatProductPriceRangeINR(laptop)}.`)}`}
                      className="py-2 px-3.5 rounded-full bg-[#00ff88]/10 text-[#00ff88] text-xs font-sans font-medium inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Ask AI</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="hidden md:block w-full max-w-full overflow-x-auto pb-4 scrollbar-thin">
            <div
              className="grid gap-4"
              style={{
                minWidth: `${200 + selectedLaptops.length * 250}px`,
                gridTemplateColumns: `200px repeat(${selectedLaptops.length}, minmax(230px, 1fr))`,
              }}
            >
              <div className="space-y-4 pt-[180px] font-mono text-xs text-ink-secondary">
                <div className="h-10 flex items-center border-b border-border-subtle">Exact Processor</div>
                <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#00ff88]">GPU &amp; Configured TGP</div>
                <div className="h-10 flex items-center border-b border-border-subtle">RAM Expansion</div>
                <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#38bdf8]">Display Panel &amp; Hz</div>
                <div className="h-10 flex items-center border-b border-border-subtle">Battery Capacity (Wh)</div>
                <div className="h-10 flex items-center border-b border-border-subtle">Estimated Market Price</div>
                {showAllSpecs && (
                  <>
                    <div className="h-10 flex items-center border-b border-border-subtle">Target Segment</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Weight &amp; Chassis</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Advisor Audit</div>
                  </>
                )}
              </div>

              {selectedLaptops.map((laptop) => (
                <div key={laptop.id} className="rounded-2xl liquid-glass-card p-5 relative flex flex-col min-w-0">
                  <div className="space-y-2 h-36 mb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-amber-400 uppercase tracking-wider truncate">
                        {laptop.brandId.toUpperCase()} • NOTEBOOK
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveLaptop(laptop.slug)}
                        className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 hover:bg-red-400/10 flex items-center justify-center text-ink-muted hover:text-red-400 transition-all cursor-pointer shrink-0"
                        title="Remove Laptop From Comparator"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-display font-bold text-base text-ink-primary line-clamp-2" title={laptop.name}>
                      {laptop.name}
                    </h3>
                    <div className="text-xs font-mono text-ink-muted truncate">
                      SKU: {laptop.laptopSpecs?.sku || laptop.modelNumber}
                    </div>
                    <div>
                      <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">Estimated Market Price</div>
                      <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums truncate">
                        {formatProductPriceRangeINR(laptop)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4 font-mono text-xs min-w-0">
                    <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary font-bold min-w-0" title={laptop.laptopSpecs?.cpuModel}>
                      <span className="truncate">{laptop.laptopSpecs?.cpuModel || '—'}</span>
                    </div>
                    <div className="h-10 flex items-center border-b border-border-subtle text-[#00ff88] font-bold min-w-0" title={laptop.laptopSpecs?.gpuModel}>
                      <span className="truncate">
                        {laptop.laptopSpecs?.gpuModel || '—'} ({laptop.laptopSpecs?.gpuConfiguredTGPWatts ?? '—'}W)
                      </span>
                    </div>
                    <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                      {laptop.laptopSpecs?.isRamSoldered ? (
                        <span className="text-red-400 truncate">Soldered RAM</span>
                      ) : (
                        <span className="text-[#00ff88] truncate">Up To {laptop.laptopSpecs?.ramMaxUpgradableGB ?? 64}GB (2x Slots)</span>
                      )}
                    </div>
                    <div className="h-10 flex items-center border-b border-border-subtle text-[#38bdf8] font-bold min-w-0">
                      <span className="truncate">
                        {laptop.laptopSpecs?.displayResolution || 'FHD'} @ {laptop.laptopSpecs?.displayRefreshHz ?? 144}Hz
                      </span>
                    </div>
                    <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                      <span className="truncate">{laptop.laptopSpecs?.batteryWattHours ?? '—'} Wh</span>
                    </div>
                    <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary font-bold min-w-0">
                      <span className="truncate tabular-nums">{formatProductPriceRangeINR(laptop)}</span>
                    </div>
                    {showAllSpecs && (
                      <>
                        <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                          <span className="truncate capitalize">{laptop.category.replace(/-/g, ' ')}</span>
                        </div>
                        <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary min-w-0">
                          <span className="truncate">{laptop.laptopSpecs?.weightKg ?? '—'} kg</span>
                        </div>
                        <div className="h-10 flex items-center border-b border-border-subtle">
                          <Link
                            href={`/advisor?q=${encodeURIComponent(`Analyze ${laptop.name} (SKU: ${laptop.laptopSpecs?.sku || laptop.modelNumber}), TGP of ${laptop.laptopSpecs?.gpuConfiguredTGPWatts || 0}W and estimated market price of ${formatProductPriceRangeINR(laptop)}.`)}`}
                            className="px-3 py-1.5 min-h-[32px] rounded-full bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-transparent hover:border-[#00ff88]/45 hover:shadow-[0_0_12px_rgba(0,255,136,0.2)] text-[#00ff88] text-xs font-sans font-medium flex items-center gap-1.5 transition-all"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>Ask Advisor</span>
                          </Link>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="pt-4">
                    <Link
                      href={`/product/${laptop.slug}`}
                      className="w-full py-2 rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.18)] text-xs font-sans font-medium text-ink-primary hover:text-[#00ff88] text-center block transition-all"
                    >
                      View Complete Specs
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-center mt-1 mb-4">
            <button
              type="button"
              onClick={() => setShowAllSpecs((prev) => !prev)}
              className="px-4 py-2 rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.18)] text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] inline-flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span>{showAllSpecs ? 'Less Info' : 'More Info'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showAllSpecs ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {laptopVerdict && (
            <div className="mt-4 p-4 sm:p-5 rounded-2xl liquid-glass border border-[#00ff88]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-semibold text-[#00ff88]">COMPARISON VERDICT</div>
                <h3 className="text-base sm:text-lg font-display font-bold text-ink-primary">
                  Best Overall: <span className="text-[#00ff88]">{laptopVerdict.bestOverall.name}</span>
                </h3>
                <p className="text-xs sm:text-sm font-sans text-ink-secondary">
                  Delivers The Highest Configured GPU Power ({laptopVerdict.bestOverall.laptopSpecs?.gpuConfiguredTGPWatts}W TGP), {laptopVerdict.bestOverall.laptopSpecs?.displayRefreshHz}Hz Display, And Upgrade Headroom ({formatProductPriceRangeINR(laptopVerdict.bestOverall)}).
                  {laptopVerdict.bestValue.slug !== laptopVerdict.bestOverall.slug && ` Best budget TGP value: ${laptopVerdict.bestValue.name} (${formatProductPriceRangeINR(laptopVerdict.bestValue)}).`}
                </p>
              </div>
              <Link
                href={`/product/${laptopVerdict.bestOverall.slug}`}
                className="px-4 py-2 rounded-full bg-[#00ff88]/10 border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/20 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] text-xs font-sans font-semibold text-[#00ff88] inline-flex items-center justify-center gap-1.5 shrink-0 transition-all"
              >
                <span>Inspect Winner</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function LaptopCompareClient({
  initialLaptops,
  totalIndexedCount,
}: {
  initialLaptops: ProductComplete[];
  totalIndexedCount: number;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-slide-up">
          <div className="space-y-3">
            <div className="h-6 w-48 rounded-full liquid-glass border border-border-glass" />
            <div className="h-10 w-96 max-w-full rounded-xl liquid-glass border border-border-glass" />
            <div className="h-12 w-full rounded-full liquid-glass border border-border-glass" />
          </div>
          <SkeletonTable rows={8} cols={3} />
        </div>
      }
    >
      <LaptopCompareContent initialLaptops={initialLaptops} totalIndexedCount={totalIndexedCount} />
    </Suspense>
  );
}
