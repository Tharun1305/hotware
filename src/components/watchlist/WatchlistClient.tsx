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
import { useComparison } from '@/context/ComparisonContext';
import { PageHeader, EmptyState, Input, toast } from '@/components/design-system';
import { ScrollReveal } from '@/components/animation';

const DEFAULT_WATCHLIST_IDS = [
  'cpu-ryzen-7-7800x3d',
  'gpu-rtx-4070-super',
  'laptop-legion-pro-5-16irx9',
];

function formatCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    'desktop-cpus': 'Desktop CPUs',
    'laptop-cpus': 'Laptop CPUs',
    'desktop-gpus': 'Desktop GPUs',
    'laptop-gpus': 'Laptop GPUs',
    laptops: 'Laptops',
    smartphones: 'Smartphones',
    ram: 'RAM',
    ssd: 'SSD',
    ssds: 'SSDs',
    hdd: 'HDD',
    hdds: 'HDDs',
    motherboards: 'Motherboards',
    psu: 'Power Supplies',
    'power-supplies': 'Power Supplies',
    cooling: 'Cooling',
    monitors: 'Monitors',
    cases: 'PC Cases',
  };
  return (
    labels[category] ||
    category
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  );
}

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
  const [searchQuery, setSearchQuery] = useState('');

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

  const filteredWatchedProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return watchedProducts;
    return watchedProducts.filter(p => {
      const categoryLabel = formatCategoryLabel(p.category).toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.modelNumber && p.modelNumber.toLowerCase().includes(q)) ||
        p.brandId.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        categoryLabel.includes(q)
      );
    });
  }, [watchedProducts, searchQuery]);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        title="Watchlist"
        description="Track Saved Parts And Target Prices."
        searchBar={
          <div>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search Your Saved Watchlist..."
              aria-label="Search Your Saved Watchlist"
            />
            {watchedProducts.length > 0 && (
              <div className="mt-2 text-center text-[11px] font-mono text-ink-muted">
                {searchQuery.trim()
                  ? `Showing ${filteredWatchedProducts.length} Of ${watchedProducts.length} Saved ${watchedProducts.length === 1 ? 'Item' : 'Items'}`
                  : `${watchedProducts.length} Saved ${watchedProducts.length === 1 ? 'Item' : 'Items'} In Your Watchlist`}
              </div>
            )}
          </div>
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

      {filteredWatchedProducts.length > 0 && (
        <div className="md:hidden space-y-3 mb-6">
          {filteredWatchedProducts.map(p => {
            const bounds = resolveProductPriceBounds(p);
            const target = targetPrices[p.id] || bounds.min;
            const isDealReached = bounds.min <= target;
            const inDock = isInComparison(p.id);

            return (
              <div key={p.id} className="p-4 rounded-2xl liquid-glass-card space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs font-mono text-ink-muted mb-1">
                      <span className="text-[#38bdf8] whitespace-nowrap">{formatCategoryLabel(p.category)}</span>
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

                <div className="grid grid-cols-2 gap-3 items-center py-2.5 px-3 rounded-xl bg-subtle border border-border-subtle">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">Estimated Market Price</div>
                    <div className="text-sm font-mono font-bold text-ink-primary tabular-nums mt-0.5">
                      {formatProductPriceRangeINR(p)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted mb-1">Target Strike (₹)</div>
                    <input
                      type="number"
                      defaultValue={target}
                      onBlur={(e) => handleSetTarget(p.id, Number(e.target.value))}
                      className="w-full rounded-full border border-border-glass px-3 py-1.5 min-h-[34px] text-xs font-mono font-semibold text-center tabular-nums text-ink-primary bg-surface focus:outline-none focus:border-[#00ff88]/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  {isDealReached ? (
                    <span className="text-xs font-mono font-semibold text-signal-green flex items-center gap-1">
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

      {filteredWatchedProducts.length > 0 ? (
        <div className="hidden md:block rounded-2xl liquid-glass-elevated border border-border-glass shadow-glass-sm overflow-hidden mb-8">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-border-subtle bg-subtle text-ink-muted uppercase tracking-wider text-[11px]">
                  <th className="p-4 sm:px-6 whitespace-nowrap">Hardware SKU / Component</th>
                  <th className="p-4 whitespace-nowrap text-center">Category</th>
                  <th className="p-4 whitespace-nowrap">Estimated Market Price</th>
                  <th className="p-4 whitespace-nowrap text-center">Target Price</th>
                  <th className="p-4 whitespace-nowrap text-center">Status</th>
                  <th className="p-4 text-right sm:pr-6 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {filteredWatchedProducts.map(p => {
                  const bounds = resolveProductPriceBounds(p);
                  const target = targetPrices[p.id] || bounds.min;
                  const isDealReached = bounds.min <= target;
                  const inDock = isInComparison(p.id);

                  return (
                    <tr key={p.id} className="hover:bg-subtle transition-colors">
                      <td className="p-4 sm:px-6 align-middle">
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

                      <td className="p-4 align-middle text-center">
                        <span className="inline-flex items-center justify-center whitespace-nowrap px-3 py-1 rounded-full liquid-glass-pill text-[10px] font-mono font-semibold text-ink-secondary">
                          {formatCategoryLabel(p.category)}
                        </span>
                      </td>

                      <td className="p-4 align-middle font-bold text-ink-primary text-sm tabular-nums whitespace-nowrap">
                        {formatProductPriceRangeINR(p)}
                      </td>

                      <td className="p-4 align-middle text-center">
                        <div className="relative inline-flex items-center justify-center">
                          <span className="absolute left-3 text-ink-secondary font-bold pointer-events-none select-none z-10">₹</span>
                          <input
                            type="number"
                            defaultValue={target}
                            onBlur={(e) => handleSetTarget(p.id, Number(e.target.value))}
                            className="w-32 liquid-glass-pill px-6 py-1.5 min-h-[36px] text-xs font-mono font-semibold text-center tabular-nums text-ink-primary bg-surface focus:outline-none focus:border-[#00ff88]/60 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          />
                        </div>
                      </td>

                      <td className="p-4 align-middle text-center">
                        {isDealReached ? (
                          <span className="px-2.5 py-1 rounded-full bg-[#00ff88]/15 border border-[#00ff88]/30 text-signal-green text-[10px] font-bold inline-flex items-center gap-1 whitespace-nowrap">
                            <CheckCircle2 className="w-3 h-3" />
                            Target Met
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full liquid-glass-pill text-ink-muted text-[10px] inline-flex items-center gap-1 whitespace-nowrap">
                            <Bell className="w-3 h-3 text-[#38bdf8]" />
                            Watching For Drop
                          </span>
                        )}
                      </td>

                      <td className="p-4 align-middle text-right sm:pr-6">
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
      ) : watchedProducts.length > 0 ? (
        <div className="rounded-2xl liquid-glass-elevated border border-border-glass shadow-glass-sm overflow-hidden mb-8">
          <EmptyState
            icon={<Bookmark className="w-6 h-6 text-ink-muted" />}
            title="No Saved Items Match"
            description={`No Saved Watchlist Components Match "${searchQuery.trim()}".`}
            action={
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="inline-block px-4 py-2 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 hover:border-[#00ff88]/50 hover:bg-[#00ff88]/20 text-signal-green text-xs font-sans font-semibold transition-all cursor-pointer"
              >
                Clear Search
              </button>
            }
          />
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
