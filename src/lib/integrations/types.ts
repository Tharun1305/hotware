import { 
  CPUSpecifications, 
  GPUSpecifications, 
  LaptopSpecifications, 
  NewsArticle, 
  ProductComplete 
} from '@/types/hardware';

export type CpuSpecs = CPUSpecifications;
export type GpuSpecs = GPUSpecifications;
export type LaptopSpecs = LaptopSpecifications;

export type ProviderDomain = 
  | 'gemini_ai'
  | 'technology_news'
  | 'cpu_specifications'
  | 'gpu_specifications'
  | 'laptop_specifications'
  | 'hardware_benchmarks'
  | 'retailer_prices'
  | 'brand_announcements';

export type ProviderHealthStatus = 'OPERATIONAL' | 'DEGRADED' | 'OFFLINE' | 'UNCONFIGURED';

export interface RateLimitStatus {
  limit: number;
  remaining: number;
  resetAt: number;
  isThrottled: boolean;
  windowSeconds: number;
}

export interface QuotaInfo {
  tier: string;
  requestsLimit?: string;
  remainingRequests?: string;
  dailyQuota?: string;
  notes?: string;
}

export interface ProviderHealth {
  domain: ProviderDomain;
  providerId: string;
  providerName: string;
  status: ProviderHealthStatus;
  latencyMs: number;
  lastChecked: number;
  lastSuccessfulSync?: number;
  lastSuccessfulRequest?: number;
  lastFailedRequest?: number;
  lastFailedError?: string;
  lastDataRefresh?: number;
  requestsUsed: number;
  errorCount: number;
  consecutiveFailures: number;
  rateLimitStatus: RateLimitStatus;
  quotaInfo?: QuotaInfo;
  nextScheduledRefresh?: number;
  staleWarning: boolean;
  sourceAttribution: string;
  requiresApiKey: boolean;
  isApiKeyConfigured: boolean;
  cachedEntriesCount: number;
  timeoutMs: number;
  errorMessage?: string;
}

export interface ApiAuditLog {
  id: string;
  timestamp: number;
  providerId: string;
  domain: ProviderDomain;
  action: string;
  status: 'SUCCESS' | 'FAILED' | 'RETRY' | 'THROTTLED';
  latencyMs: number;
  retryAttempt?: number;
  errorDetails?: string;
  endpoint?: string;
}

export interface ScheduledJobTelemetry {
  id: string;
  name: string;
  domain: ProviderDomain;
  scheduleDescription: string;
  intervalHours: number;
  lastRun: number;
  nextRun: number;
  status: 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  itemsProcessed: number;
  consecutiveErrors: number;
  lastError?: string;
  isAutoRecoveryActive: boolean;
}

export interface SystemAlert {
  id: string;
  level: 'WARNING' | 'CRITICAL' | 'INFO';
  title: string;
  message: string;
  timestamp: number;
  providerId?: string;
  domain?: ProviderDomain;
  resolved: boolean;
}

export interface DataSourceHistoryItem {
  domain: ProviderDomain;
  sourceName: string;
  attribution: string;
  frequency: string;
  lastRefresh: number;
  groundTruthType: 'OFFICIAL_OEM' | 'VERIFIED_LAB' | 'RETAILER_OBSERVED' | 'AUTHORISED_RSS';
  coverageSummary: string;
}

export interface NormalizedSpecRecord<T = any> {
  id: string;
  slug: string;
  name: string;
  category: string;
  domain: ProviderDomain;
  source: string;
  lastUpdated: number;
  data: T;
  verified: boolean;
}

export interface NormalizedPriceTelemetry {
  productId: string;
  productSlug: string;
  productName: string;
  currentLowestINR: number;
  msrpINR: number;
  retailers: Array<{
    name: string;
    priceINR: number;
    inStock: boolean;
    productUrl: string;
    lastUpdated: number;
  }>;
  priceDropActive: boolean;
  discountINR: number;
  source: string;
  lastUpdated: number;
}

export interface NormalizedBenchmarkTelemetry {
  productSlug: string;
  productName: string;
  benchmarks: {
    cinebenchR23?: { singleCore?: number; multiCore?: number };
    passmark?: { score: number };
    timeSpy?: { graphicsScore?: number; overallScore?: number };
    geekbench6?: { singleCore?: number; multiCore?: number };
    gamingFps1080pUltra?: number;
    gamingFps1440pUltra?: number;
    gamingFps4kUltra?: number;
  };
  benchmarkProvider: string;
  benchmarkVersion: string;
  source: string;
  lastUpdated: number;
}

export interface NormalizedNewsArticle {
  id: string;
  slug?: string;
  headline: string;
  summary: string;
  content: string;
  contentSnippet?: string;
  category: string;
  brandSlug: string;
  relatedBrandId?: string;
  publishedAt: string;
  sourceName: string;
  publisher?: string;
  sourceUrl: string;
  imageUrl?: string;
  classification?: 'CONFIRMED' | 'OFFICIAL_ANNOUNCEMENT' | 'LEAK_RUMOR';
  verificationStatus: 'CONFIRMED' | 'OFFICIAL_ANNOUNCEMENT' | 'LEAK_RUMOR';
}

export interface NormalizedNewsTelemetry {
  articles: NormalizedNewsArticle[];
  totalCount: number;
  source: string;
  lastUpdated: number;
}

export interface NormalizedBrandTelemetry {
  brandSlug: string;
  brandName: string;
  website: string;
  activeArchitectures: string[];
  upcomingRoadmap: string;
  recentAnnouncements: Array<{ title: string; date: string; url: string }>;
  source: string;
  lastUpdated: number;
}
