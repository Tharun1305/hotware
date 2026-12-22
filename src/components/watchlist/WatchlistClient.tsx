'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Bell,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatProductPriceRangeINR } from '@/lib/formatters';
import { resolveProductPriceBounds } from '@/lib/priceRange';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';
import { useComparison } from '@/context/ComparisonContext';
import { PageHeader, EmptyState, toast } from '@/components/design-system';
import { ScrollReveal } from '@/components/animation';

const DEFAULT_WATCHLIST_IDS = [
  'cpu-ryzen-7-7800x3d',
  'gpu-rtx-4070-super',
  'laptop-legion-pro-5-16irx9',
];

export function WatchlistClient({ initialProducts }: { initialProducts: ProductComplete[] }) {
  const [productsById, setProductsById] = useState<Record<string, ProductComplete>>(() => {
    const map: Record<string, ProductComplete> = {};
    for (const p of initialProducts) {
      map[p.id] = p;
    }
    return map;
  });

  const { addProduct, removeProduct, isInComparison } = useComparison();
  const [watchlistIds, setWatchlistIds] = useState<string[]>(DEFAULT_WATCHLIST_IDS);
  const [targetPrices, setTargetPrices] = useState<Record<string, number>>({
    'cpu-ryzen-7-7800x3d': 36000,
    'gpu-rtx-4070-super': 55000,
    'laptop-legion-pro-5-16irx9': 135000,
  });
  const [alertSuccess, setAlertSuccess] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('hotware_watchlist');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setWatchlistIds(parsed);
          const missing = parsed.filter((id: string) => !productsById[id]);
          if (missing.length > 0) {
            fetch(`/api/products?ids=${encodeURIComponent(missing.join(','))}`)
              .then((res) => (res.ok ? res.json() : null))
              .then((data) => {
                if (data?.products?.length) {
                  setProductsById((prev) => {
                    const next = { ...prev };
                    for (const p of data.products as ProductComplete[]) {
                      next[p.id] = p;
                    }
                    return next;
                  });
                }
              })
              .catch(() => {});
          }
        }
      } catch (e) {
        console.error(e);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRemove = (id: string) => {
    const p = productsById[id];
    const updated = watchlistIds.filter(item => item !== id);
    setWatchlistIds(updated);
    localStorage.setItem('hotware_watchlist', JSON.stringify(updated));
    toast.success('Removed From Watchlist', p ? p.name : undefined);
  };

  const handleSetTarget = (id: string, price: number) => {
    setTargetPrices(prev => ({ ...prev, [id]: price }));
    toast.success('Target Price Saved', `Alert Set For ₹${price.toLocaleString('en-IN')}`);
    setAlertSuccess(true);
    setTimeout(() => setAlertSuccess(false), 2500);
  };

  const watchedProducts = useMemo(
    () => watchlistIds.map(id => productsById[id]).filter(Boolean) as ProductComplete[],
    [watchlistIds, productsById]
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        kicker="SAVED HARDWARE & PRICE ALERTS"
        badge="PORTFOLIO TRACKER"
        badgeVariant="green"
        title="Tracked Hardware & Target Price Alerts"
        description="Monitor Shortlisted Components And Track Price Movements Across Authorized Indian Retailers."
        searchBar={
          <UniversalSearchBar placeholder="Search Hardware To Track Or Compare..." />
        }
      />

      {alertSuccess && (
        <ScrollReveal distance={10}>
          <div className="mb-6 p-3.5 bg-[#00ff88]/15 border border-[#00ff88]/40 rounded-full text-xs font-mono text-[#00ff88] flex items-center gap-2 px-5 animate-in fade-in shadow-sm">
            <CheckCircle2 className="w-4 h-4" />
            <span>Target Strike Price Saved Successfully. Price Alert Watcher Active.</span>
          </div>
        </ScrollReveal>
      )}

      {watchedProducts.length > 0 && (
        <div className="md:hidden space-y-3 mb-6">
          {watchedProducts.map(p => {
            const bounds = resolveProductPriceBounds(p);
            const target = targetPrices[p.id] || bounds.min;
            const isDealReached = bounds.min <= target;
            const inDock = isInComparison(p.id);

            return (
              <div key={p.id} className="p-4 rounded-2xl liquid-glass-card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono text-ink-muted mb-1">
                      <span className="uppercase text-[#38bdf8]">{p.category}</span>
                      <span>•</span>
                      <span className="truncate">{p.modelNumber}</span>
                    </div>
                    <Link
                      href={`/product/${p.slug}`}
                      className="font-display font-bold text-base text-ink-primary hover:text-[#00ff88] line-clamp-1 block"
                    >
                      {p.name}
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(p.id)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-ink-muted hover:text-red-400 shrink-0"
                    title="Remove From Watchlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 items-center py-2 px-3 rounded-xl bg-white/[0.03] border border-border-subtle/50">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">Estimated Market Price</div>
                    <div className="text-sm font-mono font-bold text-ink-primary tabular-nums mt-0.5">
                      {formatProductPriceRangeINR(p)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-sans text-ink-muted mb-1">Target Strike (₹)</div>
                    <input
                      type="number"
                      defaultValue={target}
                      onBlur={(e) => handleSetTarget(p.id, Number(e.target.value))}
                      className="w-full rounded-lg border border-border-glass px-2.5 py-1 text-xs font-mono text-ink-primary bg-surface/80 focus:outline-none focus:border-[#00ff88]/60"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  {isDealReached ? (
                    <span className="text-xs font-mono font-semibold text-[#00ff88] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Target Met
                    </span>
                  ) : (
                    <span className="text-xs font-mono text-ink-muted flex items-center gap-1">
                      <Bell className="w-3.5 h-3.5 text-[#38bdf8]" />
                      Watching
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      if (inDock) removeProduct(p.id);
                      else addProduct(p);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-sans font-medium transition-all ${
                      inDock
                        ? 'text-[#00ff88] font-semibold bg-[#00ff88]/10'
                        : 'bg-white/[0.04] text-ink-secondary hover:text-[#00ff88]'
                    }`}
                  >
                    {inDock ? 'Docked' : 'Compare'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {watchedProducts.length > 0 ? (
        <div className="hidden md:block rounded-2xl liquid-glass-elevated border border-border-glass shadow-glass-sm overflow-hidden mb-8">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-border-subtle bg-surface/50 text-ink-muted uppercase tracking-wider text-[11px]">
                  <th className="p-4 sm:px-6">Hardware SKU / Component</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Estimated Market Price</th>
                  <th className="p-4">Target Alert Strike Price</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right sm:pr-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {watchedProducts.map(p => {
                  const bounds = resolveProductPriceBounds(p);
                  const target = targetPrices[p.id] || bounds.min;
                  const isDealReached = bounds.min <= target;
                  const inDock = isInComparison(p.id);

                  return (
                    <tr key={p.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full liquid-glass-pill flex items-center justify-center text-[#00ff88] shrink-0">
                            <Bookmark className="w-4 h-4" />
                          </div>
                          <div>
                            <Link
                              href={`/product/${p.slug}`}
                              className="font-sans font-bold text-sm text-ink-primary hover:text-[#00ff88] transition-colors line-clamp-1 py-1 block"
                            >
                              {p.name}
                            </Link>
                            <div className="text-[10px] text-ink-muted mt-0.5">
                              SKU: {p.modelNumber}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="px-2.5 py-0.5 rounded-full liquid-glass-pill text-[10px] uppercase text-ink-secondary">
                          {p.category}
                        </span>
                      </td>

                      <td className="p-4 font-bold text-ink-primary text-sm tabular-nums whitespace-nowrap">
                        {formatProductPriceRangeINR(p)}
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="text-ink-secondary font-bold">₹</span>
                          <input
                            type="number"
                            defaultValue={target}
                            onBlur={(e) => handleSetTarget(p.id, Number(e.target.value))}
                            className="w-28 liquid-glass-pill px-3 py-1.5 min-h-[36px] text-xs font-mono text-ink-primary bg-surface/80 focus:outline-none focus:border-[#00ff88]/60"
                          />
                        </div>
                      </td>

                      <td className="p-4">
                        {isDealReached ? (
                          <span className="px-2.5 py-1 rounded-full bg-[#00ff88]/15 border border-[#00ff88]/30 text-[#00ff88] text-[10px] font-bold flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3 h-3" />
                            Target Met (Buy Now)
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full liquid-glass-pill text-ink-muted text-[10px] flex items-center gap-1 w-max">
                            <Bell className="w-3 h-3 text-[#38bdf8]" />
                            Watching For Drop
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right sm:pr-6">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (inDock) removeProduct(p.id);
                              else addProduct(p);
                            }}
                            className={`px-3.5 py-1.5 min-h-[36px] inline-flex items-center rounded-full text-xs transition-all cursor-pointer ${
                              inDock
                                ? 'bg-[#00ff88]/20 border border-[#00ff88]/40 text-[#00ff88]'
                                : 'liquid-glass-pill hover:border-[#00ff88]/40 text-ink-secondary hover:text-ink-primary'
                            }`}
                          >
                            {inDock ? 'Docked' : 'Compare'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleRemove(p.id)}
                            className="w-8 h-8 min-w-[32px] rounded-full liquid-glass-pill hover:border-red-500/40 flex items-center justify-center text-ink-muted hover:text-red-400 transition-colors cursor-pointer"
                            title="Remove From Watchlist"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl liquid-glass-elevated border border-border-glass shadow-glass-sm overflow-hidden mb-8">
          <EmptyState
            icon={<Bookmark className="w-6 h-6 text-ink-muted" />}
            title="Your Watchlist Is Empty"
            description='Search Any Component In The Catalog And Click "Watchlist" To Track Indian Price Movements And Set Strike Alerts.'
            action={
              <Link
                href="/explorer"
                className="inline-block px-4 py-2 rounded-full bg-[#00ff88]/10 border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/20 text-[#00ff88] text-xs font-sans font-semibold transition-all"
              >
                Browse Silicon Catalog
              </Link>
            }
          />
        </div>
      )}
    </div>
  );
}
