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

const POPULAR_GPU_SLUGS = [
  'nvidia-geforce-rtx-5090-desktop',
  'nvidia-geforce-rtx-4090-desktop',
  'nvidia-geforce-rtx-4070-super',
  'nvidia-geforce-rtx-4060-ti-8-gb-desktop',
  'nvidia-geforce-rtx-4060-desktop',
  'nvidia-geforce-rtx-4060-mobile-laptop-gpu',
  'nvidia-geforce-rtx-3050-8gb-desktop',
  'nvidia-geforce-rtx-3050-6gb-desktop',
  'nvidia-geforce-rtx-3050-6gb-laptop',
  'amd-radeon-rx-9070-xt-desktop',
  'amd-radeon-rx-7900-xtx-desktop',
  'amd-radeon-rx-7800-xt',
  'amd-radeon-rx-7700-xt-desktop',
  'amd-radeon-rx-7600-desktop',
  'nvidia-geforce-gtx-1060-6-gb-desktop',
];

function GpuCompareContent({
  initialGpus,
  totalIndexedCount,
}: {
  initialGpus: ProductComplete[];
  totalIndexedCount: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [gpusBySlug, setGpusBySlug] = useState<Record<string, ProductComplete>>(() => {
    const map: Record<string, ProductComplete> = {};
    for (const g of initialGpus) {
      map[g.slug] = g;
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
    const missing = uniqueSlugs.filter((slug) => !gpusBySlug[slug]);
    if (missing.length === 0) return;

    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(missing.join(','))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.products?.length) {
          setGpusBySlug((prev) => {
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
  }, [uniqueSlugs, gpusBySlug]);

  const selectedGpus = uniqueSlugs
    .map((slug) => gpusBySlug[slug])
    .filter((g): g is ProductComplete => Boolean(g));
  const selectedSlugs = selectedGpus.map((g) => g.slug);

  const handleAddGpu = (slug: string) => {
    if (selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    router.push(buildCompareUrl('/compare/gpu', [...selectedSlugs, slug]), { scroll: false });
  };

  const handleRemoveGpu = (slugToRemove: string) => {
    const remaining = selectedSlugs.filter((s) => s !== slugToRemove);
    router.push(remaining.length === 0 ? '/compare/gpu' : buildCompareUrl('/compare/gpu', remaining), { scroll: false });
  };

  const remoteSearchGpus = useCallback(async (q: string) => {
    const res = await fetch(
      `/api/products?category=gpus&q=${encodeURIComponent(q)}&sort=price-desc&limit=30`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || []) as ProductComplete[];
  }, []);

  const handleSelectRemoteItem = useCallback((item: ProductComplete) => {
    setGpusBySlug((prev) => ({ ...prev, [item.slug]: item }));
  }, []);

  const quickAddCards = useMemo(
    () =>
      initialGpus.filter(
        (g) => !selectedSlugs.includes(g.slug) && POPULAR_GPU_SLUGS.includes(g.slug)
      ),
    [initialGpus, selectedSlugs]
  );

  const highestTimeSpy = Math.max(0, ...selectedGpus.map((g) => g.benchmarks?.timeSpyGraphicsScore || 0));
  const highest1440p = Math.max(0, ...selectedGpus.map((g) => g.benchmarks?.gaming1440pUltraAvgFPS || 0));

  const gpuVerdict = useMemo(() => {
    if (selectedGpus.length < 2) return null;
    const maxTimeSpy = Math.max(1, ...selectedGpus.map((g) => g.benchmarks?.timeSpyGraphicsScore || 0));
    const max1440p = Math.max(1, ...selectedGpus.map((g) => g.benchmarks?.gaming1440pUltraAvgFPS || 0));
    const maxVram = Math.max(1, ...selectedGpus.map((g) => g.gpuSpecs?.vramGB || 0));

    const scored = selectedGpus.map((g) => {
      const tsNorm = (g.benchmarks?.timeSpyGraphicsScore || 0) / maxTimeSpy;
      const fpsNorm = (g.benchmarks?.gaming1440pUltraAvgFPS || 0) / max1440p;
      const vramNorm = (g.gpuSpecs?.vramGB || 0) / maxVram;
      const perfScore = tsNorm * 0.45 + fpsNorm * 0.4 + vramNorm * 0.15;
      const valueRatio =
        (g.benchmarks?.timeSpyGraphicsScore || (g.benchmarks?.gaming1440pUltraAvgFPS || 0) * 100 || 1) /
        Math.max(1, g.currentLowestPriceINR);
      return { gpu: g, perfScore, fpsNorm, valueRatio };
    });

    const bestOverall = [...scored].sort((a, b) => b.perfScore - a.perfScore)[0].gpu;
    const bestValue = [...scored].sort((a, b) => b.valueRatio - a.valueRatio)[0].gpu;
    return { bestOverall, bestValue };
  }, [selectedGpus]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        align="center"
        kicker="GPU COMPARATOR"
        badge={`${totalIndexedCount.toLocaleString()} GPUS INDEXED`}
        badgeVariant="green"
        title="GPU Comparator"
        description="Side-By-Side VRAM, Compute Cores, Memory Bandwidth, TGP Limits, And Benchmarks."
      />

      <CompareToolbar
        itemLabel="GPU"
        items={initialGpus}
        totalCount={totalIndexedCount}
        quickPicks={quickAddCards}
        selectedSlugs={selectedSlugs}
        onAddSlug={handleAddGpu}
        onRemoteSearch={remoteSearchGpus}
        onSelectRemoteItem={handleSelectRemoteItem}
        getSubMeta={(gpu) =>
          `${gpu.gpuSpecs?.vramGB || 0}GB ${gpu.gpuSpecs?.vramType || 'VRAM'} • ${gpu.gpuSpecs?.tgpWatts?.typical || 0}W`
        }
      />

      {selectedGpus.length === 0 ? (
        <div className="max-w-xl mx-auto p-8 rounded-2xl liquid-glass text-center space-y-2">
          <p className="text-sm font-sans text-ink-secondary">
            Search And Select Up To 4 GPUs Above To Compare Them Side By Side.
          </p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-4 mb-6">
            {selectedGpus.map((gpu) => {
              const isLaptopGpu = gpu.gpuSpecs?.isLaptopGPU || gpu.category === 'laptop-gpus';
              const isWinner = gpuVerdict?.bestOverall.slug === gpu.slug;
              return (
                <div
                  key={gpu.id}
                  className={`rounded-2xl liquid-glass-card p-4 space-y-3 ${isWinner ? 'border border-[#00ff88]/40' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-[#38bdf8]">
                          {gpu.gpuSpecs?.manufacturer || gpu.brandId.toUpperCase()}
                        </span>
                        <span className="text-xs font-mono text-ink-muted">
                          {isLaptopGpu ? 'Laptop GPU' : 'Desktop GPU'}
                        </span>
                        {isWinner && <span className="text-[10px] font-mono font-bold text-[#00ff88]">★ BEST</span>}
                      </div>
                      <h3 className="font-display font-bold text-base text-ink-primary">{gpu.name}</h3>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted mt-1">Estimated Market Price</div>
                      <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums">
                        {formatProductPriceRangeINR(gpu)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveGpu(gpu.slug)}
                      className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 flex items-center justify-center text-ink-muted hover:text-red-400 shrink-0"
                      title="Remove GPU"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2.5 px-3 rounded-xl bg-white/[0.03] border border-border-subtle/50">
                    <div>
                      <div className="text-ink-muted font-sans">VRAM</div>
                      <div className="font-mono font-semibold text-ink-primary">
                        {gpu.gpuSpecs?.vramGB ?? '—'}GB {gpu.gpuSpecs?.vramType || ''}
                      </div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">Power (TGP)</div>
                      <div className="font-mono font-semibold text-amber-400">
                        {gpu.gpuSpecs?.tgpWatts?.typical ?? '—'}W
                      </div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">Time Spy</div>
                      <div className="font-mono font-semibold text-[#00ff88]">
                        {gpu.benchmarks?.timeSpyGraphicsScore
                          ? gpu.benchmarks.timeSpyGraphicsScore.toLocaleString()
                          : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">1440p Ultra</div>
                      <div className="font-mono font-semibold text-[#38bdf8]">
                        {gpu.benchmarks?.gaming1440pUltraAvgFPS
                          ? `${gpu.benchmarks.gaming1440pUltraAvgFPS} FPS`
                          : '—'}
                      </div>
                    </div>
                    {showAllSpecs && (
                      <>
                        <div>
                          <div className="text-ink-muted font-sans">CUDA / Cores</div>
                          <div className="font-mono font-semibold text-ink-primary">
                            {gpu.gpuSpecs?.cudaOrComputeUnits?.toLocaleString() ?? '—'}
                          </div>
                        </div>
                        <div>
                          <div className="text-ink-muted font-sans">Bandwidth</div>
                          <div className="font-mono font-semibold text-ink-primary">
                            {gpu.gpuSpecs?.memoryBandwidthGBs ? `${gpu.gpuSpecs.memoryBandwidthGBs} GB/s` : '—'}
                          </div>
                        </div>
                        <div>
                          <div className="text-ink-muted font-sans">1080p Ultra</div>
                          <div className="font-mono font-semibold text-ink-primary">
                            {gpu.benchmarks?.gaming1080pUltraAvgFPS ? `${gpu.benchmarks.gaming1080pUltraAvgFPS} FPS` : '—'}
                          </div>
                        </div>
                        <div>
                          <div className="text-ink-muted font-sans">4K Ultra</div>
                          <div className="font-mono font-semibold text-ink-primary">
                            {gpu.benchmarks?.gaming4kUltraAvgFPS ? `${gpu.benchmarks.gaming4kUltraAvgFPS} FPS` : '—'}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/product/${gpu.slug}`}
                      className="flex-1 py-2 rounded-full bg-white/[0.04] text-xs font-sans font-medium text-ink-primary text-center hover:text-[#00ff88]"
                    >
                      View Specs
                    </Link>
                    <Link
                      href={`/advisor?q=${encodeURIComponent(`Compare ${gpu.name} architecture, wattage efficiency and estimated market price of ${formatProductPriceRangeINR(gpu)}.`)}`}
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
                minWidth: `${200 + selectedGpus.length * 250}px`,
                gridTemplateColumns: `200px repeat(${selectedGpus.length}, minmax(230px, 1fr))`,
              }}
            >
              <div className="space-y-4 pt-[196px] font-mono text-xs text-ink-secondary">
                <div className="h-10 flex items-center border-b border-border-subtle">Architecture &amp; Process</div>
                <div className="h-10 flex items-center border-b border-border-subtle">Compute / CUDA Cores</div>
                <div className="h-10 flex items-center border-b border-border-subtle">VRAM &amp; Bus Width</div>
                <div className="h-10 flex items-center border-b border-border-subtle">Memory Bandwidth</div>
                <div className="h-10 flex items-center border-b border-border-subtle font-bold text-amber-400">Power Envelope (TGP/TDP)</div>
                <div className="h-10 flex items-center border-b border-border-subtle text-[#00ff88]">3DMark Time Spy</div>
                {showAllSpecs && (
                  <>
                    <div className="h-10 flex items-center border-b border-border-subtle">Target Segment</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Ray Tracing Cores</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Tensor / AI Accelerators</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">TMUs / ROPs</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Base &amp; Boost Clocks</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">PCIe &amp; Connectors</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Upscaling Technology</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">1080p Ultra Gaming</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">1440p Ultra Gaming</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">4K Ultra Gaming</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Estimated Market Price</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Telemetry Analysis</div>
                  </>
                )}
              </div>

              {selectedGpus.map((gpu) => {
                const isLaptopGpu = gpu.gpuSpecs?.isLaptopGPU || gpu.category === 'laptop-gpus';
                return (
                  <div key={gpu.id} className="rounded-2xl liquid-glass-card p-5 relative flex flex-col min-w-0">
                    <div className="space-y-2 h-40 mb-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isLaptopGpu ? (
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-bold shrink-0">
                              LAPTOP GPU
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-[10px] font-mono font-bold shrink-0">
                              DESKTOP GPU
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-full bg-white/5 text-[10px] font-mono text-ink-muted truncate">
                            {gpu.gpuSpecs?.manufacturer || gpu.brandId.toUpperCase()}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveGpu(gpu.slug)}
                          className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 hover:bg-red-400/10 flex items-center justify-center text-ink-muted hover:text-red-400 transition-all cursor-pointer shrink-0"
                          title="Remove From Comparison"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <h3 className="font-display font-bold text-base text-ink-primary line-clamp-2" title={gpu.name}>
                        {gpu.name}
                      </h3>
                      <div className="text-xs font-mono text-ink-muted truncate">
                        Chip: {gpu.gpuSpecs?.chipModel || gpu.modelNumber}
                      </div>
                      <div>
                        <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">Estimated Market Price</div>
                        <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums truncate">
                          {formatProductPriceRangeINR(gpu)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 font-mono text-xs min-w-0">
                      <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                        <span className="truncate">{gpu.gpuSpecs?.architecture || '—'}</span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-[#00ff88] font-bold min-w-0">
                        <span className="truncate">
                          {gpu.gpuSpecs?.cudaOrComputeUnits?.toLocaleString() ?? '—'}{' '}
                          {gpu.brandId === 'nvidia' ? 'CUDA' : gpu.brandId === 'amd' ? 'SPs' : 'Units'}
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary font-bold min-w-0">
                        <span className="truncate">
                          {gpu.gpuSpecs?.vramGB ?? '—'}GB {gpu.gpuSpecs?.vramType || ''} (
                          {gpu.gpuSpecs?.memoryBusWidthBits ?? '—'}-Bit)
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-[#38bdf8] font-bold min-w-0">
                        <span className="truncate">
                          {gpu.gpuSpecs?.memoryBandwidthGBs ? `${gpu.gpuSpecs.memoryBandwidthGBs} GB/s` : '—'}
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-amber-400 font-bold min-w-0">
                        <span className="truncate">
                          {gpu.gpuSpecs?.tgpWatts?.typical ?? '—'}W{' '}
                          {isLaptopGpu && gpu.gpuSpecs?.tgpWatts
                            ? `(${gpu.gpuSpecs.tgpWatts.min}W–${gpu.gpuSpecs.tgpWatts.max}W)`
                            : 'TDP Target'}
                        </span>
                      </div>

                      <div className="h-10 flex items-center justify-between gap-2 border-b border-border-subtle text-[#00ff88] font-bold min-w-0">
                        <span className="truncate">
                          {gpu.benchmarks?.timeSpyGraphicsScore
                            ? gpu.benchmarks.timeSpyGraphicsScore.toLocaleString()
                            : 'Not Available'}
                        </span>
                        {selectedGpus.length > 1 && gpu.benchmarks?.timeSpyGraphicsScore === highestTimeSpy && highestTimeSpy > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#00ff88] text-[9px] font-bold shrink-0">
                            LEADER
                          </span>
                        )}
                      </div>

                      {showAllSpecs && (
                        <>
                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">{isLaptopGpu ? 'Mobile Notebook OEM' : 'Desktop PCIe Add-In'}</span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {gpu.gpuSpecs?.rayTracingCores ? `${gpu.gpuSpecs.rayTracingCores} Cores` : 'None / Legacy'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {gpu.gpuSpecs?.tensorOrAICores ? `${gpu.gpuSpecs.tensorOrAICores} Units` : 'None / Legacy'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary min-w-0">
                            <span className="truncate">
                              {gpu.gpuSpecs?.tmus || '—'} TMUs / {gpu.gpuSpecs?.rops || '—'} ROPs
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {gpu.gpuSpecs?.baseClockMHz ?? '—'} MHz / {gpu.gpuSpecs?.boostClockMHz ?? '—'} MHz
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary text-xs min-w-0" title={gpu.gpuSpecs?.pcieInterface}>
                            <span className="truncate">{gpu.gpuSpecs?.pcieInterface || '—'}</span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary text-xs min-w-0">
                            <span className="truncate">
                              {gpu.gpuSpecs?.upscalingTech?.slice(0, 2).join(', ') || 'DirectX 12'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {gpu.benchmarks?.gaming1080pUltraAvgFPS
                                ? `${gpu.benchmarks.gaming1080pUltraAvgFPS} FPS Avg`
                                : 'Not Available'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center justify-between gap-2 border-b border-border-subtle text-ink-primary font-bold min-w-0">
                            <span className="truncate">
                              {gpu.benchmarks?.gaming1440pUltraAvgFPS
                                ? `${gpu.benchmarks.gaming1440pUltraAvgFPS} FPS Avg`
                                : 'Not Available'}
                            </span>
                            {selectedGpus.length > 1 && gpu.benchmarks?.gaming1440pUltraAvgFPS === highest1440p && highest1440p > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#38bdf8]/20 border border-[#38bdf8]/40 text-[#38bdf8] text-[9px] font-bold shrink-0">
                                LEADER
                              </span>
                            )}
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {gpu.benchmarks?.gaming4kUltraAvgFPS
                                ? `${gpu.benchmarks.gaming4kUltraAvgFPS} FPS Avg`
                                : 'Not Available'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary font-bold min-w-0">
                            <span className="truncate tabular-nums">{formatProductPriceRangeINR(gpu)}</span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle">
                            <Link
                              href={`/advisor?q=${encodeURIComponent(`Compare ${gpu.name} architecture, wattage efficiency and estimated market price of ${formatProductPriceRangeINR(gpu)}.`)}`}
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
                        href={`/product/${gpu.slug}`}
                        className="w-full py-2 rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.18)] text-xs font-sans font-medium text-ink-primary hover:text-[#00ff88] text-center block transition-all"
                      >
                        View Complete Specs
                      </Link>
                    </div>
                  </div>
                );
              })}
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

          {gpuVerdict && (
            <div className="mt-4 p-4 sm:p-5 rounded-2xl liquid-glass border border-[#00ff88]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-semibold text-[#00ff88]">COMPARISON VERDICT</div>
                <h3 className="text-base sm:text-lg font-display font-bold text-ink-primary">
                  Best Overall: <span className="text-[#00ff88]">{gpuVerdict.bestOverall.name}</span>
                </h3>
                <p className="text-xs sm:text-sm font-sans text-ink-secondary">
                  Strongest Combined Rasterization, 3DMark Time Spy, And VRAM Capacity ({gpuVerdict.bestOverall.gpuSpecs?.vramGB}GB,{' '}
                  {formatProductPriceRangeINR(gpuVerdict.bestOverall)}).
                  {gpuVerdict.bestValue.slug !== gpuVerdict.bestOverall.slug &&
                    ` Best value per ₹: ${gpuVerdict.bestValue.name} (${formatProductPriceRangeINR(gpuVerdict.bestValue)}).`}
                </p>
              </div>
              <Link
                href={`/product/${gpuVerdict.bestOverall.slug}`}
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

export function GpuCompareClient({
  initialGpus,
  totalIndexedCount,
}: {
  initialGpus: ProductComplete[];
  totalIndexedCount: number;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fade-slide-up">
          <div className="space-y-3">
            <div className="h-6 w-48 rounded-full liquid-glass border border-border-glass" />
            <div className="h-10 w-96 rounded-xl liquid-glass border border-border-glass" />
            <div className="h-12 w-full rounded-full liquid-glass border border-border-glass" />
          </div>
          <SkeletonTable rows={12} cols={3} />
        </div>
      }
    >
      <GpuCompareContent initialGpus={initialGpus} totalIndexedCount={totalIndexedCount} />
    </Suspense>
  );
}
