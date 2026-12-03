export type SupportedRetailer = 
  | 'Amazon India'
  | 'MDComputers'
  | 'Vedant Computers'
  | 'PrimeABGB'
  | 'Flipkart';

export type ProductAvailability = 'IN_STOCK' | 'OUT_OF_STOCK' | 'DISCONTINUED';

export interface PriceObservation {
  id: string;
  productId: string;
  productSlug: string;
  modelNumber: string;
  retailerId: string;
  retailerName: string;
  priceINR: number;
  inStock: boolean;
  productUrl: string;
  observedAt: number; // Unix timestamp ms
  date: string; // YYYY-MM-DD
  matchedVariant?: string;
}

export interface DailyPriceSnapshot {
  date: string; // YYYY-MM-DD
  priceINR: number;
  retailerName: string;
  retailerId?: string;
  inStock?: boolean;
}

export interface PriceIntelligenceStats {
  currentLowestINR: number;
  currentRetailer: string;
  msrpINR: number;
  minObservedINR: number;
  maxObservedINR: number;
  avgObservedINR: number;
  medianObservedINR: number;
  firstTrackedDate: string; // YYYY-MM-DD
  lastTrackedDate: string;
  daysTracked: number;
  totalSnapshots: number;
  hasSufficientHistory: boolean; // false if tracking just started (< 3 snapshots)
  trackingNotice?: string;
  priceMovement: {
    changeINR: number;
    percentChange: number;
    direction: 'DOWN' | 'UP' | 'FLAT';
    isAllTimeLow: boolean;
    periodDays: number;
  };
  availabilityStatus: ProductAvailability;
  lastObservedAt: number;
}

export interface ProductPriceIntelligence {
  productId: string;
  productSlug: string;
  productName: string;
  modelNumber: string;
  category: string;
  status: 'active' | 'unannounced' | 'discontinued';
  currentRetailers: PriceObservation[];
  historicalSnapshots: DailyPriceSnapshot[];
  stats: PriceIntelligenceStats;
  recentChanges: Array<{
    timestamp: number;
    retailerName: string;
    previousPriceINR: number;
    newPriceINR: number;
    deltaINR: number;
    percentChange: number;
  }>;
  lastChecked: number;
  trackingStartDate: string;
}

export interface PriceRefreshResult {
  productsEvaluated: number;
  observationsRecorded: number;
  snapshotsAppended: number;
  priceChangesDetected: number;
  stockChangesDetected: number;
  skippedUnchanged: number;
  unavailableCount: number;
  discontinuedCount: number;
  durationMs: number;
  timestamp: number;
  details: string[];
}
