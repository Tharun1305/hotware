'use client';

import React, { Suspense, useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { X, Sparkles, ArrowRight, ChevronDown, SlidersHorizontal } from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatCurrencyINR, formatProductPriceRangeINR } from '@/lib/formatters';
import { SkeletonTable } from '@/components/ui/loading/Skeletons';
import { PageHeader } from '@/components/design-system';
import { CompareToolbar, buildCompareUrl } from '@/components/compare/CompareToolbar';

interface SpecRowDef {
  id: string;
  label: string;
  extended?: boolean;
  highlightClass?: string;
  getValue: (p: ProductComplete) => string;
}

function getPhoneRows(): SpecRowDef[] {
  return [
    {
      id: 'year-series',
      label: 'Launch Year & Series',
      getValue: (p) =>
        p.smartphoneSpecs
          ? `${p.smartphoneSpecs.releaseYear} • ${p.smartphoneSpecs.series}`
          : '—',
    },
    {
      id: 'chipset',
      label: 'Chipset / SoC',
      highlightClass: 'text-[#00ff88] font-bold',
      getValue: (p) => p.smartphoneSpecs?.chipset || '—',
    },
    {
      id: 'display',
      label: 'Display Panel & Size',
      highlightClass: 'text-[#38bdf8] font-bold',
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        const sz = sm.displaySizeInches ? `${sm.displaySizeInches}" ` : '';
        return `${sz}${sm.displayType}`.trim();
      },
    },
    {
      id: 'resolution-hz',
      label: 'Resolution / ppi / Refresh',
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        const ppi = sm.ppi ? ` • ${sm.ppi} ppi` : '';
        const hz = sm.refreshRateHz ? ` • ${sm.refreshRateHz}Hz` : '';
        return `${sm.resolution}${ppi}${hz}`;
      },
    },
    {
      id: 'ram',
      label: 'RAM Configurations',
      getValue: (p) => p.smartphoneSpecs?.ramOptions.join(' / ') || '—',
    },
    {
      id: 'storage',
      label: 'Internal Storage',
      getValue: (p) => p.smartphoneSpecs?.storageOptions.join(' / ') || '—',
    },
    {
      id: 'rear-cam',
      label: 'Rear Cameras',
      getValue: (p) => p.smartphoneSpecs?.rearCamera || '—',
    },
    {
      id: 'front-cam',
      label: 'Front Camera',
      getValue: (p) => p.smartphoneSpecs?.frontCamera || '—',
    },
    {
      id: 'video',
      label: 'Video Recording',
      getValue: (p) => p.smartphoneSpecs?.videoRecording || '—',
    },
    {
      id: 'battery',
      label: 'Battery & Wired Charging',
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        return `${sm.batteryNote} • ${sm.wiredCharging}`;
      },
    },
    {
      id: 'wireless-port',
      label: 'Wireless Charging & Port',
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        return `${sm.connector} • ${sm.wirelessCharging}`;
      },
    },
    {
      id: 'os',
      label: 'OS (Launch -> Latest)',
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        return `${sm.osAtLaunch} -> ${sm.latestSupportedOs}`;
      },
    },
    {
      id: 'price',
      label: 'Estimated Market Price',
      highlightClass: 'text-[#00ff88] font-bold',
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        const range = formatProductPriceRangeINR(p);
        if (range === 'Estimate Pending' && sm?.launchPriceIntl) {
          return sm.launchPriceIntl;
        }
        return range;
      },
    },
    {
      id: 'cpu-arch',
      label: 'CPU Architecture & Cores',
      extended: true,
      getValue: (p) =>
        p.smartphoneSpecs
          ? `${p.smartphoneSpecs.cpuCores} (${p.smartphoneSpecs.cpuArchitecture})`
          : '—',
    },
    {
      id: 'gpu',
      label: 'GPU Graphics',
      extended: true,
      getValue: (p) => p.smartphoneSpecs?.gpu || '—',
    },
    {
      id: 'build-ip',
      label: 'Build & IP Rating',
      extended: true,
      getValue: (p) =>
        p.smartphoneSpecs
          ? `${p.smartphoneSpecs.ipRating} • ${p.smartphoneSpecs.buildMaterials}`
          : '—',
    },
    {
      id: 'dims-weight',
      label: 'Dimensions & Weight',
      extended: true,
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        const wt = sm.weightGrams ? `${sm.weightGrams} g` : 'Weight not confirmed';
        return `${sm.dimensions} • ${wt}`;
      },
    },
    {
      id: 'biometrics',
      label: 'Biometric Security',
      extended: true,
      getValue: (p) => p.smartphoneSpecs?.biometrics || '—',
    },
    {
      id: 'connectivity',
      label: 'Cellular / Wi-Fi / BT / NFC',
      extended: true,
      getValue: (p) => {
        const c = p.smartphoneSpecs?.connectivity;
        if (!c) return '—';
        return `${c.cellular} • ${c.wifi} • ${c.bluetooth} • NFC: ${c.nfc}`;
      },
    },
    {
      id: 'launch-ref',
      label: 'Official Launch Price Ref',
      extended: true,
      getValue: (p) => {
        const sm = p.smartphoneSpecs;
        if (!sm) return '—';
        const india = sm.launchPriceIndiaINR
          ? `India ${formatCurrencyINR(sm.launchPriceIndiaINR)}`
          : 'India N/A';
        return `${india} (${sm.launchPriceIntl})`;
      },
    },
  ];
}

function SmartphoneCompareContent({
  initialPhones,
  totalIndexedCount,
}: {
  initialPhones: ProductComplete[];
  totalIndexedCount: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [phonesBySlug, setPhonesBySlug] = useState<Record<string, ProductComplete>>(() => {
    const map: Record<string, ProductComplete> = {};
    for (const p of initialPhones) {
      map[p.slug] = p;
    }
    return map;
  });
  const [showAllSpecs, setShowAllSpecs] = useState(false);
  const [differencesOnly, setDifferencesOnly] = useState(false);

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
    const missing = uniqueSlugs.filter((slug) => !phonesBySlug[slug]);
    if (missing.length === 0) return;

    let cancelled = false;
    fetch(`/api/products?slugs=${encodeURIComponent(missing.join(','))}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.products?.length) {
          setPhonesBySlug((prev) => {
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
  }, [uniqueSlugs, phonesBySlug]);

  const selectedPhones = uniqueSlugs
    .map((slug) => phonesBySlug[slug])
    .filter((p): p is ProductComplete => Boolean(p));
  const selectedSlugs = selectedPhones.map((p) => p.slug);

  const handleAddPhone = (slug: string) => {
    if (selectedSlugs.includes(slug) || selectedSlugs.length >= 4) return;
    router.push(buildCompareUrl('/compare/smartphone', [...selectedSlugs, slug]), { scroll: false });
  };

  const handleRemovePhone = (slugToRemove: string) => {
    const remaining = selectedSlugs.filter((s) => s !== slugToRemove);
    router.push(
      remaining.length === 0 ? '/compare/smartphone' : buildCompareUrl('/compare/smartphone', remaining),
      { scroll: false }
    );
  };

  const handleRemoteSearch = useCallback(async (q: string) => {
    const res = await fetch(`/api/products?category=smartphones&q=${encodeURIComponent(q)}&limit=25`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || []) as ProductComplete[];
  }, []);

  const handleSelectRemoteItem = useCallback((item: ProductComplete) => {
    setPhonesBySlug((prev) => ({ ...prev, [item.slug]: item }));
  }, []);

  const quickAddPhones = initialPhones.filter((p) => !selectedSlugs.includes(p.slug));
  const allRows = useMemo(() => getPhoneRows(), []);

  const rowDiffMap = useMemo(() => {
    const diff: Record<string, boolean> = {};
    if (selectedPhones.length < 2) return diff;
    for (const row of allRows) {
      const vals = selectedPhones.map((p) => row.getValue(p));
      diff[row.id] = new Set(vals).size > 1;
    }
    return diff;
  }, [selectedPhones, allRows]);

  const visibleRows = useMemo(() => {
    return allRows.filter((row) => {
      if (!showAllSpecs && row.extended) return false;
      if (differencesOnly && selectedPhones.length >= 2 && !rowDiffMap[row.id]) return false;
      return true;
    });
  }, [allRows, showAllSpecs, differencesOnly, selectedPhones.length, rowDiffMap]);

  const phoneVerdict = useMemo(() => {
    if (selectedPhones.length < 2) return null;
    const newest = [...selectedPhones].sort(
      (a, b) => (b.smartphoneSpecs?.releaseYear || 0) - (a.smartphoneSpecs?.releaseYear || 0)
    )[0];
    const biggestBattery = [...selectedPhones].sort(
      (a, b) => (b.smartphoneSpecs?.batteryMah || 0) - (a.smartphoneSpecs?.batteryMah || 0)
    )[0];
    const fastestScreen = [...selectedPhones].sort(
      (a, b) => (b.smartphoneSpecs?.refreshRateHz || 0) - (a.smartphoneSpecs?.refreshRateHz || 0)
    )[0];
    return { newest, biggestBattery, fastestScreen };
  }, [selectedPhones]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        align="center"
        kicker="SMARTPHONE SPEC COMPARATOR"
        badge={`${totalIndexedCount.toLocaleString()} SMARTPHONES INDEXED`}
        badgeVariant="cyan"
        title="Mobile Phone Comparator"
        description="Side-By-Side Comparison Across Apple iPhones (2007–2026) And India Android Devices — Chipset, Display, Cameras, Battery, And Charging."
      />

      <CompareToolbar
        itemLabel="Smartphone"
        items={initialPhones}
        quickPicks={quickAddPhones}
        selectedSlugs={selectedSlugs}
        onAddSlug={handleAddPhone}
        totalCount={totalIndexedCount}
        onRemoteSearch={handleRemoteSearch}
        onSelectRemoteItem={handleSelectRemoteItem}
        getSubMeta={(phone) =>
          `${phone.smartphoneSpecs?.chipset || 'SoC'} • ${phone.smartphoneSpecs?.releaseYear || ''}`
        }
      />

      {selectedPhones.length >= 2 && (
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-6">
          <button
            type="button"
            onClick={() => setDifferencesOnly((prev) => !prev)}
            className={`px-4 py-2 rounded-full border text-xs font-mono inline-flex items-center gap-2 transition-all cursor-pointer ${
              differencesOnly
                ? 'bg-purple-500/20 border-purple-400/50 text-purple-300 shadow-[0_0_14px_rgba(168,85,247,0.2)]'
                : 'bg-white/[0.04] border-white/10 text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{differencesOnly ? 'Showing Differences Only' : 'Highlight & Filter Differences'}</span>
          </button>
        </div>
      )}

      {selectedPhones.length === 0 ? (
        <div className="max-w-xl mx-auto p-8 rounded-2xl liquid-glass text-center space-y-2">
          <p className="text-sm font-sans text-ink-secondary">
            Search And Select Up To 4 Smartphones Above (iPhone 2007–2026 Or India Android Models) To Compare Them Side By Side.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile stacked cards */}
          <div className="md:hidden space-y-4 mb-6">
            {selectedPhones.map((phone) => (
              <div key={phone.id} className="rounded-2xl liquid-glass-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-mono text-purple-400">
                        {phone.brandId.toUpperCase()} • {phone.smartphoneSpecs?.releaseYear}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-base text-ink-primary">{phone.name}</h3>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted mt-1">
                      Estimated Market Price
                    </div>
                    <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums">
                      {formatProductPriceRangeINR(phone) === 'Estimate Pending'
                        ? phone.smartphoneSpecs?.launchPriceIntl || 'Not confirmed'
                        : formatProductPriceRangeINR(phone)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemovePhone(phone.slug)}
                    className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 flex items-center justify-center text-ink-muted hover:text-red-400 shrink-0"
                    title="Remove Smartphone"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2 text-xs py-2.5 px-3 rounded-xl bg-white/[0.03] border border-border-subtle/50">
                  {visibleRows.map((row) => {
                    const hasDiff = Boolean(rowDiffMap[row.id]);
                    return (
                      <div
                        key={row.id}
                        className={`flex items-start justify-between gap-3 py-1 border-b border-border-subtle/40 last:border-b-0 ${
                          hasDiff ? 'bg-purple-500/[0.05] -mx-1 px-1 rounded' : ''
                        }`}
                      >
                        <span className="text-ink-muted font-sans shrink-0">
                          {row.label}
                          {hasDiff ? ' •' : ''}
                        </span>
                        <span className={`font-mono text-right ${row.highlightClass || 'text-ink-primary'}`}>
                          {row.getValue(phone)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Link
                    href={`/product/${phone.slug}`}
                    className="flex-1 py-2 rounded-full bg-white/[0.04] text-xs font-sans font-medium text-ink-primary text-center hover:text-[#00ff88]"
                  >
                    View Specs
                  </Link>
                  <Link
                    href={`/advisor?q=${encodeURIComponent(`Compare and analyze ${phone.name} (${phone.smartphoneSpecs?.chipset}, ${phone.smartphoneSpecs?.batteryNote}).`)}`}
                    className="py-2 px-3.5 rounded-full bg-[#00ff88]/10 text-[#00ff88] text-xs font-sans font-medium inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Ask AI</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop matrix */}
          <div className="hidden md:block w-full max-w-full overflow-x-auto pb-4 scrollbar-thin">
            <div
              className="grid gap-4"
              style={{
                minWidth: `${220 + selectedPhones.length * 255}px`,
                gridTemplateColumns: `220px repeat(${selectedPhones.length}, minmax(240px, 1fr))`,
              }}
            >
              {/* Left Row Header Column */}
              <div className="space-y-2 pt-[180px] font-mono text-xs text-ink-secondary">
                {visibleRows.map((row) => {
                  const hasDiff = Boolean(rowDiffMap[row.id]);
                  return (
                    <div
                      key={row.id}
                      className={`min-h-[48px] py-2 flex items-center justify-between gap-2 border-b border-border-subtle ${
                        row.highlightClass || ''
                      }`}
                    >
                      <span>{row.label}</span>
                      {hasDiff && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0"
                          title="Differs Across Compared Models"
                        />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Smartphone Columns */}
              {selectedPhones.map((phone) => (
                <div key={phone.id} className="rounded-2xl liquid-glass-card p-5 relative flex flex-col min-w-0">
                  <div className="space-y-2 h-36 mb-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono text-purple-400 uppercase tracking-wider truncate">
                        {phone.brandId.toUpperCase()} • {phone.smartphoneSpecs?.releaseYear}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemovePhone(phone.slug)}
                        className="w-7 h-7 rounded-full border border-transparent hover:border-red-400/45 hover:bg-red-400/10 flex items-center justify-center text-ink-muted hover:text-red-400 transition-all cursor-pointer shrink-0"
                        title="Remove Smartphone From Comparator"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h3 className="font-display font-bold text-base text-ink-primary line-clamp-2" title={phone.name}>
                      {phone.name}
                    </h3>
                    <div className="text-xs font-mono text-ink-muted truncate">
                      {phone.smartphoneSpecs?.series || 'Standard'} • {phone.smartphoneSpecs?.chipset}
                    </div>
                    <div>
                      <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">
                        Estimated Market Price
                      </div>
                      <div className="text-sm font-mono font-bold text-[#00ff88] tabular-nums truncate">
                        {formatProductPriceRangeINR(phone) === 'Estimate Pending'
                          ? phone.smartphoneSpecs?.launchPriceIntl || 'Not confirmed'
                          : formatProductPriceRangeINR(phone)}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 font-mono text-xs min-w-0">
                    {visibleRows.map((row) => {
                      const val = row.getValue(phone);
                      const hasDiff = Boolean(rowDiffMap[row.id]);
                      return (
                        <div
                          key={row.id}
                          title={val}
                          className={`min-h-[48px] py-2 px-1.5 -mx-1.5 rounded flex items-center border-b border-border-subtle min-w-0 ${
                            hasDiff ? 'bg-purple-500/[0.06]' : ''
                          } ${row.highlightClass || 'text-ink-primary'}`}
                        >
                          <span className="line-clamp-2 leading-snug">{val}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-4 space-y-2 mt-auto">
                    <Link
                      href={`/product/${phone.slug}`}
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
              <span>{showAllSpecs ? 'Less Technical Details' : 'All Technical Details (Arch, IP, Connectivity)'}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showAllSpecs ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {phoneVerdict && (
            <div className="mt-4 p-4 sm:p-5 rounded-2xl liquid-glass border border-purple-500/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-mono font-semibold text-purple-400">SPECIFICATION HIGHLIGHTS</div>
                <h3 className="text-base sm:text-lg font-display font-bold text-ink-primary">
                  Newest Silicon: <span className="text-[#00ff88]">{phoneVerdict.newest.name}</span>
                </h3>
                <p className="text-xs sm:text-sm font-sans text-ink-secondary">
                  Launched {phoneVerdict.newest.smartphoneSpecs?.releaseYear} With {phoneVerdict.newest.smartphoneSpecs?.chipset}.{' '}
                  {phoneVerdict.biggestBattery.smartphoneSpecs?.batteryMah
                    ? `Largest disclosed battery capacity: ${phoneVerdict.biggestBattery.name} (${phoneVerdict.biggestBattery.smartphoneSpecs.batteryMah} mAh). `
                    : ''}
                  {phoneVerdict.fastestScreen.smartphoneSpecs?.refreshRateHz
                    ? `Highest display refresh rate: ${phoneVerdict.fastestScreen.name} (${phoneVerdict.fastestScreen.smartphoneSpecs.refreshRateHz}Hz).`
                    : ''}
                </p>
              </div>
              <Link
                href={`/product/${phoneVerdict.newest.slug}`}
                className="px-4 py-2 rounded-full bg-[#00ff88]/10 border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/20 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] text-xs font-sans font-semibold text-[#00ff88] inline-flex items-center justify-center gap-1.5 shrink-0 transition-all"
              >
                <span>Inspect Model</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function SmartphoneCompareClient({
  initialPhones,
  totalIndexedCount,
}: {
  initialPhones: ProductComplete[];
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
      <SmartphoneCompareContent initialPhones={initialPhones} totalIndexedCount={totalIndexedCount} />
    </Suspense>
  );
}
