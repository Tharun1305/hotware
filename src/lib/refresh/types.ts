export type RefreshTier = 
  | 'NEWS' 
  | 'RETAILER_PRICES' 
  | 'PRODUCT_CATALOGS' 
  | 'SPECIFICATIONS' 
  | 'BENCHMARKS' 
  | 'ALL';

export type FreshnessStatus = 'FRESH' | 'AGING' | 'STALE_PRESERVED';

export type VerificationStatus = 
  | 'VERIFIED_LAB' 
  | 'OFFICIAL_OEM' 
  | 'RETAILER_OBSERVED' 
  | 'PENDING_AUDIT';

export type HardwareChangeType = 
  | 'PRICE_UPDATE' 
  | 'STOCK_CHANGE' 
  | 'SPEC_CORRECTION' 
  | 'NEW_PRODUCT' 
  | 'BENCHMARK_REFRESH' 
  | 'STATUS_CHANGE';

export interface HardwareChangeRecord {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  category: string;
  fieldChanged: string;
  previousValue: any;
  newValue: any;
  dataSource: string;
  timestamp: number;
  verificationStatus: VerificationStatus;
  changeType: HardwareChangeType;
}

export interface ProductFreshnessMetadata {
  productId: string;
  productSlug: string;
  productName: string;
  category: string;
  contentHash: string;
  lastChecked: number;
  lastSuccessfulUpdate: number;
  dataSource: string;
  freshness: FreshnessStatus;
  isVerified: boolean;
  status: 'active' | 'unannounced' | 'discontinued';
}

export interface TierSyncStatus {
  tier: RefreshTier;
  intervalHours: number;
  lastRun: number;
  nextRun: number;
  status: 'IDLE' | 'RUNNING' | 'ERROR' | 'SUCCESS';
  itemsProcessed: number;
  lastError?: string;
}

export interface RefreshSyncState {
  tiers: {
    news: TierSyncStatus;
    retailerPrices: TierSyncStatus;
    productCatalogs: TierSyncStatus;
    specifications: TierSyncStatus;
    benchmarks: TierSyncStatus;
  };
  summary: {
    totalProductsTracked: number;
    totalChangesRecorded: number;
    freshProductsCount: number;
    agingProductsCount: number;
    stalePreservedCount: number;
    lastFullSyncTimestamp: number;
  };
  products: Record<string, ProductFreshnessMetadata>;
  recentChanges: HardwareChangeRecord[];
}

export interface RefreshExecutionResult {
  success: boolean;
  tier: RefreshTier;
  productsChecked: number;
  unchangedSkipped: number;
  changesRecorded: number;
  newProductsAdded: number;
  errorsEncountered: number;
  durationMs: number;
  timestamp: number;
  details: string[];
}
