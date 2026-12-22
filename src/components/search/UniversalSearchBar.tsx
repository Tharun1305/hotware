'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  Loader2,
  ArrowRight,
  SlidersHorizontal,
  TrendingUp,
  Bookmark,
  ShieldCheck,
  Cpu,
  CircuitBoard,
  Laptop,
  Layers,
  History,
  Check,
  AlertCircle
} from 'lucide-react';
import { useComparison } from '@/context/ComparisonContext';
import { formatCurrencyINR, formatProductPriceRangeINR } from '@/lib/formatters';
import { ProductComplete, CategorySlug } from '@/types/hardware';
import { SearchResultItem } from '@/lib/providers/types';
import { SkeletonSearchResult } from '@/components/ui/loading/Skeletons';
import { toast } from '@/components/ui/loading/Toast';

interface UniversalSearchBarProps {
  placeholder?: string;
  variant?: 'header-compact' | 'hero-large' | 'full-modal';
  initialCategory?: CategorySlug;
  onSelectProduct?: (product: ProductComplete) => void;
  onCompareProduct?: (product: ProductComplete) => void;
  compareButtonLabel?: string;
  className?: string;
  autoFocus?: boolean;
}

const CATEGORY_TABS: { label: string; slug?: CategorySlug }[] = [
  { label: 'All Silicon' },
  { label: 'Desktop CPUs', slug: 'desktop-cpus' },
  { label: 'Laptop CPUs', slug: 'laptop-cpus' },
  { label: 'Desktop GPUs', slug: 'desktop-gpus' },
  { label: 'Laptop GPUs', slug: 'laptop-gpus' },
  { label: 'Smartphones', slug: 'smartphones' },
  { label: 'Laptops', slug: 'laptops' },
  { label: 'RAM', slug: 'ram' },
  { label: 'SSDs', slug: 'ssds' },
  { label: 'HDDs', slug: 'hdds' },
  { label: 'Motherboards', slug: 'motherboards' },
  { label: 'Displays', slug: 'monitors' },
  { label: 'PSUs', slug: 'power-supplies' },
  { label: 'Cases', slug: 'pc-cases' },
  { label: 'Cooling', slug: 'cooling' },
  { label: 'Keyboards', slug: 'keyboards' },
  { label: 'Mice', slug: 'mice' },
  { label: 'Headsets', slug: 'headsets' },
  { label: 'Networking', slug: 'networking' },
  { label: 'UPS', slug: 'ups' }
];

export function UniversalSearchBar({
  placeholder = "Search hardware...",
  variant = 'hero-large',
  initialCategory,
  onSelectProduct,
  onCompareProduct,
  compareButtonLabel = 'Compare',
  className = '',
  autoFocus = false
}: UniversalSearchBarProps) {
  const router = useRouter();
  const { addProduct, isInComparison } = useComparison();

  const isFullModal = variant === 'full-modal';
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | undefined>(initialCategory);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [alternatives, setAlternatives] = useState<ProductComplete[]>([]);
  const [exactMatchFound, setExactMatchFound] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(isFullModal);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [addedAlertMap, setAddedAlertMap] = useState<Record<string, boolean>>({});

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const searchCacheRef = useRef<Map<string, any>>(new Map());

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem('hotware_recent_searches');
      if (saved) {
        setRecentSearches(JSON.parse(saved).slice(0, 5));
      }
    } catch { }
  }, []);

  const saveRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed || trimmed.length < 2) return;
    setRecentSearches(prev => {
      const updated = [trimmed, ...prev.filter(t => t.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
      try {
        localStorage.setItem('hotware_recent_searches', JSON.stringify(updated));
      } catch { }
      return updated;
    });
  };

  // Debounced API search execution with in-memory zero-latency cache & request aborting
  const performSearch = useCallback(async (searchQuery: string, cat?: CategorySlug) => {
    const cacheKey = `${searchQuery.trim().toLowerCase()}__${cat || 'all'}`;

    // Instant cache hit: 0ms response, zero network latency, zero layout flicker
    if (searchCacheRef.current.has(cacheKey)) {
      const cached = searchCacheRef.current.get(cacheKey);
      setResults(cached.results || []);
      setAlternatives(cached.alternatives || []);
      setExactMatchFound(cached.exactMatchFound || false);
      setTotalCount(cached.totalCount || 0);
      setIsLoading(false);
      return;
    }

    // Cancel any in-flight request before sending a new one
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (cat) params.set('category', cat);
      params.set('limit', '12');

      const res = await fetch(`/api/search?${params.toString()}`, {
        signal: controller.signal
      });
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();

      // Store in LRU/in-memory cache (limit to 100 entries to prevent memory buildup)
      if (searchCacheRef.current.size > 100) {
        const firstKey = searchCacheRef.current.keys().next().value;
        if (firstKey) searchCacheRef.current.delete(firstKey);
      }
      searchCacheRef.current.set(cacheKey, data);

      setResults(data.results || []);
      setAlternatives(data.alternatives || []);
      setExactMatchFound(data.exactMatchFound || false);
      setTotalCount(data.totalCount || 0);
    } catch (e: any) {
      if (e.name !== 'AbortError') {
        console.warn('Search query error:', e);
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  }, []);

  // Cleanup pending search controllers on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);

    debounceTimerRef.current = setTimeout(() => {
      performSearch(query, selectedCategory);
    }, 200);

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [query, selectedCategory, performSearch]);

  // Click outside to close dropdown (skip when embedded inside full-modal dialog)
  useEffect(() => {
    if (isFullModal) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFullModal]);

  // Listen for global close event (e.g. when SearchModal opens or Ctrl+K is pressed)
  useEffect(() => {
    const handleGlobalClose = () => {
      if (variant !== 'full-modal') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('hotware:close-search-dropdowns', handleGlobalClose);
    return () => window.removeEventListener('hotware:close-search-dropdowns', handleGlobalClose);
  }, [variant]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
      if (variant !== 'full-modal') {
        setIsOpen(false);
        inputRef.current?.blur();
      }
      return;
    }

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') setIsOpen(true);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleProductClick(results[selectedIndex].product);
      } else if (query.trim()) {
        saveRecentSearch(query);
        router.push(`/explorer?search=${encodeURIComponent(query)}`);
        setIsOpen(false);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const handleProductClick = (product: ProductComplete) => {
    saveRecentSearch(product.name);
    setIsOpen(false);
    if (onSelectProduct) {
      onSelectProduct(product);
    } else {
      router.push(`/product/${product.slug}`);
    }
  };

  const handleAddToWatchlist = (e: React.MouseEvent, product: ProductComplete) => {
    e.stopPropagation();
    try {
      const saved = localStorage.getItem('hotware_watchlist');
      const list = saved ? JSON.parse(saved) : [];
      if (!list.includes(product.slug)) {
        list.push(product.slug);
        localStorage.setItem('hotware_watchlist', JSON.stringify(list));
        toast.success('Added To Watchlist', product.name);
      } else {
        toast.info('Already In Watchlist', product.name);
      }
      setAddedAlertMap(prev => ({ ...prev, [product.id]: true }));
      setTimeout(() => {
        setAddedAlertMap(prev => ({ ...prev, [product.id]: false }));
      }, 2000);
    } catch { }
  };

  const isCompact = variant === 'header-compact';

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${variant === 'hero-large' ? 'max-w-[520px] mx-auto' : ''} ${className}`}
    >
      {/* Liquid Glass Unified Search Field Container */}
      <div
        className={`flex items-center gap-2.5 transition-all duration-200 rounded-full ${isCompact
          ? 'px-3.5 py-1.5 min-h-[38px] liquid-glass border border-border-glass hover:border-border-active focus-within:border-[#00ff88]/60 focus-within:shadow-glass-glow-green text-xs'
          : 'px-4 py-1.5 min-h-[46px] liquid-glass-elevated border border-border-glass shadow-glass-sm hover:border-border-active focus-within:border-[#00ff88]/60 focus-within:shadow-glass-glow-green text-sm'
          }`}
      >
        <Search className={`shrink-0 text-signal-green transition-transform duration-200 ${isCompact ? 'w-3.5 h-3.5' : 'w-4 h-4'}`} />

        <input
          ref={inputRef}
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setSelectedIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`flex-1 min-w-0 bg-transparent text-ink-primary placeholder:text-ink-muted focus:outline-none font-sans tracking-normal ${isCompact ? 'min-h-[26px] py-0.5 text-xs' : 'min-h-[34px] py-1 text-sm'}`}
        />

        {isLoading ? (
          <Loader2 className="w-4 h-4 text-[#00ff88] animate-spin shrink-0" />
        ) : query ? (
          <button
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="w-6 h-6 min-w-[24px] min-h-[24px] rounded-lg liquid-glass flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}

        {!isCompact && variant !== 'full-modal' && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsOpen(false);
              inputRef.current?.blur();
              window.dispatchEvent(new CustomEvent('hotware:open-search-modal'));
            }}
            className="hidden md:inline-block px-2 py-0.5 text-xs font-mono bg-white/5 border border-white/10 rounded-md text-ink-muted hover:text-[#00ff88] hover:border-[#00ff88]/40 transition-colors select-none cursor-pointer shrink-0"
            title="Open Universal Search Modal (Ctrl+K)"
          >
            Ctrl+K
          </button>
        )}
      </div>

      {/* Floating Liquid Glass Results Dropdown (or inline panel inside full-modal) */}
      {(isOpen || isFullModal) && (
        <div
          className={
            isFullModal
              ? 'relative mt-3 flex flex-col min-h-0 rounded-2xl border border-border-glass bg-surface overflow-hidden'
              : 'absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-lg overflow-hidden animate-in fade-in-0 zoom-in-95 duration-150'
          }
        >
          {/* Top Specular Rim */}
          {!isFullModal && (
            <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />
          )}

          {/* Category Filter Pills Bar */}
          <div
            className={`px-3.5 py-2.5 bg-subtle border-b border-border-subtle flex items-center gap-1.5 shrink-0 ${
              isFullModal
                ? 'overflow-x-auto flex-nowrap sm:flex-wrap [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'
                : 'overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3 text-ink-muted shrink-0 mr-1" />
            {CATEGORY_TABS.map((tab, idx) => {
              const active = selectedCategory === tab.slug;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedCategory(tab.slug)}
                  className={`px-3 py-1 min-h-[30px] rounded-full text-xs font-sans font-medium whitespace-nowrap transition-all cursor-pointer border shrink-0 ${active
                    ? 'bg-[#00ff88] border-[#00ff88] text-black font-bold shadow-glass-sm'
                    : 'bg-surface border-border-glass text-ink-secondary hover:text-ink-primary hover:border-border-active'
                    }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Results List */}
          <div
            className={`overflow-y-auto divide-y divide-border-subtle ${
              isFullModal ? 'max-h-[50dvh]' : 'max-h-[58dvh]'
            }`}
          >
            {/* Recent Searches (if input is empty) */}
            {!query && recentSearches.length > 0 && (
              <div className="p-4 bg-subtle/40">
                <div className="flex items-center gap-2 text-[10px] font-mono text-ink-muted uppercase tracking-wider mb-2">
                  <History className="w-3 h-3" />
                  <span>Recent Searches</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term, tIdx) => (
                    <button
                      key={tIdx}
                      onClick={() => {
                        setQuery(term);
                        inputRef.current?.focus();
                      }}
                      className="px-3 py-1 rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-xs font-mono text-ink-secondary hover:text-[#00ff88] transition-colors"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Skeleton loaders while searching */}
            {isLoading && (
              <div className="divide-y divide-white/5">
                {[...Array(4)].map((_, i) => (
                  <SkeletonSearchResult key={i} />
                ))}
              </div>
            )}

            {/* Results Items */}
            {!isLoading && results.map((item, idx) => {
              const p = item.product;
              const isSelected = selectedIndex === idx;
              const isLaptopGpu = p.gpuSpecs?.isLaptopGPU || p.category === 'laptop-gpus';
              const isDesktopGpu = (p.gpuSpecs && !p.gpuSpecs.isLaptopGPU) || p.category === 'desktop-gpus';
              const isLaptopCpu = p.cpuSpecs?.isLaptopCPU || p.category === 'laptop-cpus';
              const isDesktopCpu = (p.cpuSpecs && !p.cpuSpecs.isLaptopCPU) || p.category === 'desktop-cpus';
              const inTray = isInComparison(p.id);

              return (
                <div
                  key={p.id}
                  onClick={() => handleProductClick(p)}
                  className={`p-3.5 sm:px-4 sm:py-3.5 flex flex-col ${isFullModal ? 'sm:flex-row sm:items-center' : ''} justify-between gap-2.5 cursor-pointer transition-colors ${isSelected ? 'bg-subtle' : 'hover:bg-subtle'
                    }`}
                >
                  {/* Left product details */}
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full liquid-glass-pill border border-border-glass flex items-center justify-center shrink-0 mt-0.5">
                      {p.category.includes('cpu') ? (
                        <Cpu className={`w-4 h-4 ${isLaptopCpu ? 'text-[#38bdf8]' : 'text-[#818cf8]'}`} />
                      ) : p.category.includes('gpu') ? (
                        <CircuitBoard className={`w-4 h-4 ${isLaptopGpu ? 'text-[#ff7722]' : 'text-[#00ff88]'}`} />
                      ) : p.category.includes('laptop') ? (
                        <Laptop className="w-4 h-4 text-[#f59e0b]" />
                      ) : (
                        <Layers className="w-4 h-4 text-ink-muted" />
                      )}
                    </div>

                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-sans font-semibold text-sm text-ink-primary hover:text-signal-green transition-colors truncate max-w-full">
                          {p.name}
                        </span>

                        {/* Distinct Variant Flags */}
                        {isLaptopGpu && (
                          <span className="px-2 py-0.5 rounded-full bg-[#38bdf8]/15 border border-[#38bdf8]/30 text-[#38bdf8] text-[10px] font-mono font-bold whitespace-nowrap">
                            Laptop GPU
                          </span>
                        )}
                        {isDesktopGpu && (
                          <span className="px-2 py-0.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-signal-green text-[10px] font-mono font-bold whitespace-nowrap">
                            Desktop GPU
                          </span>
                        )}
                        {isLaptopCpu && (
                          <span className="px-2 py-0.5 rounded-full bg-[#38bdf8]/15 border border-[#38bdf8]/30 text-[#38bdf8] text-[10px] font-mono font-bold whitespace-nowrap">
                            Laptop CPU
                          </span>
                        )}
                        {isDesktopCpu && (
                          <span className="px-2 py-0.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 text-signal-green text-[10px] font-mono font-bold whitespace-nowrap">
                            Desktop CPU
                          </span>
                        )}
                        {!isLaptopGpu && !isDesktopGpu && !isLaptopCpu && !isDesktopCpu && (
                          <span className="px-2 py-0.5 rounded-full bg-surface border border-border-glass text-ink-muted text-[10px] font-mono whitespace-nowrap capitalize">
                            {p.category.replace(/-/g, ' ')}
                          </span>
                        )}
                      </div>

                      {/* Spec summary line */}
                      <p className="text-xs font-mono text-ink-secondary mt-0.5 line-clamp-1">
                        {item.variantHighlight || p.shortSummary}
                      </p>
                    </div>
                  </div>

                  {/* Price & Quick Actions */}
                  <div className={`flex items-center justify-between gap-2 shrink-0 ${isFullModal ? 'w-full sm:w-auto sm:justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-border-subtle' : 'w-full pt-2 pl-11 border-t border-border-subtle'}`}>
                    <div className={`text-left ${isFullModal ? 'sm:text-right' : ''} min-w-0`}>
                      <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">
                        Estimated Market Price
                      </div>
                      <div className="text-sm font-mono font-bold text-signal-green tabular-nums whitespace-nowrap">
                        {formatProductPriceRangeINR(p)}
                      </div>
                      <div className="text-[10px] font-mono text-ink-muted whitespace-nowrap">
                        Ref MSRP: {formatCurrencyINR(p.msrpINR)}
                      </div>
                    </div>

                    {/* Quick action pill buttons */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {/* Compare action */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onCompareProduct) {
                            setIsOpen(false);
                            onCompareProduct(p);
                          } else {
                            addProduct(p);
                          }
                        }}
                        className={`px-3 py-1.5 min-h-[34px] rounded-full text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer ${inTray && !onCompareProduct
                          ? 'bg-[#00ff88]/20 text-[#00ff88] border border-[#00ff88]/50 shadow-glass-glow-green'
                          : 'liquid-glass-pill hover:border-[#00ff88]/40 text-ink-primary'
                          }`}
                        title={onCompareProduct ? 'Compare In Chart Overlay' : 'Add To Persistent Compare Dock'}
                      >
                        {inTray && !onCompareProduct ? <Check className="w-3 h-3 text-[#00ff88]" /> : null}
                        <span>{inTray && !onCompareProduct ? 'Docked' : compareButtonLabel}</span>
                      </button>

                      {/* Price History link */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOpen(false);
                          router.push(`/prices?product=${p.id}`);
                        }}
                        className="p-2 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-ink-muted hover:text-[#00ff88] transition-colors"
                        title="View 180-Day Price History"
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                      </button>

                      {/* Watchlist toggle */}
                      <button
                        onClick={(e) => handleAddToWatchlist(e, p)}
                        className={`p-2 min-w-[34px] min-h-[34px] flex items-center justify-center rounded-full liquid-glass-pill transition-colors ${addedAlertMap[p.id]
                          ? 'bg-[#00ff88]/20 text-[#00ff88] border-[#00ff88]'
                          : 'text-ink-muted hover:text-ink-primary hover:border-white/20'
                          }`}
                        title="Add To Watchlist"
                      >
                        <Bookmark className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Zero Results & Useful Alternatives Banner */}
            {query && !isLoading && results.length === 0 && (
              <div className="p-6 text-center space-y-4">
                <div className="inline-flex p-3 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-mono font-bold text-ink-primary">
                    Exact Match For &quot;{query}&quot; Was Not Found In Active Telemetry
                  </h3>
                  <p className="text-xs text-ink-secondary font-sans mt-1 max-w-md mx-auto">
                    We Never Fabricate Fictitious Specs. Below Are Verified Engineering Alternatives Within This Hardware Domain:
                  </p>
                </div>

                {/* Alternatives List */}
                {alternatives.length > 0 && (
                  <div className="text-left mt-4 border-t border-white/5 pt-4">
                    <div className="text-xs font-mono text-[#00ff88] uppercase tracking-wider mb-2">
                      Suggested Alternatives:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {alternatives.map(alt => (
                        <div
                          key={alt.id}
                          onClick={() => handleProductClick(alt)}
                          className="p-3 rounded-2xl liquid-glass-card hover:border-[#00ff88]/40 cursor-pointer flex items-center justify-between gap-2"
                        >
                          <div>
                            <span className="text-xs font-mono font-medium text-ink-primary block truncate">
                              {alt.name}
                            </span>
                            <span className="text-xs font-mono text-ink-muted uppercase">
                              {alt.category}
                            </span>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-[9px] font-mono uppercase tracking-wider text-ink-muted">
                              Estimated Market Price
                            </div>
                            <span className="text-xs font-mono font-bold text-[#00ff88] tabular-nums">
                              {formatProductPriceRangeINR(alt)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Telemetry Stamp (shown in standalone dropdown mode; modal has its own footer) */}
          {!isFullModal && (
            <div className="px-5 py-2.5 bg-subtle/60 border-t border-border-subtle flex items-center justify-between text-[11px] font-mono text-ink-muted">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                <span>{totalCount} Active Hardware Specifications</span>
              </div>
              <Link
                href={`/explorer?search=${encodeURIComponent(query)}`}
                onClick={() => setIsOpen(false)}
                className="text-[#00ff88] hover:underline flex items-center gap-1 font-bold"
              >
                <span>Explore All Results</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
