import { BaseAdapter } from '../BaseAdapter';
import { ProviderDomain, NormalizedNewsTelemetry, NormalizedNewsArticle } from '../types';
import { newsStore } from '@/lib/news/newsStore';
import { TimeframeOption } from '@/lib/news/types';

export class TechnologyNewsAdapter extends BaseAdapter {
  readonly domain: ProviderDomain = 'technology_news';
  readonly providerId = 'gnews-and-hotware-dispatches';
  readonly providerName = 'Global Technology News & Editorial Feeds';
  readonly requiresApiKey = false; // Graceful fallback to verified DB if key is absent
  readonly sourceAttribution = 'GNews Live Global Telemetry & Hotware Verified Hardware Archives';

  private ttlMs = 5 * 60 * 1000; // 5 minutes TTL for freshness

  protected isApiKeyConfigured(): boolean {
    return Boolean(process.env.GNEWS_API_KEY?.trim());
  }

  protected async pingProvider(): Promise<boolean> {
    const key = process.env.GNEWS_API_KEY?.trim();
    if (key) {
      try {
        const res = await fetch(`https://gnews.io/api/v4/top-headlines?category=technology&lang=en&max=1&apikey=${key}`);
        return res.ok;
      } catch {
        return false;
      }
    }
    // Operational via verified persistent database
    return newsStore.getAllArticles(1).length > 0;
  }

  public async getNews(options: {
    category?: string;
    brand?: string;
    timeframe?: TimeframeOption;
    query?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<NormalizedNewsTelemetry> {
    const { category = 'all', brand = 'all', timeframe = 'latest', query = '', limit = 10, offset = 0 } = options;
    const currentSync = newsStore.getSyncState().lastSyncTimestamp || 0;
    const cacheKey = `news_${category}_${brand}_${timeframe}_${query}_${limit}_${offset}_${currentSync}`;

    return this.executeCached(cacheKey, this.ttlMs, async () => {
      // Query persistent news store with full facet and timeframe filtering
      const result = newsStore.getArticles({
        category,
        brand,
        timeframe,
        query,
        limit,
        offset
      });

      const normalized: NormalizedNewsArticle[] = result.articles.map(a => ({
        id: a.id,
        slug: a.slug,
        headline: a.headline,
        summary: a.summary,
        content: a.contentSnippet || a.summary,
        contentSnippet: a.contentSnippet,
        category: a.category,
        brandSlug: a.relatedBrandId,
        relatedBrandId: a.relatedBrandId,
        publishedAt: a.publishedAt,
        sourceName: a.publisher || 'Hotware Hardware Editorial Wire',
        publisher: a.publisher || 'Hotware Hardware Editorial Wire',
        sourceUrl: a.sourceUrl || `/news#${a.slug}`,
        imageUrl: a.imageUrl,
        classification: a.classification,
        verificationStatus: (a.classification === 'CONFIRMED' || a.classification === 'OFFICIAL_ANNOUNCEMENT') ? a.classification : 'LEAK_RUMOR'
      }));

      const syncState = newsStore.getSyncState();
      const isLive = Boolean(process.env.GNEWS_API_KEY?.trim());

      return {
        articles: normalized,
        totalCount: result.totalCount,
        source: isLive ? 'GNews Live Global Telemetry & Hotware Verified Database' : 'Hotware Verified Editorial Database & Authorized Feeds',
        lastUpdated: syncState.lastSyncTimestamp || Date.now()
      };
    });
  }
}
