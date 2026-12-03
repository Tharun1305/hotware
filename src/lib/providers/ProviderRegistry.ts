import { ProductComplete, CategorySlug } from '@/types/hardware';
import { 
  HardwareProviderAdapter, 
  SearchOptions, 
  SearchProviderResult, 
  SearchResultItem 
} from './types';
import { VerifiedDatabaseAdapter } from './VerifiedDatabaseAdapter';
import { ManufacturerDirectAdapter } from './ManufacturerDirectAdapter';

class ProviderRegistryService {
  private adapters: HardwareProviderAdapter[] = [];

  constructor() {
    // Register standard adapters
    this.registerAdapter(new VerifiedDatabaseAdapter());
    this.registerAdapter(new ManufacturerDirectAdapter());
  }

  registerAdapter(adapter: HardwareProviderAdapter) {
    // Avoid duplicate IDs
    this.adapters = this.adapters.filter(a => a.id !== adapter.id);
    this.adapters.push(adapter);
    // Sort by priority descending
    this.adapters.sort((a, b) => b.priority - a.priority);
  }

  getRegisteredAdapters(): { id: string; name: string; priority: number }[] {
    return this.adapters.map(a => ({ id: a.id, name: a.name, priority: a.priority }));
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchProviderResult> {
    const startTime = performance.now();
    const sourcesQueried: string[] = [];
    const resultMap = new Map<string, SearchResultItem>();
    let exactFound = false;

    // Query active adapters in priority order
    for (const adapter of this.adapters) {
      try {
        const available = await adapter.isAvailable();
        if (!available) continue;

        sourcesQueried.push(adapter.name);
        const res = await adapter.search(query, options);
        if (res.exactMatchFound) exactFound = true;

        for (const item of res.results) {
          const existing = resultMap.get(item.product.id);
          if (!existing || item.score > existing.score) {
            resultMap.set(item.product.id, item);
          }
        }
      } catch (err) {
        console.warn(`[HOTWARE ProviderRegistry] Adapter ${adapter.id} search failed:`, err);
      }
    }

    const merged = Array.from(resultMap.values());
    merged.sort((a, b) => b.score - a.score);

    const limit = options.limit || 20;
    const offset = options.offset || 0;
    const paginated = merged.slice(offset, offset + limit);

    // If no results or low confidence, fetch alternatives
    let alternatives: ProductComplete[] = [];
    if (paginated.length === 0 || !exactFound) {
      const primary = this.adapters[0];
      if (primary) {
        alternatives = await primary.getAlternatives(query, 4);
      }
    }

    const endTime = performance.now();

    return {
      query,
      exactMatchFound: exactFound,
      results: paginated,
      alternatives,
      totalCount: merged.length,
      sourcesQueried,
      providerLatencyMs: Math.round(endTime - startTime)
    };
  }

  async getProductBySlug(slug: string): Promise<ProductComplete | null> {
    for (const adapter of this.adapters) {
      try {
        const p = await adapter.getProductBySlug(slug);
        if (p) return p;
      } catch (err) {
        console.warn(`[HOTWARE ProviderRegistry] Adapter ${adapter.id} getProductBySlug failed:`, err);
      }
    }
    return null;
  }

  async getAlternatives(productOrQuery: string | ProductComplete, limit: number = 4): Promise<ProductComplete[]> {
    const primary = this.adapters[0];
    if (primary) {
      return primary.getAlternatives(productOrQuery, limit);
    }
    return [];
  }
}

export const ProviderRegistry = new ProviderRegistryService();

