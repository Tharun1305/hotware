import { 
  PRODUCTS, 
  BRANDS, 
  CATEGORIES, 
  NEWS_ARTICLES, 
  GLOSSARY_TERMS 
} from './hardwareData';
import { 
  ProductComplete, 
  Brand, 
  ProductCategory, 
  CategorySlug, 
  NewsArticle, 
  GlossaryTerm 
} from '@/types/hardware';

export type CatalogSortOption =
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

export interface ProductPickerItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  modelNumber?: string;
  currentLowestPriceINR?: number;
  estimatedPriceMinINR?: number;
  estimatedPriceMaxINR?: number;
  hasLiveRetailerData?: boolean;
  specsHighlight?: string;
  generation?: string;
  tags?: string[];
  brand?: string;
}

// Pre-computed O(1) lookup indices and category caches to avoid linear scans over 6,000+ SKUs
const PRODUCTS_BY_ID = new Map<string, ProductComplete>(PRODUCTS.map(p => [p.id, p]));
const PRODUCTS_BY_SLUG = new Map<string, ProductComplete>(PRODUCTS.map(p => [p.slug, p]));
const CACHED_BRAND_COUNTS = new Map<string, number>();
for (const p of PRODUCTS) {
  CACHED_BRAND_COUNTS.set(p.brandId, (CACHED_BRAND_COUNTS.get(p.brandId) || 0) + 1);
}

/**
 * Strips heavy 180-day priceHistory arrays from catalog listing/comparison payloads
 * so SSR props and paginated API responses stay compact on mobile connections.
 */
export function stripListTelemetry(p: ProductComplete): ProductComplete {
  if (!p.priceHistory || p.priceHistory.length === 0) return p;
  return { ...p, priceHistory: [] };
}
const CACHED_CPUS = PRODUCTS.filter(p => (p.category === 'cpus' || p.category === 'desktop-cpus' || p.category === 'laptop-cpus') && p.cpuSpecs !== undefined);
const CACHED_GPUS = PRODUCTS.filter(p => (p.category === 'gpus' || p.category === 'desktop-gpus' || p.category === 'laptop-gpus') && p.gpuSpecs !== undefined);
const CACHED_LAPTOPS = PRODUCTS.filter(p => p.category === 'laptops' && p.laptopSpecs !== undefined);
const CACHED_SMARTPHONES = PRODUCTS.filter(p => p.category === 'smartphones' && p.smartphoneSpecs !== undefined);
const CACHED_CATEGORIES: ProductCategory[] = CATEGORIES.map(cat => ({
  ...cat,
  itemCount: PRODUCTS.filter(p => {
    if (cat.slug === 'cpus') return p.category === 'cpus' || p.category === 'desktop-cpus' || p.category === 'laptop-cpus';
    if (cat.slug === 'gpus') return p.category === 'gpus' || p.category === 'desktop-gpus' || p.category === 'laptop-gpus';
    return p.category === cat.slug;
  }).length
}));

export function toProductPickerItem(p: ProductComplete): ProductPickerItem {
  const cpuS = p.cpuSpecs;
  const gpuS = p.gpuSpecs;
  const lapS = p.laptopSpecs;
  const smS = p.smartphoneSpecs;

  let specsHighlight = '';
  if (cpuS) {
    specsHighlight = `${cpuS.totalCores}C/${cpuS.threads}T • ${cpuS.maxBoostClockGHz}GHz • ${cpuS.basePowerTDPWatts}W`;
  } else if (gpuS) {
    specsHighlight = `${gpuS.vramGB}GB ${gpuS.vramType} • ${gpuS.tgpWatts?.typical || 0}W TGP`;
  } else if (lapS) {
    specsHighlight = `${lapS.gpuModel} (${lapS.gpuConfiguredTGPWatts}W TGP) • ${lapS.ramGB}GB`;
  } else if (smS) {
    specsHighlight = `${smS.chipset} • ${smS.displaySizeInches ? `${smS.displaySizeInches}"` : smS.displayType} • ${smS.releaseYear}`;
  } else {
    specsHighlight = p.shortSummary?.slice(0, 60) || '';
  }

  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    modelNumber: p.modelNumber,
    currentLowestPriceINR: p.currentLowestPriceINR,
    estimatedPriceMinINR: p.estimatedPriceMinINR,
    estimatedPriceMaxINR: p.estimatedPriceMaxINR,
    hasLiveRetailerData: p.hasLiveRetailerData,
    specsHighlight,
    generation: p.cpuSpecs?.architecture || p.gpuSpecs?.architecture || p.brandId,
    tags: p.tags,
    brand: p.brandId,
  };
}

export class HardwareRepository {
  // Products
  static getAllProducts(): ProductComplete[] {
    return PRODUCTS;
  }

  static getTotalCount(): number {
    return PRODUCTS.length;
  }

  static getProductsByCategory(category: CategorySlug): ProductComplete[] {
    if (category === 'cpus') {
      return CACHED_CPUS;
    }
    if (category === 'gpus') {
      return CACHED_GPUS;
    }
    if (category === 'smartphones') {
      return CACHED_SMARTPHONES;
    }
    return PRODUCTS.filter(p => p.category === category);
  }

  static getProductBySlug(slug: string): ProductComplete | undefined {
    return PRODUCTS_BY_SLUG.get(slug);
  }

  static getProductById(id: string): ProductComplete | undefined {
    return PRODUCTS_BY_ID.get(id);
  }

  static queryCatalog(options: {
    category?: string;
    brand?: string;
    query?: string;
    maxPrice?: number;
    year?: number;
    chipset?: string;
    minRamGB?: number;
    minStorageGB?: number;
    displayBucket?: 'compact' | 'standard' | 'large';
    sortBy?: CatalogSortOption;
    offset?: number;
    limit?: number;
  }): { items: ProductComplete[]; total: number } {
    const {
      category = 'all',
      brand = 'all',
      query = '',
      maxPrice,
      year,
      chipset,
      minRamGB,
      minStorageGB,
      displayBucket,
      sortBy = 'newest',
      offset = 0,
      limit = 24,
    } = options;

    const q = query.toLowerCase().trim();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const brandLower = brand.toLowerCase();
    const chipsetLower = chipset?.toLowerCase().trim();

    const filtered = PRODUCTS.filter(p => {
      let matchCat = category === 'all' || p.category === category;
      if (category === 'cpus') {
        matchCat = p.category === 'cpus' || p.category === 'desktop-cpus' || p.category === 'laptop-cpus';
      } else if (category === 'gpus') {
        matchCat = p.category === 'gpus' || p.category === 'desktop-gpus' || p.category === 'laptop-gpus';
      }
      if (!matchCat) return false;

      if (brand !== 'all' && p.brandId.toLowerCase() !== brandLower) return false;
      if (maxPrice !== undefined && maxPrice < 800000) {
        const minBound = p.estimatedPriceMinINR ?? p.currentLowestPriceINR;
        if (minBound > maxPrice) return false;
      }

      if (year && p.smartphoneSpecs?.releaseYear !== year) return false;
      if (chipsetLower && !(p.smartphoneSpecs?.chipset || '').toLowerCase().includes(chipsetLower)) return false;
      if (minRamGB && (p.smartphoneSpecs?.ramMaxGB ?? 0) < minRamGB) return false;
      if (minStorageGB && (p.smartphoneSpecs?.storageMaxGB ?? 0) < minStorageGB) return false;
      if (displayBucket && p.smartphoneSpecs) {
        const size = p.smartphoneSpecs.displaySizeInches;
        if (size === undefined) return false;
        if (displayBucket === 'compact' && size > 6.1) return false;
        if (displayBucket === 'standard' && (size <= 6.1 || size > 6.6)) return false;
        if (displayBucket === 'large' && size <= 6.6) return false;
      }

      if (tokens.length > 0) {
        const hay = `${p.name} ${p.modelNumber} ${p.brandId} ${p.tags.join(' ')} ${p.cpuSpecs?.productFamily || ''} ${p.cpuSpecs?.architecture || ''} ${p.gpuSpecs?.architecture || ''} ${p.smartphoneSpecs?.chipset || ''} ${p.smartphoneSpecs?.series || ''}`.toLowerCase();
        if (!tokens.every(tok => hay.includes(tok))) return false;
      }

      return true;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'benchmark-cpu') {
        const scoreB = b.benchmarks?.cpuMark || b.benchmarks?.cinebenchR23MultiCore || 0;
        const scoreA = a.benchmarks?.cpuMark || a.benchmarks?.cinebenchR23MultiCore || 0;
        return scoreB - scoreA;
      }
      if (sortBy === 'benchmark-thread') {
        const scoreB = b.benchmarks?.threadMark || b.benchmarks?.cinebenchR23SingleCore || 0;
        const scoreA = a.benchmarks?.threadMark || a.benchmarks?.cinebenchR23SingleCore || 0;
        return scoreB - scoreA;
      }
      if (sortBy === 'lowest-power') {
        const powerA = a.cpuSpecs?.basePowerTDPWatts || a.gpuSpecs?.tgpWatts?.typical || 100;
        const powerB = b.cpuSpecs?.basePowerTDPWatts || b.gpuSpecs?.tgpWatts?.typical || 100;
        return powerA - powerB;
      }
      if (sortBy === 'battery-desc') {
        return (b.smartphoneSpecs?.batteryMah || 0) - (a.smartphoneSpecs?.batteryMah || 0);
      }
      if (sortBy === 'refresh-desc') {
        return (b.smartphoneSpecs?.refreshRateHz || 0) - (a.smartphoneSpecs?.refreshRateHz || 0);
      }
      if (sortBy === 'display-desc') {
        return (b.smartphoneSpecs?.displaySizeInches || 0) - (a.smartphoneSpecs?.displaySizeInches || 0);
      }
      if (sortBy === 'price-asc') {
        const aMin = a.estimatedPriceMinINR ?? a.currentLowestPriceINR;
        const bMin = b.estimatedPriceMinINR ?? b.currentLowestPriceINR;
        if (aMin <= 0 && bMin <= 0) return 0;
        if (aMin <= 0) return 1;
        if (bMin <= 0) return -1;
        return aMin - bMin;
      }
      if (sortBy === 'price-desc') {
        const aMax = a.estimatedPriceMaxINR ?? a.currentLowestPriceINR;
        const bMax = b.estimatedPriceMaxINR ?? b.currentLowestPriceINR;
        return bMax - aMax;
      }
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
    });

    return {
      items: filtered.slice(offset, offset + limit),
      total: filtered.length,
    };
  }

  static searchProducts(query: string, category?: CategorySlug, maxPrice?: number): ProductComplete[] {
    const STOP_WORDS = new Set([
      'tell', 'me', 'about', 'what', 'is', 'the', 'for', 'check', 'please', 'worth',
      'buying', 'buy', 'good', 'bad', 'specs', 'spec', 'review', 'analyse', 'analyze',
      'from', 'google', 'online', 'search', 'find', 'best', 'compare', 'vs', 'versus',
      'under', 'below', 'max', 'price', 'india', 'inr', 'and', 'or', 'a', 'an', 'in', 'of'
    ]);
    const q = query.toLowerCase().replace(/[-_/]/g, ' ').trim();
    const rawTokens = q.split(/\s+/).filter(Boolean);
    const tokens = rawTokens.filter(t => !STOP_WORDS.has(t));
    const effectiveTokens = tokens.length > 0 ? tokens : rawTokens;

    return PRODUCTS.filter(p => {
      const nameNorm = p.name.toLowerCase().replace(/[-_/]/g, ' ');
      const modelNorm = p.modelNumber.toLowerCase().replace(/[-_/]/g, ' ');
      const slugNorm = p.slug.replace(/-/g, ' ');
      const compactKey = `${p.name}${p.modelNumber}${p.slug}`.toLowerCase().replace(/[-\s_/]/g, '');
      const searchTarget = `${p.name} ${nameNorm} ${p.modelNumber} ${modelNorm} ${slugNorm} ${p.shortSummary} ${p.tags.join(' ')} ${p.cpuSpecs?.productFamily || ''} ${p.cpuSpecs?.architecture || ''} ${p.gpuSpecs?.architecture || ''} ${p.laptopSpecs?.cpuModel || ''} ${p.laptopSpecs?.gpuModel || ''} ${p.smartphoneSpecs?.chipset || ''} ${p.smartphoneSpecs?.series || ''}`.toLowerCase();

      const matchesQuery =
        effectiveTokens.length === 0 ||
        effectiveTokens.every(tok => searchTarget.includes(tok) || compactKey.includes(tok));

      let matchesCategory = true;
      if (category) {
        if (category === 'cpus') {
          matchesCategory = p.category === 'cpus' || p.category === 'desktop-cpus' || p.category === 'laptop-cpus';
        } else if (category === 'gpus') {
          matchesCategory = p.category === 'gpus' || p.category === 'desktop-gpus' || p.category === 'laptop-gpus';
        } else {
          matchesCategory = p.category === category;
        }
      }

      const matchesPrice = !maxPrice || (p.estimatedPriceMinINR ?? p.currentLowestPriceINR) <= maxPrice;

      return matchesQuery && matchesCategory && matchesPrice;
    });
  }

  static getCPUs(): ProductComplete[] {
    return CACHED_CPUS;
  }

  static getGPUs(): ProductComplete[] {
    return CACHED_GPUS;
  }

  static getLaptops(): ProductComplete[] {
    return CACHED_LAPTOPS;
  }

  static getSmartphones(): ProductComplete[] {
    return CACHED_SMARTPHONES;
  }

  static getMotherboards(): ProductComplete[] {
    return PRODUCTS.filter(p => p.category === 'motherboards');
  }

  static getStorage(): ProductComplete[] {
    return PRODUCTS.filter(p => p.category === 'ssds' || p.category === 'hdds');
  }

  static getPowerSupplies(): ProductComplete[] {
    return PRODUCTS.filter(p => p.category === 'power-supplies');
  }

  static getCoolers(): ProductComplete[] {
    return PRODUCTS.filter(p => p.category === 'cooling');
  }

  static getMonitors(): ProductComplete[] {
    return PRODUCTS.filter(p => p.category === 'monitors');
  }

  // Brands
  static getAllBrands(): Brand[] {
    return BRANDS;
  }

  static getBrandBySlug(slug: string): Brand | undefined {
    return BRANDS.find(b => b.slug === slug);
  }

  static getBrandById(id: string): Brand | undefined {
    return BRANDS.find(b => b.id === id);
  }

  static getProductsByBrand(brandId: string): ProductComplete[] {
    return PRODUCTS.filter(p => p.brandId === brandId);
  }

  static getBrandProductCount(brandId: string): number {
    return CACHED_BRAND_COUNTS.get(brandId) || 0;
  }

  // Categories
  static getAllCategories(): ProductCategory[] {
    return CACHED_CATEGORIES;
  }

  // News
  static getAllNews(limit?: number): NewsArticle[] {
    const sorted = [...NEWS_ARTICLES].sort((a, b) => 
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    return limit ? sorted.slice(0, limit) : sorted;
  }

  static getNewsByBrand(brandId: string): NewsArticle[] {
    return NEWS_ARTICLES.filter(n => n.relatedBrandId === brandId);
  }

  static getNewsArticleBySlug(slug: string): NewsArticle | undefined {
    return NEWS_ARTICLES.find(n => n.slug === slug);
  }

  // Glossary
  static getAllGlossaryTerms(): GlossaryTerm[] {
    return GLOSSARY_TERMS;
  }

  static getGlossaryTermBySlug(slug: string): GlossaryTerm | undefined {
    return GLOSSARY_TERMS.find(g => g.slug === slug);
  }

  // Price analytics highlights
  static getPriceHighlights(): Array<{
    product: ProductComplete;
    currentPrice: number;
    startPrice: number;
    percentChange: number;
    isDrop: boolean;
  }> {
    const list: Array<{
      product: ProductComplete;
      currentPrice: number;
      startPrice: number;
      percentChange: number;
      isDrop: boolean;
    }> = [];

    for (const p of PRODUCTS) {
      const history = p.priceHistory;
      if (!history || history.length < 2) continue;
      
      const oldest = history[0].priceINR;
      const latest = p.currentLowestPriceINR;
      const diff = latest - oldest;
      const percentChange = Number(((diff / oldest) * 100).toFixed(1));
      
      list.push({
        product: p,
        currentPrice: latest,
        startPrice: oldest,
        percentChange,
        isDrop: diff < 0
      });
    }

    return list;
  }
}
