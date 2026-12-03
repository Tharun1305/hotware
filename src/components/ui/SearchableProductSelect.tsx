'use client';

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, Check, X, Sparkles, Cpu, CircuitBoard, Laptop, Layers, HardDrive } from 'lucide-react';
import { formatProductPriceRangeINR } from '@/lib/formatters';

export interface SearchableProductItem {
  id: string;
  name: string;
  category: string;
  modelNumber?: string;
  currentLowestPriceINR?: number;
  estimatedPriceMinINR?: number;
  estimatedPriceMaxINR?: number;
  specsHighlight?: string;
  slug?: string;
  generation?: string;
  tags?: string[];
  brand?: string;
}

export interface SearchableProductSelectProps {
  value: string; // selected ID or ''
  onChange: (id: string) => void;
  options: SearchableProductItem[];
  placeholder?: string;
  noneLabel?: string; // e.g. "None (Single Product)"
  maxInitialOptions?: number; // e.g. 5 to make initial list look few
  accentColor?: 'green' | 'cyan' | 'amber';
  className?: string;
  label?: string;
  /** Optional server-backed search handler for full 6,000+ SKU autocomplete without client JSON bloat */
  onRemoteSearch?: (query: string, categoryTab: string) => Promise<SearchableProductItem[]>;
}

function getCategoryIcon(category: string = '') {
  const c = category.toLowerCase();
  if (c.includes('cpu')) return <Cpu className="w-3.5 h-3.5 text-signal-cyan shrink-0" />;
  if (c.includes('gpu')) return <CircuitBoard className="w-3.5 h-3.5 text-signal-green shrink-0" />;
  if (c.includes('laptop')) return <Laptop className="w-3.5 h-3.5 text-amber-500 shrink-0" />;
  if (c.includes('ram') || c.includes('memory')) return <Layers className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
  if (c.includes('ssd') || c.includes('storage')) return <HardDrive className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
  return <Sparkles className="w-3.5 h-3.5 text-ink-muted shrink-0" />;
}

function formatCategoryBadge(category: string = '') {
  return category
    .replace('desktop-', '')
    .replace('laptop-', 'm-')
    .toUpperCase();
}

function normalizeSearchText(str: string): string {
  return str.toLowerCase().replace(/[-_/\\.,()]/g, ' ');
}

/**
 * Smart multi-token substring search.
 * e.g. "intel i5 12" -> tokens ['intel', 'i5', '12'] must ALL be present,
 * properly matching "Intel Core i5-12400F", "Intel Core i5-12600K", etc.
 */
function multiTokenMatch(text: string, query: string): boolean {
  const trimmed = query.toLowerCase().trim();
  if (!trimmed) return true;

  const rawText = text.toLowerCase();
  if (rawText.includes(trimmed)) return true;

  const normText = normalizeSearchText(text);
  const normQuery = normalizeSearchText(trimmed);
  if (normText.includes(normQuery)) return true;

  const tokens = normQuery.split(/\s+/).filter(Boolean);
  return tokens.every(token => rawText.includes(token) || normText.includes(token));
}

const SELECT_CATEGORY_TABS: { label: string; key: string }[] = [
  { label: 'All', key: 'all' },
  { label: 'CPUs', key: 'cpus' },
  { label: 'GPUs', key: 'gpus' },
  { label: 'Laptops', key: 'laptops' },
  { label: 'Parts', key: 'parts' },
];

function matchesSelectCategory(category: string, filterKey: string): boolean {
  if (filterKey === 'all') return true;
  const c = category.toLowerCase();
  if (filterKey === 'cpus') return c.includes('cpu');
  if (filterKey === 'gpus') return c.includes('gpu');
  if (filterKey === 'laptops') return c.includes('laptop') && !c.includes('cpu') && !c.includes('gpu');
  if (filterKey === 'parts') return !c.includes('cpu') && !c.includes('gpu') && c !== 'laptops';
  return true;
}

export function SearchableProductSelect({
  value,
  onChange,
  options,
  placeholder = 'Select hardware component...',
  noneLabel,
  maxInitialOptions = 6,
  accentColor = 'green',
  className = '',
  label,
  onRemoteSearch,
}: SearchableProductSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [categoryTab, setCategoryTab] = useState<string>('all');
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [remoteOptions, setRemoteOptions] = useState<SearchableProductItem[] | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 320 });
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const showCategoryTabs = useMemo(() => {
    const activeBuckets = SELECT_CATEGORY_TABS.filter(
      (t) => t.key !== 'all' && options.some((opt) => matchesSelectCategory(opt.category, t.key))
    );
    return activeBuckets.length >= 2;
  }, [options]);

  const updateMenuPosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const width = Math.max(rect.width, 320);
    const maxLeft = typeof window !== 'undefined' ? window.innerWidth - width - 16 : rect.left;
    const left = Math.max(12, Math.min(rect.left, maxLeft));
    const spaceBelow = typeof window !== 'undefined' ? window.innerHeight - rect.bottom : 420;
    const estimatedMenuHeight = 360;
    const top = spaceBelow < estimatedMenuHeight && rect.top > estimatedMenuHeight
      ? Math.max(12, rect.top - estimatedMenuHeight - 6)
      : rect.bottom + 6;
    setMenuPos({ top, left, width: Math.min(width, typeof window !== 'undefined' ? window.innerWidth - 24 : width) });
  }, []);

  useEffect(() => {
    if (!isOpen || !onRemoteSearch) return;
    const trimmed = query.trim();
    if (!trimmed && categoryTab === 'all') {
      setRemoteOptions(null);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await onRemoteSearch(trimmed, categoryTab);
        if (!cancelled) setRemoteOptions(res);
      } catch {
        // Keep local options fallback
      }
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, query, categoryTab, onRemoteSearch]);

  // Find currently selected item
  const selectedProduct = useMemo(() => {
    return options.find(opt => opt.id === value) || remoteOptions?.find(opt => opt.id === value);
  }, [options, remoteOptions, value]);

  // Filter options based on active category tab and query (supports remote full-DB search when provided)
  const { matchingOptions, totalMatches } = useMemo(() => {
    if (remoteOptions) {
      return { matchingOptions: remoteOptions.slice(0, 60), totalMatches: remoteOptions.length };
    }
    const scoped = categoryTab === 'all'
      ? options
      : options.filter(opt => matchesSelectCategory(opt.category, categoryTab));

    const trimmed = query.trim();
    if (!trimmed) {
      if (value && selectedProduct && matchesSelectCategory(selectedProduct.category, categoryTab)) {
        const others = scoped.filter(opt => opt.id !== value).slice(0, maxInitialOptions - 1);
        const list = [selectedProduct, ...others];
        return { matchingOptions: list, totalMatches: scoped.length };
      }
      return { matchingOptions: scoped.slice(0, maxInitialOptions), totalMatches: scoped.length };
    }

    const matched: SearchableProductItem[] = [];
    for (let i = 0; i < scoped.length; i++) {
      const opt = scoped[i];
      const searchBlob = `${opt.name} ${opt.modelNumber || ''} ${opt.category} ${opt.specsHighlight || ''} ${opt.generation || ''} ${opt.tags?.join(' ') || ''} ${opt.brand || ''}`;
      if (multiTokenMatch(searchBlob, trimmed)) {
        matched.push(opt);
      }
    }
    return { matchingOptions: matched.slice(0, 60), totalMatches: matched.length };
  }, [options, remoteOptions, categoryTab, query, maxInitialOptions, value, selectedProduct]);

  // Focus input and sync portal position when opened
  useEffect(() => {
    if (isOpen) {
      setFocusedIndex(-1);
      updateMenuPosition();
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      window.addEventListener('resize', updateMenuPosition);
      window.addEventListener('scroll', updateMenuPosition, true);
    } else {
      setQuery('');
    }
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [isOpen, updateMenuPosition]);

  // Click outside to close (checks both trigger container and portaled dropdown)
  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inTrigger = containerRef.current?.contains(target);
      const inDropdown = dropdownRef.current?.contains(target);
      if (!inTrigger && !inDropdown) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (id: string) => {
    onChange(id);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
    setIsOpen(false);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => Math.min(prev + 1, matchingOptions.length - 1 + (noneLabel ? 1 : 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (noneLabel && focusedIndex === 0) {
        handleSelect('');
      } else {
        const targetIndex = noneLabel ? focusedIndex - 1 : focusedIndex;
        if (targetIndex >= 0 && targetIndex < matchingOptions.length) {
          handleSelect(matchingOptions[targetIndex].id);
        } else if (matchingOptions.length === 1) {
          handleSelect(matchingOptions[0].id);
        }
      }
    }
  };

  const accentBorder = accentColor === 'cyan' ? 'focus-within:border-signal-cyan/60' : 'focus-within:border-[#00ff88]/60';
  const accentText = accentColor === 'cyan' ? 'text-signal-cyan' : 'text-[#00ff88]';

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {label && (
        <label className="text-[10px] font-mono text-ink-secondary uppercase block mb-1">
          {label}
        </label>
      )}

      {/* Trigger Button Pill */}
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-full liquid-glass-pill border border-border-glass hover:border-border-active transition-all cursor-pointer text-left select-none text-xs font-mono shadow-glass-sm ${accentBorder}`}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2 truncate flex-1 min-w-0">
          {selectedProduct ? (
            <>
              {getCategoryIcon(selectedProduct.category)}
              <span className="px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-mono text-ink-muted uppercase shrink-0">
                {formatCategoryBadge(selectedProduct.category)}
              </span>
              <span className="truncate font-semibold text-ink-primary">
                {selectedProduct.name}
              </span>
              {(selectedProduct.estimatedPriceMinINR !== undefined || selectedProduct.currentLowestPriceINR !== undefined) && (
                <span className={`text-[11px] font-bold shrink-0 ml-auto mr-1 tabular-nums ${accentText}`} title="Estimated Market Price">
                  {formatProductPriceRangeINR(selectedProduct)}
                </span>
              )}
            </>
          ) : (
            <span className="text-ink-muted truncate">
              {noneLabel || placeholder}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0 text-ink-muted">
          {selectedProduct && noneLabel && (
            <span
              onClick={handleClear}
              className="p-0.5 rounded-full hover:bg-white/10 hover:text-signal-red transition-colors"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180 text-ink-primary' : ''}`}
          />
        </div>
      </button>

      {/* Floating Dropdown via Portal so parent cards never clip or overlap */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={dropdownRef}
                initial={{ opacity: 0, y: -4, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.99 }}
                transition={{ duration: 0.14 }}
                className="fixed z-[90] rounded-2xl bg-[var(--bg-elevated)] border border-white/15 shadow-2xl overflow-hidden text-xs font-mono"
                style={{
                  top: `${menuPos.top}px`,
                  left: `${menuPos.left}px`,
                  width: `${menuPos.width}px`,
                }}
              >
                {/* Specular Edge Top Highlight */}
                <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/25 to-transparent pointer-events-none" />

                {/* Integrated Search Box */}
                <div className="p-2.5 border-b border-border-subtle bg-white/[0.03]">
                  <div className="relative flex items-center">
                    <Search className={`w-3.5 h-3.5 absolute left-3 pointer-events-none ${accentText}`} />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={handleInputKeyDown}
                      placeholder="Search model..."
                      className="w-full min-h-[36px] pl-8 pr-8 py-2 rounded-xl bg-[var(--bg-subtle)] border border-white/10 text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-[#00ff88]/50 text-xs font-mono"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          searchInputRef.current?.focus();
                        }}
                        className="absolute right-2.5 p-0.5 rounded-full hover:bg-white/10 text-ink-muted hover:text-ink-primary cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Quick Category Tabs (only shown when dropdown mixes multiple component categories) */}
                {showCategoryTabs && (
                  <div className="px-2.5 pt-2 pb-1.5 border-b border-border-subtle/60 bg-white/[0.02] flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {SELECT_CATEGORY_TABS.map(tab => {
                      const isTabActive = categoryTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setCategoryTab(tab.key)}
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono transition-all cursor-pointer shrink-0 ${
                            isTabActive
                              ? 'bg-[#00ff88] text-black font-bold'
                              : 'text-ink-muted hover:text-ink-primary hover:bg-white/[0.06]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* List Header Status */}
                <div className="px-3.5 py-1.5 bg-white/[0.02] border-b border-border-subtle/60 flex items-center justify-between text-[10px] text-ink-muted uppercase">
                  <span>
                    {query.trim()
                      ? `Found ${totalMatches.toLocaleString()} match${totalMatches === 1 ? '' : 'es'}${totalMatches > 60 ? ' (top 60 shown)' : ''}`
                      : `Top Picks (${matchingOptions.length} of ${totalMatches.toLocaleString()})`}
                  </span>
                  <span>{query.trim() ? 'FILTERED' : 'ALL MODELS'}</span>
                </div>

                {/* Options List */}
                <div className="max-h-64 overflow-y-auto p-1.5 space-y-1">
                  {/* Optional "None" Option for comparison overlays */}
                  {noneLabel && !query.trim() && (
                    <button
                      type="button"
                      onClick={() => handleSelect('')}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition-all cursor-pointer ${
                        !value ? 'bg-[#00ff88]/15 text-signal-green font-bold' : 'hover:bg-white/[0.06] text-ink-secondary'
                      }`}
                    >
                      <span className="italic">{noneLabel}</span>
                      {!value && <Check className="w-3.5 h-3.5 text-signal-green" />}
                    </button>
                  )}

                  {matchingOptions.slice(0, 60).map((opt, idx) => {
                    const isSelected = opt.id === value;
                    const isNavFocused = noneLabel ? focusedIndex === idx + 1 : focusedIndex === idx;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelect(opt.id)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer group ${
                          isSelected
                            ? 'bg-[#00ff88]/15 border border-[#00ff88]/30 font-bold'
                            : isNavFocused
                            ? 'bg-white/[0.08] border border-white/15'
                            : 'hover:bg-white/[0.06] border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate min-w-0">
                          {getCategoryIcon(opt.category)}
                          <div className="flex flex-col truncate">
                            <span className={`truncate text-xs ${isSelected ? accentText : 'text-ink-primary'}`}>
                              {opt.name}
                            </span>
                            {opt.specsHighlight && (
                              <span className="text-[10px] text-ink-muted truncate">
                                {opt.specsHighlight}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-1.5 py-0.5 rounded-full bg-white/[0.06] text-[9px] text-ink-muted uppercase">
                            {formatCategoryBadge(opt.category)}
                          </span>
                          {(opt.estimatedPriceMinINR !== undefined || opt.currentLowestPriceINR !== undefined) && (
                            <span className={`text-[11px] font-bold tabular-nums ${isSelected ? accentText : 'text-ink-secondary'}`}>
                              {formatProductPriceRangeINR(opt)}
                            </span>
                          )}
                          {isSelected && <Check className={`w-3.5 h-3.5 shrink-0 ${accentText}`} />}
                        </div>
                      </button>
                    );
                  })}

                  {/* Zero-state if query has no matches */}
                  {matchingOptions.length === 0 && (
                    <div className="py-6 px-4 text-center space-y-1">
                      <p className="text-xs text-ink-secondary font-medium">
                        No components match &quot;<span className="text-ink-primary font-bold">{query}</span>&quot;
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Try searching by model number, e.g. &quot;i5&quot;, &quot;12400&quot;, &quot;4070&quot;, &quot;ryzen&quot;
                      </p>
                    </div>
                  )}
                </div>

                {/* Footer hint */}
                {!query.trim() && options.length > maxInitialOptions && (
                  <div className="px-3 py-1.5 bg-white/[0.02] border-t border-border-subtle/50 text-[10px] font-mono text-ink-muted text-center">
                    Showing top picks • Type above to search across all components
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
