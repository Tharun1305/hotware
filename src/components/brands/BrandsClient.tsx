'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { Brand } from '@/types/hardware';
import { PageHeader, Input, EmptyState } from '@/components/design-system';

export interface BrandWithCount extends Brand {
  productCount: number;
}

function formatCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    cpus: 'CPUs',
    'desktop-cpus': 'Desktop CPUs',
    'laptop-cpus': 'Laptop CPUs',
    gpus: 'GPUs',
    'desktop-gpus': 'Desktop GPUs',
    'laptop-gpus': 'Laptop GPUs',
    laptops: 'Laptops',
    'desktop-pcs': 'Desktop PCs',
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
    'pc-cases': 'PC Cases',
    cases: 'PC Cases',
    keyboards: 'Keyboards',
    mice: 'Mice',
    headsets: 'Headsets',
    networking: 'Networking',
    peripherals: 'Peripherals',
  };
  return (
    labels[category] ||
    category
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  );
}

const INITIAL_VISIBLE = 6;
const LOAD_STEP = 12;

export function BrandsClient({ brands }: { brands: BrandWithCount[] }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);

  const filteredBrands = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return brands;
    return brands.filter((brand) => {
      const catText = brand.categories
        .map((c) => `${c} ${formatCategoryLabel(c)}`)
        .join(' ')
        .toLowerCase();
      return (
        brand.name.toLowerCase().includes(q) ||
        (brand.ticker && brand.ticker.toLowerCase().includes(q)) ||
        brand.originCountry.toLowerCase().includes(q) ||
        brand.overview.toLowerCase().includes(q) ||
        catText.includes(q)
      );
    });
  }, [brands, searchQuery]);

  const isSearching = searchQuery.trim().length > 0;
  const displayedBrands = isSearching
    ? filteredBrands
    : filteredBrands.slice(0, visibleCount);
  const hasMore = !isSearching && visibleCount < filteredBrands.length;
  const canHide = !isSearching && visibleCount > INITIAL_VISIBLE;
  const remainingCount = Math.max(0, filteredBrands.length - visibleCount);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        title="Brands"
        description="Browse Hardware Brands And Their Products."
        searchBar={
          <div>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search Brands By Name, Ticker, Or Category..."
              aria-label="Search Brands"
            />
            {searchQuery.trim() && (
              <div className="mt-2 text-center text-[11px] font-mono text-ink-muted">
                Showing {filteredBrands.length} Of {brands.length}{' '}
                {brands.length === 1 ? 'Manufacturer' : 'Manufacturers'}
              </div>
            )}
          </div>
        }
      />

      {filteredBrands.length > 0 ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {displayedBrands.map((brand) => (
            <div
              key={brand.id}
              className="hw-grid-card liquid-glass-card p-5 sm:p-6 rounded-2xl flex flex-col justify-between group h-full"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono mb-3">
                  <span className="text-ink-muted uppercase truncate pr-2">{brand.originCountry}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {brand.ticker && (
                      <span className="px-2.5 py-0.5 liquid-glass-pill text-[#38bdf8]">
                        {brand.ticker}
                      </span>
                    )}
                    <span className="text-ink-muted">Est. {brand.foundedYear}</span>
                  </div>
                </div>

                <Link
                  href={`/brands/${brand.slug}`}
                  className="text-lg sm:text-xl font-mono font-bold text-ink-primary group-hover:text-signal-green transition-colors block py-1 mb-2 cursor-pointer"
                >
                  {brand.name}
                </Link>

                <p className="text-xs font-sans text-ink-secondary leading-relaxed line-clamp-3">
                  {brand.overview}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {brand.categories.slice(0, 5).map((cat, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-0.5 text-[10px] font-mono liquid-glass-pill text-ink-secondary whitespace-nowrap"
                    >
                      {formatCategoryLabel(cat)}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-border-subtle flex items-center justify-between text-xs font-mono">
                <span className="text-ink-muted">
                  {brand.productCount} Tracked {brand.productCount === 1 ? 'Product' : 'Products'}
                </span>
                <Link
                  href={`/brands/${brand.slug}`}
                  className="text-[#38bdf8] group-hover:text-signal-green inline-flex items-center gap-1.5 py-2 px-2.5 min-h-[40px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Brand Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
            ))}
          </div>

          {!isSearching && (hasMore || canHide) && (
            <div className="pt-2 flex flex-col items-center gap-3">
              <div className="text-[11px] font-mono text-ink-muted tabular-nums">
                Showing {displayedBrands.length} Of {filteredBrands.length}{' '}
                {filteredBrands.length === 1 ? 'Manufacturer' : 'Manufacturers'}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {hasMore && (
                  <button
                    type="button"
                    onClick={() =>
                      setVisibleCount((prev) =>
                        Math.min(prev + LOAD_STEP, filteredBrands.length)
                      )
                    }
                    className="px-5 py-2.5 min-h-[42px] rounded-full bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-[#00ff88]/35 text-signal-green text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                    <span>Show More ({Math.min(LOAD_STEP, remainingCount)})</span>
                  </button>
                )}

                {hasMore && remainingCount > LOAD_STEP && (
                  <button
                    type="button"
                    onClick={() => setVisibleCount(filteredBrands.length)}
                    className="px-5 py-2.5 min-h-[42px] rounded-full liquid-glass-pill hover:border-border-active text-ink-secondary hover:text-ink-primary text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>Show All ({filteredBrands.length})</span>
                  </button>
                )}

                {canHide && (
                  <button
                    type="button"
                    onClick={() => {
                      setVisibleCount(INITIAL_VISIBLE);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="px-5 py-2.5 min-h-[42px] rounded-full liquid-glass-pill hover:border-border-active text-ink-secondary hover:text-ink-primary text-xs font-sans font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                    <span>Hide All</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl liquid-glass-elevated border border-border-glass shadow-glass-sm overflow-hidden">
          <EmptyState
            title="No Brands Match"
            description={`No Manufacturers Match "${searchQuery.trim()}". Try Searching By Brand Name, Stock Ticker, Country, Or Category.`}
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
      )}
    </div>
  );
}
