import fs from 'fs';
import path from 'path';
import { NewsArticle } from '@/types/hardware';
import { NEWS_ARTICLES } from '@/lib/hardwareData';
import { NewsSyncState, NewsSyncLog, TimeframeOption } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const ARTICLES_FILE = path.join(DATA_DIR, 'news_articles.json');
const SYNC_STATE_FILE = path.join(DATA_DIR, 'news_sync_state.json');

const DEFAULT_SYNC_INTERVAL_HOURS = 3; // Configurable: 2 to 4 hours

/**
 * Normalizes a URL for robust de-duplication:
 * strips tracking parameters (utm_*, ref, etc.) and trailing slashes.
 */
function normalizeUrl(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    const trackingKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref', 'source'];
    trackingKeys.forEach(key => parsed.searchParams.delete(key));
    let clean = parsed.toString().toLowerCase();
    if (clean.endsWith('/')) clean = clean.slice(0, -1);
    return clean;
  } catch {
    return rawUrl.trim().toLowerCase().replace(/\/$/, '');
  }
}

/**
 * Normalizes headline for fuzzy collision detection
 */
function normalizeHeadline(headline: string): string {
  return headline.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Validates and normalizes publication date.
 * Never claims future dates beyond +24h (clock skew guard).
 */
function sanitizePublicationDate(pubDateStr: string): string {
  try {
    const parsed = new Date(pubDateStr);
    if (isNaN(parsed.getTime())) return new Date().toISOString();

    const now = Date.now();
    // If date is more than 24 hours into the future, clamp to current time
    if (parsed.getTime() > now + 24 * 60 * 60 * 1000) {
      return new Date(now).toISOString();
    }
    return parsed.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

class NewsStore {
  private articles: NewsArticle[] = [];
  private syncState: NewsSyncState = {
    lastSyncTimestamp: 0,
    nextScheduledSync: 0,
    intervalHours: DEFAULT_SYNC_INTERVAL_HOURS,
    isSchedulerActive: true,
    totalArticlesCount: 0,
    consecutiveErrors: 0,
    recentLogs: [],
    providerStatus: {
      gnewsConfigured: false,
      geminiConfigured: false,
      rssFallbackAvailable: true
    }
  };
  private isLoaded = false;

  constructor() {
    this.ensureInitialized();
  }

  private ensureInitialized(): void {
    if (this.isLoaded) return;

    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      // 1. Load or Seed Articles
      if (fs.existsSync(ARTICLES_FILE)) {
        const raw = fs.readFileSync(ARTICLES_FILE, 'utf-8');
        this.articles = (JSON.parse(raw) as NewsArticle[]).map(a => ({
          ...a,
          summary: a.summary ? a.summary.replace(/<[^>]*>/g, ' ').replace(/<[^>]*$/g, '').replace(/\s+/g, ' ').trim() : a.summary,
          contentSnippet: a.contentSnippet ? a.contentSnippet.replace(/<[^>]*>/g, ' ').replace(/<[^>]*$/g, '').replace(/\s+/g, ' ').trim() : a.contentSnippet
        }));
      } else {
        // Seed with verified base articles from hardwareData
        this.articles = [...NEWS_ARTICLES];
        fs.writeFileSync(ARTICLES_FILE, JSON.stringify(this.articles, null, 2), 'utf-8');
      }

      // 2. Load or Initialize Sync State
      if (fs.existsSync(SYNC_STATE_FILE)) {
        const rawState = fs.readFileSync(SYNC_STATE_FILE, 'utf-8');
        this.syncState = JSON.parse(rawState);
      } else {
        const intervalHours = Number(process.env.NEWS_SYNC_INTERVAL_HOURS) || DEFAULT_SYNC_INTERVAL_HOURS;
        this.syncState.intervalHours = Math.max(2, Math.min(4, intervalHours));
        this.syncState.totalArticlesCount = this.articles.length;
        this.syncState.nextScheduledSync = Date.now() + this.syncState.intervalHours * 3600 * 1000;
        this.persistSyncState();
      }

      this.syncState.totalArticlesCount = this.articles.length;
      this.isLoaded = true;
    } catch (err) {
      console.error('[NewsStore] Initialization error, falling back to memory seed:', err);
      this.articles = [...NEWS_ARTICLES];
      this.isLoaded = true;
    }
  }

  private persistArticles(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(ARTICLES_FILE, JSON.stringify(this.articles, null, 2), 'utf-8');
      this.syncState.totalArticlesCount = this.articles.length;
    } catch (err) {
      console.error('[NewsStore] Failed to write articles to disk:', err);
    }
  }

  private persistSyncState(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(SYNC_STATE_FILE, JSON.stringify(this.syncState, null, 2), 'utf-8');
    } catch (err) {
      console.error('[NewsStore] Failed to write sync state to disk:', err);
    }
  }

  /**
   * Retrieves all news articles sorted newest first.
   */
  public getAllArticles(limit?: number): NewsArticle[] {
    this.ensureInitialized();
    const sorted = [...this.articles].sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    return limit ? sorted.slice(0, limit) : sorted;
  }

  /**
   * Filters articles with timeframe, category, brand, and query parameters.
   */
  public getArticles(options: {
    category?: string;
    brand?: string;
    timeframe?: TimeframeOption;
    query?: string;
    limit?: number;
    offset?: number;
  } = {}): {
    articles: NewsArticle[];
    totalCount: number;
    timeframe: TimeframeOption;
  } {
    this.ensureInitialized();
    const {
      category = 'all',
      brand = 'all',
      timeframe = 'latest',
      query = '',
      limit = 25,
      offset = 0
    } = options;

    let filtered = [...this.articles];
    const now = Date.now();

    // 1. Timeframe Filter
    if (timeframe === 'today') {
      const oneDayAgo = now - 24 * 60 * 60 * 1000;
      filtered = filtered.filter(a => new Date(a.publishedAt).getTime() >= oneDayAgo);
    } else if (timeframe === 'this-week') {
      const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
      filtered = filtered.filter(a => new Date(a.publishedAt).getTime() >= oneWeekAgo);
    } else if (timeframe === 'this-month') {
      const oneMonthAgo = now - 30 * 24 * 60 * 60 * 1000;
      filtered = filtered.filter(a => new Date(a.publishedAt).getTime() >= oneMonthAgo);
    }

    // 2. Category Filter (with plural/singular and synonym matching)
    if (category && category !== 'all') {
      const cleanCat = category.toLowerCase().replace(/s$/, '');
      filtered = filtered.filter(a => {
        const articleCat = a.category.toLowerCase();
        if (cleanCat === 'cpu') return articleCat.includes('cpu') || articleCat.includes('processor');
        if (cleanCat === 'gpu') return articleCat.includes('gpu') || articleCat.includes('graphics') || articleCat.includes('rtx') || articleCat.includes('radeon');
        if (cleanCat === 'laptop') return articleCat.includes('laptop') || articleCat.includes('mobile');
        if (cleanCat === 'ai-hardware' || cleanCat === 'ai') return articleCat.includes('ai') || articleCat.includes('accelerator') || articleCat.includes('npu');
        if (cleanCat === 'memory-storage' || cleanCat === 'ssd' || cleanCat === 'ram') return articleCat.includes('storage') || articleCat.includes('ssd') || articleCat.includes('memory') || articleCat.includes('ram');
        if (cleanCat === 'semiconductor') return articleCat.includes('semiconductor') || articleCat.includes('fabrication') || articleCat.includes('foundry') || articleCat.includes('tsmc');
        if (cleanCat === 'gaming-hardware') return articleCat.includes('gaming') || articleCat.includes('monitor');
        return articleCat.includes(cleanCat) || articleCat.includes(category.toLowerCase());
      });
    }

    // 3. Brand Filter
    if (brand && brand !== 'all') {
      const bLower = brand.toLowerCase();
      filtered = filtered.filter(a =>
        a.relatedBrandId.toLowerCase() === bLower ||
        a.headline.toLowerCase().includes(bLower) ||
        a.summary.toLowerCase().includes(bLower)
      );
    }

    // 4. Keyword Query
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      filtered = filtered.filter(a =>
        a.headline.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.publisher.toLowerCase().includes(q) ||
        a.contentSnippet?.toLowerCase().includes(q)
      );
    }

    // 5. Sort newest first strictly by publication timestamp
    filtered.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

    const totalCount = filtered.length;
    const paginated = filtered.slice(offset, offset + limit);

    return {
      articles: paginated,
      totalCount,
      timeframe
    };
  }

  /**
   * Upserts incoming raw articles into the persistent store with deduplication.
   */
  public upsertArticles(incoming: NewsArticle[]): {
    added: number;
    updated: number;
    duplicates: number;
  } {
    this.ensureInitialized();
    let added = 0;
    let updated = 0;
    let duplicates = 0;

    for (const article of incoming) {
      if (!article.headline || !article.sourceUrl) continue;

      article.publishedAt = sanitizePublicationDate(article.publishedAt);
      const incomingNormUrl = normalizeUrl(article.sourceUrl);
      const incomingNormHeadline = normalizeHeadline(article.headline);

      // Search existing for URL match or exact headline match
      const existingIndex = this.articles.findIndex(existing => {
        const existingNormUrl = normalizeUrl(existing.sourceUrl);
        const existingNormHeadline = normalizeHeadline(existing.headline);
        return existingNormUrl === incomingNormUrl || existingNormHeadline === incomingNormHeadline;
      });

      if (existingIndex >= 0) {
        // Update if incoming has richer content or image
        const existing = this.articles[existingIndex];
        let hasChanges = false;

        if (!existing.imageUrl && article.imageUrl) {
          existing.imageUrl = article.imageUrl;
          hasChanges = true;
        }
        if ((!existing.contentSnippet || existing.contentSnippet.length < 50) && article.contentSnippet) {
          existing.contentSnippet = article.contentSnippet;
          hasChanges = true;
        }
        if (existing.summary.length < article.summary.length && article.summary.length > 50) {
          existing.summary = article.summary;
          hasChanges = true;
        }

        if (hasChanges) {
          this.articles[existingIndex] = existing;
          updated++;
        } else {
          duplicates++;
        }
      } else {
        // Brand-new unique verified article
        this.articles.unshift(article);
        added++;
      }
    }

    if (added > 0 || updated > 0) {
      // Keep store trimmed to top 500 recent verified articles
      if (this.articles.length > 500) {
        this.articles = this.articles.slice(0, 500);
      }
      this.persistArticles();
    }

    return { added, updated, duplicates };
  }

  public getArticleBySlug(slug: string): NewsArticle | undefined {
    this.ensureInitialized();
    return this.articles.find(a => a.slug === slug || a.id === slug);
  }

  public getArticlesByBrand(brandId: string): NewsArticle[] {
    this.ensureInitialized();
    const bLower = brandId.toLowerCase();
    return this.articles
      .filter(a => a.relatedBrandId.toLowerCase() === bLower || a.headline.toLowerCase().includes(bLower))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  }

  public getSyncState(): NewsSyncState {
    this.ensureInitialized();
    // Update live provider status
    this.syncState.providerStatus = {
      gnewsConfigured: Boolean(process.env.GNEWS_API_KEY?.trim()),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      rssFallbackAvailable: true
    };
    return { ...this.syncState };
  }

  public updateSyncState(partial: Partial<NewsSyncState>): void {
    this.ensureInitialized();
    this.syncState = {
      ...this.syncState,
      ...partial,
      totalArticlesCount: this.articles.length
    };
    this.persistSyncState();
  }

  public logSyncEvent(log: NewsSyncLog): void {
    this.ensureInitialized();
    this.syncState.recentLogs.unshift(log);
    if (this.syncState.recentLogs.length > 25) {
      this.syncState.recentLogs = this.syncState.recentLogs.slice(0, 25);
    }
    this.persistSyncState();
  }
}

// Master Global News Store Singleton
export const newsStore = new NewsStore();
