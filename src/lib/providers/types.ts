import { ProductComplete, CategorySlug } from '@/types/hardware';

export type SearchMatchType = 
  | 'EXACT_MODEL' 
  | 'EXACT_VARIANT' 
  | 'FAMILY_MATCH' 
  | 'SPEC_MATCH' 
  | 'PARTIAL' 
  | 'ALTERNATIVE';

export interface SearchOptions {
  category?: CategorySlug;
  brandId?: string;
  maxPriceINR?: number;
  minPriceINR?: number;
  limit?: number;
  offset?: number;
  specFilter?: string; // e.g. "140W", "DDR5", "PCIe 5.0"
  includeAlternatives?: boolean;
}

export interface SearchResultItem {
  product: ProductComplete;
  score: number;
  matchType: SearchMatchType;
  matchedFields: string[];
  variantHighlight?: string; // e.g. "6GB Laptop GPU (75W TGP)" vs "8GB Desktop"
}

export interface SearchProviderResult {
  query: string;
  exactMatchFound: boolean;
  results: SearchResultItem[];
  alternatives: ProductComplete[];
  totalCount: number;
  sourcesQueried: string[];
  providerLatencyMs: number;
}

export interface HardwareProviderAdapter {
  id: string;
  name: string;
  priority: number;
  isAvailable(): Promise<boolean>;
  search(query: string, options?: SearchOptions): Promise<SearchProviderResult>;
  getProductBySlug(slug: string): Promise<ProductComplete | null>;
  getAlternatives(productOrQuery: string | ProductComplete, limit?: number): Promise<ProductComplete[]>;
}

