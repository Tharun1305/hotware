import { NewsArticle } from '@/types/hardware';

export type TimeframeOption = 'latest' | 'today' | 'this-week' | 'this-month';

export interface NewsTopicQuery {
  id: string;
  name: string;
  query: string;
  category: string;
  brand: string;
  classification?: 'CONFIRMED' | 'OFFICIAL_ANNOUNCEMENT' | 'LEAK_RUMOR';
}

export interface NewsSyncLog {
  id: string;
  timestamp: number;
  provider: 'GNews API' | 'Authorized Tech RSS' | 'Hybrid Ingestion';
  topic: string;
  articlesFound: number;
  articlesAdded: number;
  articlesUpdated: number;
  duplicatesSkipped: number;
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  durationMs: number;
  errorDetail?: string;
  geminiEnrichmentCount?: number;
}

export interface NewsSyncState {
  lastSyncTimestamp: number;
  nextScheduledSync: number;
  intervalHours: number;
  isSchedulerActive: boolean;
  totalArticlesCount: number;
  consecutiveErrors: number;
  lastError?: string;
  lastSuccessTimestamp?: number;
  recentLogs: NewsSyncLog[];
  providerStatus: {
    gnewsConfigured: boolean;
    geminiConfigured: boolean;
    rssFallbackAvailable: boolean;
  };
}

export interface IngestionResult {
  success: boolean;
  articlesFound: number;
  articlesAdded: number;
  articlesUpdated: number;
  duplicatesSkipped: number;
  geminiEnriched: number;
  durationMs: number;
  errors: string[];
  source: string;
}
