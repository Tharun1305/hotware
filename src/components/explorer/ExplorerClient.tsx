'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Search,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Check,
} from 'lucide-react';
import { Brand, CategorySlug, ProductCategory, ProductComplete } from '@/types/hardware';
import { formatProductPriceRangeINR, toTitleCase } from '@/lib/formatters';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';
import { useComparison } from '@/context/ComparisonContext';
import { GlassCard } from '@/components/glass';
import { EmptyState } from '@/components/ui/loading/EmptyState';
import { PageHeader, Select } from '@/components/design-system';
import { ScrollReveal } from '@/components/animation';

function getHardwareTelemetry(prod: ProductComplete) {
  if (prod.gpuSpecs) {
    const vram = prod.gpuSpecs.vramGB ? `${prod.gpuSpecs.vramGB} GB ${prod.gpuSpecs.vramType || ''}`.trim() : 'Discrete';
    const tgpWatts = prod.gpuSpecs.tgpWatts?.typical || 200;
    const chipModel = prod.gpuSpecs.chipModel || prod.modelNumber || 'Silicon Die';

    return {
      categoryLabel: prod.gpuSpecs.isLaptopGPU ? 'Laptop GPU' : 'Desktop GPU',
      categoryTextColor: prod.gpuSpecs.isLaptopGPU ? 'text-amber-400' : 'text-signal-green',
      dotColor: prod.gpuSpecs.isLaptopGPU ? 'bg-amber-400' : 'bg-signal-green',
      chipBadge: chipModel,
      metrics: [
        { label: 'VRAM', value: vram },
        { label: 'TGP', value: `${tgpWatts}W` },
        { label: 'Die', value: chipModel },
      ],
    };
  }

  if (prod.cpuSpecs) {
    const cores = `${prod.cpuSpecs.totalCores || 8}C / ${prod.cpuSpecs.threads || 16}T`;
    const clock = prod.cpuSpecs.maxBoostClockGHz ? `${prod.cpuSpecs.maxBoostClockGHz} GHz` : 'Turbo';
    const tdp = `${prod.cpuSpecs.basePowerTDPWatts || 65}W`;
    const arch = prod.cpuSpecs.architecture || prod.cpuSpecs.socket || 'Microarch';

    return {
      categoryLabel: prod.cpuSpecs.isLaptopCPU ? 'Laptop CPU' : 'Desktop CPU',
      categoryTextColor: prod.cpuSpecs.isLaptopCPU ? 'text-signal-cyan' : 'text-indigo-400',
      dotColor: prod.cpuSpecs.isLaptopCPU ? 'bg-signal-cyan' : 'bg-indigo-400',
      chipBadge: prod.modelNumber || arch,
      metrics: [
        { label: 'Cores', value: cores },
        { label: 'Boost', value: clock },
        { label: 'TDP', value: tdp },
      ],
    };
  }

  if (prod.laptopSpecs) {
    const display = `${prod.laptopSpecs.displaySizeInches || 16}" ${prod.laptopSpecs.displayRefreshHz || 165}Hz`;
    const ram = `${prod.laptopSpecs.ramGB || 16} GB`;
    const tgp = prod.laptopSpecs.gpuConfiguredTGPWatts ? `${prod.laptopSpecs.gpuConfiguredTGPWatts}W` : 'Full TGP';

    return {
      categoryLabel: 'Laptop',
      categoryTextColor: 'text-amber-400',
      dotColor: 'bg-amber-400',
      chipBadge: prod.modelNumber || 'Chassis',
      metrics: [
        { label: 'Display', value: display },
        { label: 'RAM', value: ram },
        { label: 'TGP', value: tgp },
      ],
    };
  }

  if (prod.monitorSpecs) {
    return {
      categoryLabel: 'Monitor',
      categoryTextColor: 'text-signal-cyan',
      dotColor: 'bg-signal-cyan',
      chipBadge: `${prod.monitorSpecs.screenSizeInches}" Display`,
      metrics: [
        { label: 'Panel', value: prod.monitorSpecs.panelType },
        { label: 'Resolution', value: prod.monitorSpecs.resolution.split(' ')[0] },
        { label: 'Refresh', value: `${prod.monitorSpecs.refreshRateHz}Hz` },
      ],
    };
  }

  if (prod.motherboardSpecs) {
    return {
      categoryLabel: 'Motherboard',
      categoryTextColor: 'text-indigo-400',
      dotColor: 'bg-indigo-400',
      chipBadge: prod.motherboardSpecs.chipset,
      metrics: [
        { label: 'Socket', value: prod.motherboardSpecs.socket },
        { label: 'Chipset', value: prod.motherboardSpecs.chipset },
        { label: 'Memory', value: prod.motherboardSpecs.memoryType },
      ],
    };
  }

  if (prod.ramSpecs) {
    return {
      categoryLabel: 'Memory',
      categoryTextColor: 'text-purple-400',
      dotColor: 'bg-purple-400',
      chipBadge: `${prod.ramSpecs.generation}-${prod.ramSpecs.speedMHz}`,
      metrics: [
        { label: 'Capacity', value: `${prod.ramSpecs.capacityGB} GB` },
        { label: 'Type', value: prod.ramSpecs.generation },
        { label: 'Speed', value: `${prod.ramSpecs.speedMHz} MT/s` },
      ],
    };
  }

  if (prod.storageSpecs) {
    const capLabel = prod.storageSpecs.capacityGB >= 1000
      ? `${(prod.storageSpecs.capacityGB / 1000).toFixed(prod.storageSpecs.capacityGB % 1000 === 0 ? 0 : 1)} TB`
      : `${prod.storageSpecs.capacityGB} GB`;
    return {
      categoryLabel: prod.category === 'hdds' ? 'HDD' : 'NVMe SSD',
      categoryTextColor: 'text-blue-400',
      dotColor: 'bg-blue-400',
      chipBadge: prod.storageSpecs.formFactor,
      metrics: [
        { label: 'Capacity', value: capLabel },
        { label: 'Interface', value: prod.storageSpecs.storageType },
        { label: 'Form', value: prod.storageSpecs.formFactor },
      ],
    };
  }

  if (prod.psuSpecs) {
    return {
      categoryLabel: 'PSU',
      categoryTextColor: 'text-amber-400',
      dotColor: 'bg-amber-400',
      chipBadge: `${prod.psuSpecs.wattage}W`,
      metrics: [
        { label: 'Output', value: `${prod.psuSpecs.wattage}W` },
        { label: 'Rating', value: prod.psuSpecs.efficiencyRating.replace('80 Plus ', '80+ ') },
        { label: 'Spec', value: prod.psuSpecs.atx30Compliant ? 'ATX 3.x' : prod.psuSpecs.formFactor },
      ],
    };
  }

  if (prod.coolerSpecs) {
    return {
      categoryLabel: 'CPU Cooler',
      categoryTextColor: 'text-signal-cyan',
      dotColor: 'bg-signal-cyan',
      chipBadge: `${prod.coolerSpecs.fanSizeMm}mm`,
      metrics: [
        { label: 'Type', value: prod.coolerSpecs.coolerType },
        { label: 'Fan', value: `${prod.coolerSpecs.fanSizeMm}mm` },
        { label: 'TDP Cap', value: `${prod.coolerSpecs.maxTdpDissipationWatts}W` },
      ],
    };
  }

  if (prod.caseSpecs) {
    return {
      categoryLabel: 'PC Case',
      categoryTextColor: 'text-ink-secondary',
      dotColor: 'bg-[#00ff88]',
      chipBadge: prod.caseSpecs.formFactor,
      metrics: [
        { label: 'Size', value: prod.caseSpecs.formFactor },
        { label: 'GPU Max', value: `${prod.caseSpecs.maxGpuLengthMm}mm` },
        { label: 'Panel', value: prod.caseSpecs.sidePanelMaterial },
      ],
    };
  }

  if (prod.smartphoneSpecs) {
    const sm = prod.smartphoneSpecs;
    const disp = sm.displaySizeInches ? `${sm.displaySizeInches}" ${sm.refreshRateHz ? `${sm.refreshRateHz}Hz` : ''}`.trim() : sm.displayType;
    const mem = sm.ramOptions.length > 0 ? sm.ramOptions[sm.ramOptions.length - 1].replace(/\s*\(.*?\)/g, '') : 'N/A';
    const bat = sm.batteryMah ? `${sm.batteryMah} mAh` : sm.releaseYear.toString();
    return {
      categoryLabel: 'Smartphone',
      categoryTextColor: 'text-purple-400',
      dotColor: 'bg-purple-400',
      chipBadge: `${sm.releaseYear} • ${sm.chipset.replace('Apple ', '')}`,
      metrics: [
        { label: 'Display', value: disp },
        { label: 'RAM', value: mem },
        { label: 'Battery', value: bat },
      ],
    };
  }

  const formattedCategory = toTitleCase(prod.category.replace(/-/g, ' '));
  return {
    categoryLabel: formattedCategory,
    categoryTextColor: 'text-ink-secondary',
    dotColor: 'bg-[#00ff88]',
    chipBadge: prod.brandId.toUpperCase(),
    metrics: [
      { label: 'Category', value: formattedCategory },
      { label: 'Brand', value: prod.brandId.toUpperCase() },
      { label: 'Spec', value: toTitleCase(prod.tags[2] || prod.modelNumber || 'Standard') },
    ],
  };
}

const ProductExplorerCard = React.memo(function ProductExplorerCard({
  prod,
  inDock,
  onToggleDock,
}: {
  prod: ProductComplete;
  inDock: boolean;
  onToggleDock: (prod: ProductComplete) => void;
}) {
  const telemetry = useMemo(() => getHardwareTelemetry(prod), [prod]);

  return (
    <GlassCard
      hoverLift
      className="hw-grid-card p-4 rounded-2xl flex flex-col justify-between group contain-paint relative overflow-hidden transition-all duration-300 hover:border-[#00ff88]/40 hover:shadow-[0_0_24px_rgba(0,255,136,0.12)]"
    >
      <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full duration-1000 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent pointer-events-none transition-transform ease-out z-20" />

      <div>
        <div className="flex items-center justify-between gap-2 text-xs mb-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`inline-flex items-center gap-1.5 font-sans font-semibold truncate ${telemetry.categoryTextColor}`}>
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${telemetry.dotColor}`} />
              <span>{telemetry.categoryLabel}</span>
            </span>
            {prod.cpuSpecs?.npuTOPS && prod.cpuSpecs.npuTOPS > 0 ? (
              <span className="text-xs font-mono text-purple-400 shrink-0">{prod.cpuSpecs.npuTOPS} TOPS</span>
            ) : null}
          </div>

          <span className="text-ink-muted font-mono text-xs truncate max-w-[120px] group-hover:text-[#00ff88] transition-colors">
            {telemetry.chipBadge}
          </span>
        </div>

        <Link
          href={`/product/${prod.slug}`}
          title={prod.name}
          className="text-base font-display font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors line-clamp-1 block cursor-pointer"
        >
          {prod.name}
        </Link>

        <div className="mt-3 grid grid-cols-3 gap-2 py-2 px-2.5 rounded-xl bg-white/[0.03] border border-border-subtle/50">
          {telemetry.metrics.map((m, idx) => (
            <div key={idx} className="min-w-0">
              <div className="text-xs font-sans text-ink-muted truncate">{m.label}</div>
              <div className="text-xs font-mono font-semibold text-ink-primary truncate mt-0.5">{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
            Estimated Market Price
          </div>
          <div className="text-sm sm:text-base font-mono font-bold text-ink-primary tabular-nums truncate mt-0.5">
            {formatProductPriceRangeINR(prod)}
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <motion.button
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => onToggleDock(prod)}
            className={`px-3 py-1.5 min-h-[38px] rounded-full text-xs font-sans font-medium flex items-center gap-1.5 transition-all cursor-pointer border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] ${
              inDock ? 'text-[#00ff88] font-semibold' : 'text-ink-secondary hover:text-[#00ff88]'
            }`}
          >
            {inDock ? <Check className="w-3.5 h-3.5 text-[#00ff88]" /> : <Plus className="w-3.5 h-3.5 text-[#00ff88]" />}
            <span>{inDock ? 'Docked' : 'Compare'}</span>
          </motion.button>

          <Link
            href={`/product/${prod.slug}`}
            className="w-9 h-9 rounded-full border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_12px_rgba(0,255,136,0.2)] flex items-center justify-center text-ink-muted hover:text-[#00ff88] transition-all cursor-pointer group/arrow"
            title="View Full Specifications"
          >
            <ArrowRight className="w-3.5 h-3.5 group-hover/arrow:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </GlassCard>
  );
});

type SortOption =
  | 'price-asc'
  | 'price-desc'
  | 'name'
  | 'newest'
  | 'benchmark-cpu'
  | 'benchmark-thread'
  | 'lowest-power'
  | 'battery-desc'
  | 'refresh-desc'
  | 'display-desc';

const SMARTPHONE_YEARS = Array.from({ length: 20 }, (_, i) => String(2026 - i));
const SMARTPHONE_BRAND_IDS = new Set([
  'apple', 'samsung', 'google', 'oneplus', 'xiaomi', 'iqoo', 'nothing',
  'redmi', 'poco', 'realme', 'vivo', 'motorola', 'oppo', 'infinix', 'tecno', 'lava'
]);

function ExplorerContent({
  categories,
  brands,
  initialProducts,
  totalCatalogCount,
}: {
  categories: ProductCategory[];
  brands: Brand[];
  initialProducts: ProductComplete[];
  totalCatalogCount: number;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { addProduct, removeProduct, isInComparison } = useComparison();

  const categoryParam = searchParams.get('category') as CategorySlug | null;
  const brandParam = searchParams.get('brand');
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug | 'all'>(categoryParam || 'all');
  const [selectedBrand, setSelectedBrand] = useState<string>(brandParam || 'all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [maxPrice, setMaxPrice] = useState<number>(800000);
  const [phoneYear, setPhoneYear] = useState<string>('all');
  const [phoneChipset, setPhoneChipset] = useState<string>('all');
  const [phoneMinRam, setPhoneMinRam] = useState<string>('all');
  const [phoneMinStorage, setPhoneMinStorage] = useState<string>('all');
  const [phoneDisplay, setPhoneDisplay] = useState<string>('all');

  const [products, setProducts] = useState<ProductComplete[]>(initialProducts);
  const [totalMatches, setTotalMatches] = useState<number>(totalCatalogCount);
  const [isFetching, setIsFetching] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(6);

  const cacheRef = useRef<Map<string, { products: ProductComplete[]; total: number }>>(new Map());
  const abortRef = useRef<AbortController | null>(null);
  const isDefaultInitial =
    selectedCategory === 'all' &&
    selectedBrand === 'all' &&
    !searchQuery &&
    maxPrice === 800000 &&
    phoneYear === 'all' &&
    phoneChipset === 'all' &&
    phoneMinRam === 'all' &&
    phoneMinStorage === 'all' &&
    phoneDisplay === 'all' &&
    sortBy === 'newest';

  const buildFilterQueryParams = useCallback((offsetVal: number, limitVal: number) => {
    const params = new URLSearchParams({
      category: selectedCategory,
      brand: selectedBrand,
      q: searchQuery.trim(),
      sort: sortBy,
      maxPrice: String(maxPrice),
      offset: String(offsetVal),
      limit: String(limitVal),
    });
    if (selectedCategory === 'smartphones') {
      if (phoneYear !== 'all') params.set('year', phoneYear);
      if (phoneChipset !== 'all') params.set('chipset', phoneChipset);
      if (phoneMinRam !== 'all') params.set('minRamGB', phoneMinRam);
      if (phoneMinStorage !== 'all') params.set('minStorageGB', phoneMinStorage);
      if (phoneDisplay !== 'all') params.set('displayBucket', phoneDisplay);
    }
    return params.toString();
  }, [selectedCategory, selectedBrand, searchQuery, sortBy, maxPrice, phoneYear, phoneChipset, phoneMinRam, phoneMinStorage, phoneDisplay]);

  useEffect(() => {
    setVisibleCount(6);
    if (isDefaultInitial) {
      setProducts(initialProducts);
      setTotalMatches(totalCatalogCount);
      return;
    }

    const qs = buildFilterQueryParams(0, 24);

    const cached = cacheRef.current.get(qs);
    if (cached) {
      setProducts(cached.products);
      setTotalMatches(cached.total);
      return;
    }

    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsFetching(true);

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?${qs}`, { signal: controller.signal });
        if (!res.ok) return;
        const data = await res.json();
        if (!controller.signal.aborted && data.success) {
          cacheRef.current.set(qs, { products: data.products, total: data.total });
          setProducts(data.products);
          setTotalMatches(data.total);
        }
      } catch {
        // Ignore aborted fetches
      } finally {
        if (!controller.signal.aborted) setIsFetching(false);
      }
    }, searchQuery ? 120 : 0);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [buildFilterQueryParams, searchQuery, isDefaultInitial, initialProducts, totalCatalogCount]);

  const fetchMoreBatch = async (batchSize: number) => {
    setIsFetching(true);
    try {
      const qs = buildFilterQueryParams(products.length, batchSize);
      const res = await fetch(`/api/products?${qs}`);
      if (!res.ok) return 0;
      const data = await res.json();
      if (data.success && data.products?.length) {
        const added = data.products as ProductComplete[];
        setProducts((prev) => [...prev, ...added]);
        setTotalMatches(data.total);
        return added.length;
      }
      return 0;
    } finally {
      setIsFetching(false);
    }
  };

  const handleShowMore = async () => {
    if (visibleCount < products.length) {
      setVisibleCount((prev) => Math.min(prev + 12, products.length));
      return;
    }
    const addedCount = await fetchMoreBatch(24);
    if (addedCount > 0) {
      setVisibleCount((prev) => prev + Math.min(12, addedCount));
    }
  };

  const handleShowAll = async () => {
    if (products.length < totalMatches) {
      const remaining = Math.min(60, totalMatches - products.length);
      const addedCount = await fetchMoreBatch(remaining);
      setVisibleCount(products.length + addedCount);
    } else {
      setVisibleCount(products.length);
    }
  };

  const visibleProducts = useMemo(() => products.slice(0, visibleCount), [products, visibleCount]);
  const hasMoreToShow = visibleCount < products.length || products.length < totalMatches;

  const handleToggleDock = useCallback(
    (prod: ProductComplete) => {
      if (isInComparison(prod.id)) {
        removeProduct(prod.id);
      } else {
        addProduct(prod);
      }
    },
    [isInComparison, addProduct, removeProduct]
  );

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setSearchQuery('');
    setMaxPrice(800000);
    setPhoneYear('all');
    setPhoneChipset('all');
    setPhoneMinRam('all');
    setPhoneMinStorage('all');
    setPhoneDisplay('all');
    setSortBy('newest');
    router.push('/explorer');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        align="center"
        kicker="HARDWARE CATALOGUE REPOSITORY"
        badge="NODE_04"
        badgeVariant="green"
        title="Silicon & Component Explorer"
        description="Filter And Cross-Reference Verified Processors, Graphics Silicon, Memory, Motherboards, And NVMe Drives With Indian Market Pricing."
        searchBar={<UniversalSearchBar placeholder="Search Across All Hardware Categories..." />}
      />

      <div className="max-w-7xl mx-auto mt-6 space-y-4">
        <ScrollReveal
          distance={10}
          duration={0.35}
          className="p-3.5 rounded-2xl liquid-glass flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 text-xs font-mono px-4 sm:px-5"
        >
          <div className="text-ink-secondary flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full shrink-0 ${isFetching ? 'bg-amber-400 animate-ping' : 'bg-[#00ff88] animate-pulse'}`} />
            <span>
              {isFetching ? 'Updating Catalogue...' : (
                <>
                  Showing <span className="text-[#00ff88] font-bold">{visibleProducts.length.toLocaleString()}</span> Of{' '}
                  <span className="text-ink-primary font-semibold">{totalMatches.toLocaleString()}</span> Verified Hardware Units
                </>
              )}
            </span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
            <Select
              value={selectedCategory}
              onChange={(e) => {
                const nextCat = e.target.value as CategorySlug | 'all';
                setSelectedCategory(nextCat);
                setSelectedBrand('all');
                setPhoneYear('all');
                setPhoneChipset('all');
                setPhoneMinRam('all');
                setPhoneMinStorage('all');
                setPhoneDisplay('all');
                setMaxPrice(800000);
                if (nextCat !== 'smartphones' && (sortBy === 'battery-desc' || sortBy === 'refresh-desc' || sortBy === 'display-desc')) {
                  setSortBy('newest');
                }
              }}
              className="w-full sm:w-56"
              options={[
                { value: 'all', label: `All Components (${totalCatalogCount})` },
                ...categories.map((cat) => ({ value: cat.slug, label: `${cat.name} (${cat.itemCount})` })),
              ]}
            />
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full sm:w-52"
              options={
                selectedCategory === 'smartphones'
                  ? [
                      { value: 'newest', label: 'Sort: Latest Release' },
                      { value: 'price-asc', label: 'Price: Low To High' },
                      { value: 'price-desc', label: 'Price: High To Low' },
                      { value: 'battery-desc', label: 'Battery Capacity (mAh)' },
                      { value: 'refresh-desc', label: 'Refresh Rate (Hz)' },
                      { value: 'display-desc', label: 'Display Size (Inches)' },
                      { value: 'name', label: 'Brand / Model Name' },
                    ]
                  : [
                      { value: 'newest', label: 'Sort: Latest Release' },
                      { value: 'benchmark-cpu', label: 'Sort: Highest Multi-Thread' },
                      { value: 'benchmark-thread', label: 'Sort: Highest Single-Thread' },
                      { value: 'lowest-power', label: 'Sort: Lowest TDP / Power' },
                      { value: 'price-asc', label: 'Price: Low To High' },
                      { value: 'price-desc', label: 'Price: High To Low' },
                      { value: 'name', label: 'Product Name' },
                    ]
              }
            />
          </div>
        </ScrollReveal>

        {selectedCategory === 'smartphones' && (
          <div className="p-3.5 sm:px-5 rounded-2xl liquid-glass border border-purple-500/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2.5 text-xs font-mono">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter Model, Chipset..."
              className="px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-ink-primary placeholder:text-ink-muted focus:outline-none focus:border-[#00ff88]/50 min-h-[38px]"
            />
            <Select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              options={[
                { value: 'all', label: 'All Brands' },
                ...brands
                  .filter((b) => SMARTPHONE_BRAND_IDS.has(b.id))
                  .map((b) => ({ value: b.id, label: b.name })),
              ]}
            />
            <Select
              value={phoneYear}
              onChange={(e) => setPhoneYear(e.target.value)}
              options={[
                { value: 'all', label: 'Any Year (2007–26)' },
                ...SMARTPHONE_YEARS.map((y) => ({ value: y, label: y })),
              ]}
            />
            <Select
              value={phoneChipset}
              onChange={(e) => setPhoneChipset(e.target.value)}
              options={[
                { value: 'all', label: 'Any Chipset' },
                { value: 'Apple A20', label: 'Apple A20 Pro' },
                { value: 'Apple A19', label: 'Apple A19 / Pro' },
                { value: 'Apple A18', label: 'Apple A18 / Pro' },
                { value: 'Apple A17', label: 'Apple A17 Pro' },
                { value: 'Apple A16', label: 'Apple A16 Bionic' },
                { value: 'Apple A15', label: 'Apple A15 Bionic' },
                { value: 'Snapdragon 8 Elite', label: 'Snapdragon 8 Elite' },
                { value: 'Snapdragon 8 Gen', label: 'Snapdragon 8 Gen' },
                { value: 'Dimensity', label: 'MediaTek Dimensity' },
                { value: 'Tensor', label: 'Google Tensor' },
                { value: 'Exynos', label: 'Samsung Exynos' },
              ]}
            />
            <Select
              value={phoneMinRam}
              onChange={(e) => setPhoneMinRam(e.target.value)}
              options={[
                { value: 'all', label: 'Any RAM' },
                { value: '4', label: '4 GB+ RAM' },
                { value: '6', label: '6 GB+ RAM' },
                { value: '8', label: '8 GB+ RAM' },
                { value: '12', label: '12 GB+ RAM' },
                { value: '16', label: '16 GB+ RAM' },
              ]}
            />
            <Select
              value={phoneMinStorage}
              onChange={(e) => setPhoneMinStorage(e.target.value)}
              options={[
                { value: 'all', label: 'Any Storage' },
                { value: '64', label: '64 GB+' },
                { value: '128', label: '128 GB+' },
                { value: '256', label: '256 GB+' },
                { value: '512', label: '512 GB+' },
                { value: '1024', label: '1 TB+' },
              ]}
            />
            <div className="flex gap-2">
              <Select
                value={phoneDisplay}
                onChange={(e) => setPhoneDisplay(e.target.value)}
                className="flex-1"
                options={[
                  { value: 'all', label: 'Any Size' },
                  { value: 'compact', label: 'Compact (≤6.1")' },
                  { value: 'standard', label: 'Mid (6.2–6.6")' },
                  { value: 'large', label: 'Large (>6.6")' },
                ]}
              />
              <Select
                value={String(maxPrice)}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="flex-1"
                options={[
                  { value: '800000', label: 'Any ₹' },
                  { value: '25000', label: '≤₹25k' },
                  { value: '50000', label: '≤₹50k' },
                  { value: '85000', label: '≤₹85k' },
                  { value: '130000', label: '≤₹1.3L' },
                  { value: '180000', label: '≤₹1.8L' },
                ]}
              />
            </div>
          </div>
        )}

        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 transition-opacity duration-150 ${
            isFetching ? 'opacity-70' : 'opacity-100'
          }`}
        >
          {visibleProducts.map((prod) => (
            <ProductExplorerCard
              key={prod.id}
              prod={prod}
              inDock={isInComparison(prod.id)}
              onToggleDock={handleToggleDock}
            />
          ))}
        </div>

        {(hasMoreToShow || visibleCount > 6) && (
          <div className="flex flex-wrap items-center justify-center gap-3 pt-6">
            {hasMoreToShow && (
              <>
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={isFetching}
                  onClick={handleShowMore}
                  className="px-5 py-2.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_16px_rgba(0,255,136,0.2)] text-xs font-sans font-medium text-ink-primary hover:text-[#00ff88] inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-[#00ff88]" />
                  <span>{isFetching ? 'Loading...' : 'Show More'}</span>
                </motion.button>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  disabled={isFetching}
                  onClick={handleShowAll}
                  className="px-5 py-2.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 hover:border-[#00ff88]/60 hover:bg-[#00ff88]/20 hover:shadow-[0_0_16px_rgba(0,255,136,0.22)] text-xs font-sans font-semibold text-[#00ff88] inline-flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                >
                  <span>
                    {totalMatches <= 84
                      ? `Show All (${totalMatches.toLocaleString()})`
                      : visibleCount < products.length
                      ? `Show All Loaded (${products.length})`
                      : `Load More (+${Math.min(60, totalMatches - products.length)})`}
                  </span>
                </motion.button>
              </>
            )}

            {visibleCount > 6 && (
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => setVisibleCount(6)}
                className="px-5 py-2.5 rounded-full bg-white/[0.03] border border-white/10 hover:border-white/25 text-xs font-sans font-medium text-ink-secondary hover:text-ink-primary inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <ChevronUp className="w-3.5 h-3.5" />
                <span>Show Less</span>
              </motion.button>
            )}
          </div>
        )}

        {products.length === 0 && !isFetching && (
          <EmptyState
            icon={<Search className="w-6 h-6 text-ink-muted" />}
            title="No Matching Hardware SKUs Found"
            description="No Components Matched Your Criteria. Clear Your Search Or Reset Filters To Explore The Catalog."
            action={
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-full bg-[#00ff88]/10 border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/20 hover:shadow-[0_0_14px_rgba(0,255,136,0.2)] text-[#00ff88] text-xs font-sans font-medium transition-all cursor-pointer"
              >
                Reset All Explorer Filters
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}

export function ExplorerClient(props: {
  categories: ProductCategory[];
  brands: Brand[];
  initialProducts: ProductComplete[];
  totalCatalogCount: number;
}) {
  return (
    <Suspense fallback={<div className="p-10 text-center font-mono text-xs text-ink-muted">Loading Explorer Silicon Repository...</div>}>
      <ExplorerContent {...props} />
    </Suspense>
  );
}
