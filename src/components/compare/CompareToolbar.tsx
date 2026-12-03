'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatProductPriceRangeINR } from '@/lib/formatters';

/**
 * Builds a clean comparator query string preserving up to 4 selected slugs.
 */
export function buildCompareUrl(basePath: string, slugs: string[]): string {
  const params = new URLSearchParams();
  const slotKeys = ['left', 'right', 'third', 'fourth'] as const;
  slugs.slice(0, 4).forEach((slug, idx) => {
    params.set(slotKeys[idx], slug);
  });
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export interface CompareToolbarProps {
  /** Domain label (e.g. "CPU", "GPU", "Laptop") */
  itemLabel: string;
  /** Seed/local list of searchable hardware items in this domain */
  items: ProductComplete[];
  /** Curated quick-add items surfaced when focusing an empty query */
  quickPicks?: ProductComplete[];
  /** Currently active slugs in the matrix */
  selectedSlugs: string[];
  /** Maximum slots supported */
  maxSlots?: number;
  /** Callback when a user adds an item slug */
  onAddSlug: (slug: string) => void;
  /** Optional total indexed count shown in placeholder when using remote search */
  totalCount?: number;
  /** Optional server-side search handler to search full catalog without bundling JSON */
  onRemoteSearch?: (query: string) => Promise<ProductComplete[]>;
  /** Optional callback to merge remotely fetched product into parent cache before routing */
  onSelectRemoteItem?: (item: ProductComplete) => void;
  /** Short metadata string displayed next to each search match */
  getSubMeta?: (item: ProductComplete) => string;
}

/**
 * Neat centered inline search bar with live dropdown suggestions for adding
 * hardware models directly to the comparison matrix.
 */
export function CompareToolbar({
  itemLabel,
  items,
  quickPicks = [],
  selectedSlugs,
  maxSlots = 4,
  onAddSlug,
  totalCount,
  onRemoteSearch,
  onSelectRemoteItem,
  getSubMeta,
}: CompareToolbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [remoteResults, setRemoteResults] = useState<ProductComplete[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const isFull = selectedSlugs.length >= maxSlots;

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen]);

  // Remote catalog search when typing
  useEffect(() => {
    if (!isOpen || !onRemoteSearch) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setRemoteResults(null);
      setIsSearching(false);
      return;
    }

    let cancelled = false;
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await onRemoteSearch(trimmed);
        if (!cancelled) {
          setRemoteResults(res);
          setIsSearching(false);
        }
      } catch {
        if (!cancelled) setIsSearching(false);
      }
    }, 120);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isOpen, onRemoteSearch]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const seedPool = quickPicks.length > 0 ? quickPicks : items;
      return seedPool.filter((item) => !selectedSlugs.includes(item.slug)).slice(0, 10);
    }

    if (remoteResults) {
      return remoteResults.filter((item) => !selectedSlugs.includes(item.slug)).slice(0, 20);
    }

    const terms = q.split(/\s+/);
    return items
      .filter((item) => !selectedSlugs.includes(item.slug))
      .filter((item) => {
        const hay = `${item.name} ${item.modelNumber} ${item.brandId}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      })
      .slice(0, 20);
  }, [items, quickPicks, remoteResults, selectedSlugs, query]);

  const handleSelect = (item: ProductComplete) => {
    if (isFull) return;
    onSelectRemoteItem?.(item);
    onAddSlug(item.slug);
    setQuery('');
    setRemoteResults(null);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="w-full max-w-xl mx-auto mb-6 relative z-30">
      <div
        className={`flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-white/[0.04] border transition-all duration-200 ${
          isOpen
            ? 'border-[#00ff88]/55 shadow-[0_0_20px_rgba(0,255,136,0.16)] bg-white/[0.06]'
            : 'border-border-subtle hover:border-[#00ff88]/40'
        }`}
      >
        <Search className="w-4 h-4 text-[#00ff88] shrink-0" />
        <input
          type="text"
          value={query}
          disabled={isFull}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && filteredItems.length > 0) {
              e.preventDefault();
              handleSelect(filteredItems[0]);
            }
          }}
          placeholder={
            isFull
              ? `Maximum ${maxSlots} ${itemLabel.toLowerCase()}s selected — remove one to swap`
              : `Search ${(totalCount ?? items.length).toLocaleString()} ${itemLabel.toLowerCase()}s to compare...`
          }
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-sans text-ink-primary placeholder-ink-muted focus:outline-none disabled:opacity-60"
        />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setRemoteResults(null);
            }}
            className="p-1 rounded-full text-ink-muted hover:text-ink-primary transition-colors cursor-pointer shrink-0"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <span className="text-[11px] font-mono text-ink-muted shrink-0 pl-2 border-l border-border-subtle/70">
          {selectedSlugs.length}/{maxSlots}
        </span>
      </div>

      {isOpen && !isFull && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-2xl overflow-hidden z-40">
          <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle/50 scrollbar-thin">
            {isSearching && filteredItems.length === 0 ? (
              <div className="p-4 text-center text-xs font-mono text-ink-muted">
                Searching {itemLabel.toLowerCase()}s...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="p-4 text-center text-xs font-mono text-ink-muted">
                No matching {itemLabel.toLowerCase()}s found.
              </div>
            ) : (
              filteredItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="w-full px-4 py-2.5 text-left flex items-center justify-between gap-3 hover:bg-[#00ff88]/10 transition-colors cursor-pointer group"
                >
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-sans font-semibold text-ink-primary group-hover:text-[#00ff88] truncate">
                      {item.name}
                    </div>
                    <div className="text-[11px] font-mono text-ink-muted truncate">
                      {item.brandId.toUpperCase()}
                      {getSubMeta ? ` • ${getSubMeta(item)}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">Est. Market Price</div>
                      <span className="text-xs font-mono font-bold text-[#00ff88] tabular-nums">
                        {formatProductPriceRangeINR(item)}
                      </span>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-ink-muted group-hover:text-[#00ff88] transition-colors" />
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
