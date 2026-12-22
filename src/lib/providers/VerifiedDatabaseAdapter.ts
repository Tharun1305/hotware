import { ProductComplete, CategorySlug } from '@/types/hardware';
import { 
  HardwareProviderAdapter, 
  SearchOptions, 
  SearchProviderResult, 
  SearchResultItem,
  SearchMatchType
} from './types';
import { PRODUCTS } from '@/lib/hardwareData';

export class VerifiedDatabaseAdapter implements HardwareProviderAdapter {
  id = 'verified-local-db';
  name = 'HOTWARE Verified Telemetry Database';
  priority = 100;

  async isAvailable(): Promise<boolean> {
    return true;
  }

  async search(query: string, options: SearchOptions = {}): Promise<SearchProviderResult> {
    const startTime = performance.now();
    const q = query.toLowerCase().trim();
    const { category, brandId, maxPriceINR, minPriceINR, limit = 20, offset = 0, specFilter } = options;

    let items = PRODUCTS;

    // Filter by category if supplied
    if (category) {
      if (category === 'cpus') {
        items = items.filter(p => p.category === 'cpus' || p.category === 'desktop-cpus' || p.category === 'laptop-cpus');
      } else if (category === 'gpus') {
        items = items.filter(p => p.category === 'gpus' || p.category === 'desktop-gpus' || p.category === 'laptop-gpus');
      } else {
        items = items.filter(p => p.category === category);
      }
    }

    // Filter by brand
    if (brandId) {
      items = items.filter(p => p.brandId.toLowerCase() === brandId.toLowerCase());
    }

    // Filter by price using estimated market range bounds
    if (maxPriceINR !== undefined) {
      items = items.filter(p => (p.estimatedPriceMinINR ?? p.currentLowestPriceINR) <= maxPriceINR);
    }
    if (minPriceINR !== undefined) {
      items = items.filter(p => (p.estimatedPriceMaxINR ?? p.currentLowestPriceINR) >= minPriceINR);
    }

    // Filter by spec keyword (e.g. "140W", "DDR5", "PCIe 5.0")
    if (specFilter) {
      const sf = specFilter.toLowerCase();
      items = items.filter(p => 
        p.tags.some(t => t.toLowerCase().includes(sf)) ||
        p.shortSummary.toLowerCase().includes(sf) ||
        (p.cpuSpecs && JSON.stringify(p.cpuSpecs).toLowerCase().includes(sf)) ||
        (p.gpuSpecs && JSON.stringify(p.gpuSpecs).toLowerCase().includes(sf)) ||
        (p.laptopSpecs && JSON.stringify(p.laptopSpecs).toLowerCase().includes(sf)) ||
        (p.smartphoneSpecs && JSON.stringify(p.smartphoneSpecs).toLowerCase().includes(sf))
      );
    }

    // Score and rank matches
    const scoredResults: SearchResultItem[] = [];
    let exactFound = false;

    for (const product of items) {
      const nameLower = product.name.toLowerCase();
      const modelLower = product.modelNumber.toLowerCase();
      const summaryLower = product.shortSummary.toLowerCase();
      const tagsJoined = product.tags.join(' ').toLowerCase();

      let score = 0;
      let matchType: SearchMatchType = 'PARTIAL';
      const matchedFields: string[] = [];

      // Check for exact model match
      if (modelLower === q || nameLower === q) {
        score = 100;
        matchType = 'EXACT_MODEL';
        matchedFields.push('modelNumber');
        exactFound = true;
      }
      // Check for exact substring match in name
      else if (nameLower.includes(q)) {
        score = 80;
        matchType = nameLower.startsWith(q) ? 'EXACT_VARIANT' : 'FAMILY_MATCH';
        matchedFields.push('name');
      }
      // Check model number contains query
      else if (modelLower.includes(q)) {
        score = 75;
        matchType = 'EXACT_MODEL';
        matchedFields.push('modelNumber');
      }
      // Check tags
      else if (tagsJoined.includes(q)) {
        score = 50;
        matchType = 'SPEC_MATCH';
        matchedFields.push('tags');
      }
      // Check summary
      else if (summaryLower.includes(q)) {
        score = 30;
        matchType = 'PARTIAL';
        matchedFields.push('summary');
      }
      // Multi-token match (e.g. "intel i5 12", "RTX 3050 Laptop")
      else {
        const tokens = q.split(/\s+/).filter(Boolean);
        const normName = nameLower.replace(/[-_/]/g, ' ');
        const normModel = modelLower.replace(/[-_/]/g, ' ');
        const matchCount = tokens.filter(tok => 
          nameLower.includes(tok) || 
          normName.includes(tok) ||
          modelLower.includes(tok) || 
          normModel.includes(tok) ||
          tagsJoined.includes(tok)
        ).length;

        if (matchCount > 0) {
          const ratio = matchCount / tokens.length;
          score = ratio === 1 ? 85 : ratio * 45;
          matchType = ratio === 1 ? 'FAMILY_MATCH' : 'PARTIAL';
          matchedFields.push('multiToken');
          if (ratio === 1) exactFound = true;
        }
      }

      if (score > 0 || !q) {
        // Variant highlight detection
        let variantHighlight: string | undefined;
        if (product.gpuSpecs?.isLaptopGPU || product.category === 'laptop-gpus') {
          variantHighlight = `Laptop GPU (${product.gpuSpecs?.vramGB || 6}GB • ${product.gpuSpecs?.tgpWatts.typical || 75}W TGP)`;
        } else if (product.category === 'desktop-gpus' || (product.gpuSpecs && !product.gpuSpecs.isLaptopGPU)) {
          variantHighlight = `Desktop GPU (${product.gpuSpecs?.vramGB || 8}GB GDDR6 • ${product.gpuSpecs?.tgpWatts.typical || 115}W TDP)`;
        } else if (product.laptopSpecs) {
          variantHighlight = `${product.laptopSpecs.cpuCores}C/${product.laptopSpecs.cpuThreads}T • ${product.laptopSpecs.gpuConfiguredTGPWatts}W TGP • ${product.laptopSpecs.ramGB}GB RAM`;
        } else if (product.cpuSpecs) {
          variantHighlight = `${product.cpuSpecs.totalCores} Cores • ${product.cpuSpecs.socket} • ${product.cpuSpecs.basePowerTDPWatts}W TDP`;
        } else if (product.smartphoneSpecs) {
          const sm = product.smartphoneSpecs;
          variantHighlight = `${sm.chipset} • ${sm.ramOptions.join('/')} RAM • ${sm.releaseYear}`;
        }

        scoredResults.push({
          product,
          score: q ? score : 10,
          matchType,
          matchedFields,
          variantHighlight
        });
      }
    }

    // Sort by relevance score descending, breaking ties by newer release date so modern flagships rank first
    scoredResults.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.product.releaseDate.localeCompare(a.product.releaseDate);
    });

    const paginated = scoredResults.slice(offset, offset + limit);

    // If no direct results found or score is low, generate top alternatives in relevant category
    let alternatives: ProductComplete[] = [];
    if (paginated.length === 0 || !exactFound) {
      alternatives = await this.getAlternatives(query, 4);
    }

    const endTime = performance.now();

    return {
      query,
      exactMatchFound: exactFound,
      results: paginated,
      alternatives,
      totalCount: scoredResults.length,
      sourcesQueried: [this.name],
      providerLatencyMs: Math.round(endTime - startTime)
    };
  }

  async getProductBySlug(slug: string): Promise<ProductComplete | null> {
    const found = PRODUCTS.find(p => p.slug === slug);
    return found || null;
  }

  async getAlternatives(productOrQuery: string | ProductComplete, limit: number = 4): Promise<ProductComplete[]> {
    if (typeof productOrQuery === 'object') {
      const target = productOrQuery;
      return PRODUCTS
        .filter(p => p.id !== target.id && (p.category === target.category || p.brandId === target.brandId))
        .sort((a, b) => Math.abs(a.currentLowestPriceINR - target.currentLowestPriceINR) - Math.abs(b.currentLowestPriceINR - target.currentLowestPriceINR))
        .slice(0, limit);
    }

    // Query string alternative heuristic
    const q = (productOrQuery || '').toLowerCase();
    
    // Guess category from query
    let targetCat: CategorySlug | undefined;
    if (q.includes('rtx') || q.includes('gpu') || q.includes('radeon') || q.includes('graphics')) targetCat = 'gpus';
    else if (q.includes('ryzen') || q.includes('core') || q.includes('cpu') || q.includes('processor')) targetCat = 'cpus';
    else if (q.includes('laptop') || q.includes('notebook') || q.includes('victus') || q.includes('legion') || q.includes('macbook')) targetCat = 'laptops';
    else if (q.includes('ssd') || q.includes('nvme') || q.includes('storage') || q.includes('m.2')) targetCat = 'ssds';
    else if (q.includes('ram') || q.includes('ddr5') || q.includes('memory')) targetCat = 'ram';
    else if (q.includes('monitor') || q.includes('oled') || q.includes('display')) targetCat = 'monitors';
    else if (q.includes('cooler') || q.includes('aio') || q.includes('fan')) targetCat = 'cooling';
    else if (q.includes('power') || q.includes('psu') || q.includes('watt')) targetCat = 'power-supplies';
    else if (q.includes('motherboard') || q.includes('b650') || q.includes('z790')) targetCat = 'motherboards';

    if (targetCat) {
      return PRODUCTS.filter(p => p.category === targetCat || (targetCat === 'gpus' && (p.category === 'desktop-gpus' || p.category === 'laptop-gpus'))).slice(0, limit);
    }

    // Return trending enthusiast products as fallback
    return PRODUCTS.slice(0, limit);
  }
}

