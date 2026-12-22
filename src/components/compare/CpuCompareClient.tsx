'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { X, ArrowRight, Sparkles, Bot, ChevronDown } from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatProductPriceRangeINR } from '@/lib/formatters';
import { SkeletonTable } from '@/components/ui/loading/Skeletons';
import { PageHeader } from '@/components/design-system';
import { CompareToolbar, buildCompareUrl } from '@/components/compare/CompareToolbar';

const POPULAR_CPU_SLUGS = [
  'intel-core-i9-14900k',
  'amd-ryzen-7-7800x3d',
  'amd-ryzen-7-9800x3d',
  'intel-core-ultra-9-285k',
  'amd-ryzen-ai-9-hx-370',
  'intel-core-i7-14700k',
  'amd-ryzen-5-9600x',
  'amd-ryzen-9-9950x3d',
  'amd-ryzen-ai-max-395',
  'intel-core-i5-14600k',
  'intel-core-i5-12450h',
  'amd-ryzen-7-7840hs',
  'intel-core-ultra-9-288v',
];

function CpuCompareContent({
  initialCpus,
  totalIndexedCount,
}: {
  initialCpus: ProductComplete[];
  totalIndexedCount: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [cpusBySlug, setCpusBySlug] = useState<Record<string, ProductComplete>>(() => {
    const map: Record<string, ProductComplete> = {};
    for (const c of initialCpus) {
      map[c.slug] = c;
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
    const missing = uniqueSlugs.filter((slug) => !cpusBySlug[slug]);
    if (missing.length === 0) return;

    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(missing.join(','))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.products?.length) {
          setCpusBySlug((prev) => {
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
  }, [uniqueSlugs, cpusBySlug]);

  const selectedCpus = uniqueSlugs
    .map((slug) => cpusBySlug[slug])
    .filter((c): c is ProductComplete => Boolean(c));
  const selectedSlugs = selectedCpus.map((c) => c.slug);

  const handleAddCpu = (slug: string) => {
    if (selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    router.push(buildCompareUrl('/compare/cpu', [...selectedSlugs, slug]), { scroll: false });
  };

  const handleRemoveCpu = (slugToRemove: string) => {
    const remaining = selectedSlugs.filter((s) => s !== slugToRemove);
    router.push(remaining.length === 0 ? '/compare/cpu' : buildCompareUrl('/compare/cpu', remaining), { scroll: false });
  };

  const remoteSearchCpus = useCallback(async (q: string) => {
    const res = await fetch(
      `/api/products?category=cpus&q=${encodeURIComponent(q)}&sort=benchmark-cpu&limit=30`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || []) as ProductComplete[];
  }, []);

  const handleSelectRemoteItem = useCallback((item: ProductComplete) => {
    setCpusBySlug((prev) => ({ ...prev, [item.slug]: item }));
  }, []);

  const quickAddPills = useMemo(
    () =>
      initialCpus.filter(
        (c) => !selectedSlugs.includes(c.slug) && POPULAR_CPU_SLUGS.includes(c.slug)
      ),
    [initialCpus, selectedSlugs]
  );

  const highestSingleThread = Math.max(0, ...selectedCpus.map((c) => c.benchmarks?.threadMark || 0));
  const highestMultiThread = Math.max(0, ...selectedCpus.map((c) => c.benchmarks?.cpuMark || 0));

  const cpuVerdict = useMemo(() => {
    if (selectedCpus.length < 2) return null;
    const maxMulti = Math.max(1, ...selectedCpus.map((c) => c.benchmarks?.cpuMark || 0));
    const maxSingle = Math.max(1, ...selectedCpus.map((c) => c.benchmarks?.threadMark || 0));
    const maxPrice = Math.max(1, ...selectedCpus.map((c) => c.currentLowestPriceINR || 1));

    const scored = selectedCpus.map((c) => {
      const multiNorm = (c.benchmarks?.cpuMark || 0) / maxMulti;
      const singleNorm = (c.benchmarks?.threadMark || 0) / maxSingle;
      const valueRatio = (c.benchmarks?.cpuMark || 0) / Math.max(1, c.currentLowestPriceINR);
      const x3dBonus = (c.cpuSpecs?.l3CacheMB || 0) >= 96 ? 0.08 : 0;
      const overall =
        multiNorm * 0.45 +
        singleNorm * 0.45 +
        x3dBonus +
        (1 - (c.currentLowestPriceINR || maxPrice) / maxPrice) * 0.1;
      return { cpu: c, overall, multiNorm, singleNorm, valueRatio };
    });

    const bestOverall = [...scored].sort((a, b) => b.overall - a.overall)[0].cpu;
    const bestGaming = [...scored].sort((a, b) => {
      const aScore = a.singleNorm + ((a.cpu.cpuSpecs?.l3CacheMB || 0) >= 96 ? 0.12 : 0);
      const bScore = b.singleNorm + ((b.cpu.cpuSpecs?.l3CacheMB || 0) >= 96 ? 0.12 : 0);
      return bScore - aScore;
    })[0].cpu;
    const bestValue = [...scored].sort((a, b) => b.valueRatio - a.valueRatio)[0].cpu;

    return { bestOverall, bestGaming, bestValue };
  }, [selectedCpus]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        align="center"
        kicker="CPU COMPARATOR"
        badge={`${totalIndexedCount.toLocaleString()} CPUS INDEXED`}
        badgeVariant="cyan"
        title="CPU Comparator"
        description="Side-By-Side Cores, Clocks, Cache Hierarchies, TDP Limits, And Benchmarks."
      />

      <CompareToolbar
        itemLabel="CPU"
        items={initialCpus}
        totalCount={totalIndexedCount}
        quickPicks={quickAddPills}
        selectedSlugs={selectedSlugs}
        onAddSlug={handleAddCpu}
        onRemoteSearch={remoteSearchCpus}
        onSelectRemoteItem={handleSelectRemoteItem}
        getSubMeta={(cpu) =>
          `${cpu.cpuSpecs?.totalCores || 0}C/${cpu.cpuSpecs?.threads || 0}T • ${cpu.cpuSpecs?.basePowerTDPWatts || 65}W`
        }
      />

      {selectedCpus.length === 0 ? (
        <div className="max-w-xl mx-auto p-8 rounded-2xl liquid-glass text-center space-y-2">
          <p className="text-sm font-sans text-ink-secondary">
            Search And Select Up To 4 CPUs Above To Compare Them Side By Side.
          </p>
        </div>
      ) : (
        <>
          <div className="md:hidden space-y-4 mb-6">
            {selectedCpus.map((cpu) => {
              const isLaptop = cpu.cpuSpecs?.isLaptopCPU || cpu.category === 'laptop-cpus';
              const isWinner = cpuVerdict?.bestOverall.slug === cpu.slug;
              return (
                <div
                  key={cpu.id}
                  className={`rounded-2xl liquid-glass-card p-4 space-y-3 ${isWinner ? 'border border-[#00ff88]/40' : ''}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-mono text-[#38bdf8]">{cpu.brandId.toUpperCase()}</span>
                        <span className="text-xs font-mono text-ink-muted">{isLaptop ? 'Laptop CPU' : 'Desktop CPU'}</span>
                        {isWinner && <span className="text-[10px] font-mono font-bold text-[#00ff88]">★ BEST</span>}
                      </div>
                      <h3 className="font-display font-bold text-base text-ink-primary">{cpu.name}</h3>
                      <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted mt-1">Estimated Market Price</div>
                      <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums">
                        {formatProductPriceRangeINR(cpu)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveCpu(cpu.slug)}
                      className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 flex items-center justify-center text-ink-muted hover:text-red-400 shrink-0"
                      title="Remove CPU"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs py-2.5 px-3 rounded-xl bg-white/[0.03] border border-border-subtle/50">
                    <div>
                      <div className="text-ink-muted font-sans">Cores / Threads</div>
                      <div className="font-mono font-semibold text-[#00ff88]">
                        {cpu.cpuSpecs?.totalCores ?? '—'}C / {cpu.cpuSpecs?.threads ?? '—'}T
                      </div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">Boost / TDP</div>
                      <div className="font-mono font-semibold text-ink-primary">
                        {cpu.cpuSpecs?.maxBoostClockGHz ?? '—'} GHz • {cpu.cpuSpecs?.basePowerTDPWatts ?? '—'}W
                      </div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">L3 Cache</div>
                      <div className="font-mono font-semibold text-[#38bdf8]">
                        {cpu.cpuSpecs?.l3CacheMB ? `${cpu.cpuSpecs.l3CacheMB} MB` : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-ink-muted font-sans">PassMark 1T / MT</div>
                      <div className="font-mono font-semibold text-ink-primary">
                        {cpu.benchmarks?.threadMark ? `${cpu.benchmarks.threadMark.toLocaleString()}` : '—'} /{' '}
                        {cpu.benchmarks?.cpuMark ? `${cpu.benchmarks.cpuMark.toLocaleString()}` : '—'}
                      </div>
                    </div>
                    {showAllSpecs && (
                      <>
                        <div>
                          <div className="text-ink-muted font-sans">Architecture</div>
                          <div className="font-mono font-semibold text-ink-primary truncate">{cpu.cpuSpecs?.architecture || '—'}</div>
                        </div>
                        <div>
                          <div className="text-ink-muted font-sans">Socket / Memory</div>
                          <div className="font-mono font-semibold text-ink-primary truncate">{cpu.cpuSpecs?.socket || '—'}</div>
                        </div>
                        <div>
                          <div className="text-ink-muted font-sans">Cinebench R23</div>
                          <div className="font-mono font-semibold text-ink-primary">
                            {cpu.benchmarks?.cinebenchR23SingleCore && cpu.benchmarks?.cinebenchR23MultiCore
                              ? `${cpu.benchmarks.cinebenchR23SingleCore} / ${cpu.benchmarks.cinebenchR23MultiCore}`
                              : '—'}
                          </div>
                        </div>
                        <div>
                          <div className="text-ink-muted font-sans">Geekbench 6</div>
                          <div className="font-mono font-semibold text-ink-primary">
                            {cpu.benchmarks?.geekbench6SingleCore && cpu.benchmarks?.geekbench6MultiCore
                              ? `${cpu.benchmarks.geekbench6SingleCore} / ${cpu.benchmarks.geekbench6MultiCore}`
                              : '—'}
                          </div>
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/product/${cpu.slug}`}
                      className="flex-1 py-2 rounded-full bg-white/[0.04] text-xs font-sans font-medium text-ink-primary text-center hover:text-[#00ff88]"
                    >
                      View Specs
                    </Link>
                    <Link
                      href={`/advisor?q=${encodeURIComponent(`Compare ${cpu.name} architecture, IPC, and performance value in the Indian market.`)}`}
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
                minWidth: `${200 + selectedCpus.length * 250}px`,
                gridTemplateColumns: `200px repeat(${selectedCpus.length}, minmax(230px, 1fr))`,
              }}
            >
              <div className="space-y-4 pt-[196px] font-mono text-xs text-ink-secondary">
                <div className="h-10 flex items-center border-b border-border-subtle">Architecture &amp; Node</div>
                <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#00ff88]">Total Cores &amp; Threads</div>
                <div className="h-10 flex items-center border-b border-border-subtle">Base / Boost Clock</div>
                <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#38bdf8]">L3 Cache Hierarchy</div>
                <div className="h-10 flex items-center border-b border-border-subtle text-amber-400 font-bold">Power Limit (TDP / MTP)</div>
                <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#00ff88]">PassMark Multi-Thread</div>
                {showAllSpecs && (
                  <>
                    <div className="h-10 flex items-center border-b border-border-subtle">Device Category</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Core Topology (P / E)</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Integrated GPU</div>
                    <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#a855f7]">AI NPU Acceleration</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Memory Architecture</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Platform &amp; Socket</div>
                    <div className="h-10 flex items-center border-b border-border-subtle font-bold text-[#38bdf8]">PassMark Single-Thread</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Cinebench R23 (1T / MT)</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Geekbench 6 (1T / MT)</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Estimated Market Price</div>
                    <div className="h-10 flex items-center border-b border-border-subtle">Silicon Advisor</div>
                  </>
                )}
              </div>

              {selectedCpus.map((cpu) => {
                const isLaptop = cpu.cpuSpecs?.isLaptopCPU || cpu.category === 'laptop-cpus';
                const npuTops = cpu.cpuSpecs?.npuTOPS || 0;
                const pCores = cpu.cpuSpecs?.performanceCores;
                const eCores = cpu.cpuSpecs?.efficiencyCores;
                const hasHybrid = pCores !== undefined && eCores !== undefined && eCores > 0;

                return (
                  <div key={cpu.id} className="rounded-2xl liquid-glass-card p-5 relative flex flex-col min-w-0">
                    <div className="space-y-2 h-40 mb-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs font-mono text-[#38bdf8] uppercase tracking-wider truncate">
                            {cpu.brandId.toUpperCase()}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                              isLaptop
                                ? 'bg-amber-500/15 border border-amber-500/30 text-amber-400'
                                : 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-400'
                            }`}
                          >
                            {isLaptop ? 'LAPTOP CPU' : 'DESKTOP CPU'}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveCpu(cpu.slug)}
                          className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 hover:bg-red-400/10 flex items-center justify-center text-ink-muted hover:text-red-400 transition-all cursor-pointer shrink-0"
                          title="Remove CPU From Comparator"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h3 className="font-display font-bold text-base text-ink-primary line-clamp-2" title={cpu.name}>
                        {cpu.name}
                      </h3>
                      <div className="text-xs font-mono text-ink-muted truncate">SKU: {cpu.modelNumber}</div>
                      <div>
                        <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">Estimated Market Price</div>
                        <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums truncate">
                          {formatProductPriceRangeINR(cpu)}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 font-mono text-xs min-w-0">
                      <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                        <span className="truncate">
                          {cpu.cpuSpecs?.architecture || '—'} ({cpu.cpuSpecs?.manufacturingProcess || '—'})
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-[#00ff88] font-bold min-w-0">
                        <span className="truncate">
                          {cpu.cpuSpecs?.totalCores ?? '—'} Cores / {cpu.cpuSpecs?.threads ?? '—'} Threads
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                        <span className="truncate">
                          {cpu.cpuSpecs?.baseClockGHz ?? '—'} GHz / {cpu.cpuSpecs?.maxBoostClockGHz ?? '—'} GHz
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-[#38bdf8] font-bold min-w-0">
                        <span className="truncate">
                          {cpu.cpuSpecs?.l3CacheMB ? `${cpu.cpuSpecs.l3CacheMB} MB L3 Cache` : 'Not Available'}
                        </span>
                      </div>

                      <div className="h-10 flex items-center border-b border-border-subtle text-amber-400 font-bold min-w-0">
                        <span className="truncate">
                          {cpu.cpuSpecs?.basePowerTDPWatts ?? '—'}W Base{' '}
                          {cpu.cpuSpecs?.maxTurboPowerWatts ? `/ ${cpu.cpuSpecs.maxTurboPowerWatts}W Boost` : ''}
                        </span>
                      </div>

                      <div className="h-10 flex items-center justify-between gap-2 border-b border-border-subtle text-[#00ff88] font-bold min-w-0">
                        <span className="truncate">
                          {cpu.benchmarks?.cpuMark ? `${cpu.benchmarks.cpuMark.toLocaleString()} pts` : 'Not Available'}
                        </span>
                        {selectedCpus.length > 1 && cpu.benchmarks?.cpuMark === highestMultiThread && highestMultiThread > 0 && (
                          <span className="px-1.5 py-0.5 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#00ff88] text-[9px] font-bold shrink-0">
                            LEADER
                          </span>
                        )}
                      </div>

                      {showAllSpecs && (
                        <>
                          <div className="h-10 flex items-center border-b border-border-subtle font-bold min-w-0">
                            <span className={`truncate ${isLaptop ? 'text-amber-400' : 'text-indigo-400'}`}>
                              {isLaptop ? 'Mobile / Laptop Silicon' : 'Socketed Desktop Silicon'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary min-w-0">
                            <span className="truncate">
                              {hasHybrid ? `${pCores}P + ${eCores}E Cores` : `${cpu.cpuSpecs?.totalCores ?? '—'} Symmetrical Cores`}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary min-w-0" title={cpu.cpuSpecs?.integratedGraphics}>
                            <span className="truncate">{cpu.cpuSpecs?.integratedGraphics || 'None / Discrete Required'}</span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle font-bold min-w-0">
                            {npuTops > 0 ? (
                              <span className="text-[#a855f7] flex items-center gap-1 truncate">
                                <Bot className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{npuTops} TOPS ({cpu.cpuSpecs?.npuName || 'NPU'})</span>
                              </span>
                            ) : (
                              <span className="text-ink-muted truncate">No Dedicated NPU</span>
                            )}
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-secondary min-w-0" title={cpu.cpuSpecs?.memorySupport}>
                            <span className="truncate">{cpu.cpuSpecs?.memorySupport || 'Not available'}</span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">{cpu.cpuSpecs?.socket || 'Not available'}</span>
                          </div>

                          <div className="h-10 flex items-center justify-between gap-2 border-b border-border-subtle text-[#38bdf8] font-bold min-w-0">
                            <span className="truncate">
                              {cpu.benchmarks?.threadMark ? `${cpu.benchmarks.threadMark.toLocaleString()} pts` : 'Not Available'}
                            </span>
                            {selectedCpus.length > 1 && cpu.benchmarks?.threadMark === highestSingleThread && highestSingleThread > 0 && (
                              <span className="px-1.5 py-0.5 rounded-full bg-[#38bdf8]/20 border border-[#38bdf8]/40 text-[#38bdf8] text-[9px] font-bold shrink-0">
                                LEADER
                              </span>
                            )}
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {cpu.benchmarks?.cinebenchR23SingleCore && cpu.benchmarks?.cinebenchR23MultiCore
                                ? `${cpu.benchmarks.cinebenchR23SingleCore} / ${cpu.benchmarks.cinebenchR23MultiCore}`
                                : 'Not Available'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary min-w-0">
                            <span className="truncate">
                              {cpu.benchmarks?.geekbench6SingleCore && cpu.benchmarks?.geekbench6MultiCore
                                ? `${cpu.benchmarks.geekbench6SingleCore} / ${cpu.benchmarks.geekbench6MultiCore}`
                                : 'Not Available'}
                            </span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle text-ink-primary font-bold min-w-0">
                            <span className="truncate tabular-nums">{formatProductPriceRangeINR(cpu)}</span>
                          </div>

                          <div className="h-10 flex items-center border-b border-border-subtle">
                            <Link
                              href={`/advisor?q=${encodeURIComponent(`Compare ${cpu.name} architecture, IPC, and performance value in the Indian market.`)}`}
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
                        href={`/product/${cpu.slug}`}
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

          {cpuVerdict && (
            <div className="mt-4 p-4 sm:p-5 rounded-2xl liquid-glass border border-[#00ff88]/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-semibold text-[#00ff88]">COMPARISON VERDICT</div>
                <h3 className="text-base sm:text-lg font-display font-bold text-ink-primary">
                  Best Overall: <span className="text-[#00ff88]">{cpuVerdict.bestOverall.name}</span>
                </h3>
                <p className="text-xs sm:text-sm font-sans text-ink-secondary">
                  Leads The Combined Single-Thread, Multi-Core, And Cache Telemetry ({formatProductPriceRangeINR(cpuVerdict.bestOverall)}).
                  {cpuVerdict.bestGaming.slug !== cpuVerdict.bestOverall.slug && ` Best for gaming/1T: ${cpuVerdict.bestGaming.name}.`}
                  {cpuVerdict.bestValue.slug !== cpuVerdict.bestOverall.slug && ` Best value per ₹: ${cpuVerdict.bestValue.name}.`}
                </p>
              </div>
              <Link
                href={`/product/${cpuVerdict.bestOverall.slug}`}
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

export function CpuCompareClient({
  initialCpus,
  totalIndexedCount,
}: {
  initialCpus: ProductComplete[];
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
      <CpuCompareContent initialCpus={initialCpus} totalIndexedCount={totalIndexedCount} />
    </Suspense>
  );
}
