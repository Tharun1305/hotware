import { ProductComplete } from '@/types/hardware';
import { 
  HardwareProviderAdapter, 
  SearchOptions, 
  SearchProviderResult 
} from './types';
import { PRODUCTS } from '@/lib/hardwareData';

export class ManufacturerDirectAdapter implements HardwareProviderAdapter {
  id = 'mfr-direct-specs';
  name = 'OEM & Manufacturer Direct Spec Telemetry';
  priority = 90;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchProviderResult> {
    const startTime = performance.now();
    const q = query.toLowerCase().trim();
    const { category, brandId, maxPriceINR, minPriceINR } = options;

    // Empty or single-char queries are handled by the primary verified DB adapter
    if (q.length < 2) {
      return {
        query,
        exactMatchFound: false,
        results: [],
        alternatives: [],
        totalCount: 0,
        sourcesQueried: [this.name],
        providerLatencyMs: 0
      };
    }

    let items = PRODUCTS;

    if (category) {
      if (category === 'cpus') {
        items = items.filter(p => p.category === 'cpus' || p.category === 'desktop-cpus' || p.category === 'laptop-cpus');
      } else if (category === 'gpus') {
        items = items.filter(p => p.category === 'gpus' || p.category === 'desktop-gpus' || p.category === 'laptop-gpus');
      } else {
        items = items.filter(p => p.category === category);
      }
    }
    if (brandId) {
      items = items.filter(p => p.brandId.toLowerCase() === brandId.toLowerCase());
    }
    if (maxPriceINR !== undefined) {
      items = items.filter(p => (p.estimatedPriceMinINR ?? p.currentLowestPriceINR) <= maxPriceINR);
    }
    if (minPriceINR !== undefined) {
      items = items.filter(p => (p.estimatedPriceMaxINR ?? p.currentLowestPriceINR) >= minPriceINR);
    }

    // Look for exact manufacturer part numbers (MPNs), respecting active category filters
    const matches = items.filter(p =>
      p.modelNumber.toLowerCase().includes(q)
    );

    const results = matches.map(product => {
      const exact = product.modelNumber.toLowerCase() === q;
      return {
        product,
        score: exact ? 98 : 90,
        matchType: 'EXACT_MODEL' as const,
        matchedFields: ['modelNumber'],
        variantHighlight: `MPN ${product.modelNumber} • ${product.verificationSource}`
      };
    });

    const endTime = performance.now();

    return {
      query,
      exactMatchFound: results.length > 0,
      results,
      alternatives: [],
      totalCount: results.length,
      sourcesQueried: [this.name],
      providerLatencyMs: Math.round(endTime - startTime)
    };
  }

  async getProductBySlug(slug: string): Promise<ProductComplete | null> {
    const product = PRODUCTS.find(p => p.slug === slug);
    return product || null;
  }

  async getAlternatives(productOrQuery: string | ProductComplete, limit: number = 4): Promise<ProductComplete[]> {
    return [];
  }
}

