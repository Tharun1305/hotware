import { NewsArticle } from '@/types/hardware';
import { newsStore } from './newsStore';
import { NewsTopicQuery, IngestionResult } from './types';

// The 16 Required News Topics from User Specification
export const NEWS_TOPIC_QUERIES: NewsTopicQuery[] = [
  {
    id: 'nvidia-rtx-blackwell',
    name: 'NVIDIA GeForce RTX & Blackwell',
    query: 'NVIDIA GeForce RTX Blackwell GPU',
    category: 'AI Hardware & GPU Architecture',
    brand: 'nvidia',
    classification: 'OFFICIAL_ANNOUNCEMENT'
  },
  {
    id: 'amd-ryzen-radeon',
    name: 'AMD Ryzen & Radeon RDNA',
    query: 'AMD Ryzen 3D V-Cache Radeon RDNA GPU',
    category: 'CPU Architecture',
    brand: 'amd',
    classification: 'CONFIRMED'
  },
  {
    id: 'intel-core-arrowlake',
    name: 'Intel Core & Arrow Lake',
    query: 'Intel Core Ultra Arrow Lake processor socket',
    category: 'CPU Architecture',
    brand: 'intel',
    classification: 'CONFIRMED'
  },
  {
    id: 'laptop-launches',
    name: 'Laptop Launches',
    query: 'gaming laptop launch OLED RTX TGP',
    category: 'Laptop Launches',
    brand: 'general',
    classification: 'CONFIRMED'
  },
  {
    id: 'cpu-gpu-launches',
    name: 'CPU & GPU Launches',
    query: 'desktop CPU GPU graphics card release launch',
    category: 'CPU Architecture',
    brand: 'general',
    classification: 'CONFIRMED'
  },
  {
    id: 'ram-ssd-storage',
    name: 'RAM & SSD Storage',
    query: 'PCIe 5.0 NVMe SSD DDR5 RAM memory controller',
    category: 'Storage Silicon & Solid State',
    brand: 'samsung',
    classification: 'CONFIRMED'
  },
  {
    id: 'ai-hardware-accelerators',
    name: 'AI Hardware & NPU',
    query: 'AI hardware accelerator NPU TOPS processor neural',
    category: 'AI Hardware & GPU Architecture',
    brand: 'general',
    classification: 'CONFIRMED'
  },
  {
    id: 'gaming-hardware-monitors',
    name: 'Gaming Hardware & Displays',
    query: 'gaming PC hardware OLED monitor 240Hz 360Hz',
    category: 'Gaming Hardware & Displays',
    brand: 'general',
    classification: 'CONFIRMED'
  },
  {
    id: 'semiconductor-foundry',
    name: 'Semiconductor Industry & TSMC',
    query: 'semiconductor fabrication foundry TSMC wafer lithography nm node',
    category: 'Semiconductor Fabrication',
    brand: 'general',
    classification: 'OFFICIAL_ANNOUNCEMENT'
  },
  {
    id: 'pc-industry-developments',
    name: 'PC Industry Developments',
    query: 'PC hardware motherboard power supply ATX 3.1 PCIe standard',
    category: 'PC Industry & Standards',
    brand: 'general',
    classification: 'CONFIRMED'
  }
];

// Authorized Public Hardware RSS Feeds for Zero-Key Direct Ingestion
export const AUTHORIZED_RSS_FEEDS = [
  {
    name: 'Tom\'s Hardware Global Dispatches',
    url: 'https://www.tomshardware.com/feeds/all',
    defaultBrand: 'general',
    defaultCategory: 'PC Industry & Standards'
  },
  {
    name: 'NVIDIA Newsroom Wire',
    url: 'https://nvidianews.nvidia.com/releases.xml',
    defaultBrand: 'nvidia',
    defaultCategory: 'AI Hardware & GPU Architecture'
  },
  {
    name: 'AMD Press & Engineering Wire',
    url: 'https://ir.amd.com/rss/news-releases.xml',
    defaultBrand: 'amd',
    defaultCategory: 'CPU Architecture'
  },
  {
    name: 'Ars Technica Technology Lab',
    url: 'https://feeds.arstechnica.com/arstechnica/technology-lab',
    defaultBrand: 'general',
    defaultCategory: 'Semiconductor Fabrication'
  }
];

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#039;/g, "'")
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&ndash;|&mdash;/g, '—')
    .replace(/&nbsp;/g, ' ');
}

function stripTagsAndEntities(raw: string): string {
  const decoded = decodeHtmlEntities(raw);
  // Second decode catches double-encoded entities; strip both full tags and any trailing truncated tag
  return decodeHtmlEntities(decoded.replace(/<[^>]*>/g, ' ').replace(/<[^>]*$/g, ''))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Fast Native XML / RSS Feed Parser
 * Extracts title, link, pubDate, description, and enclosure image.
 */
function parseRssFeed(xmlText: string, sourceName: string, defaultBrand: string, defaultCat: string): NewsArticle[] {
  const articles: NewsArticle[] = [];
  const itemRegex = /<(?:item|entry)[\s\S]*?<\/(?:item|entry)>/gi;
  const items = xmlText.match(itemRegex) || [];

  for (const item of items.slice(0, 10)) {
    try {
      // Title
      const titleMatch = item.match(/<title(?:[^>]*)>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i);
      const headline = titleMatch ? stripTagsAndEntities(titleMatch[1]) : '';
      if (!headline || headline.length < 10) continue;

      // Link
      let sourceUrl = '';
      const linkMatch = item.match(/<link(?:[^>]*)href="([^"]+)"/i) || item.match(/<link(?:[^>]*)>([\s\S]*?)<\/link>/i);
      if (linkMatch) {
        sourceUrl = (linkMatch[1] || linkMatch[2] || '').trim();
      }
      if (!sourceUrl.startsWith('http')) continue;

      // Publication Date
      let publishedAt = new Date().toISOString();
      const dateMatch = item.match(/<(?:pubDate|published|updated)(?:[^>]*)>([\s\S]*?)<\/(?:pubDate|published|updated)>/i);
      if (dateMatch) {
        const parsed = new Date(dateMatch[1].trim());
        if (!isNaN(parsed.getTime())) {
          publishedAt = parsed.toISOString();
        }
      }

      // Description / Snippet
      let snippet = '';
      const descMatch = item.match(/<(?:description|summary|content)(?:[^>]*)>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/(?:description|summary|content)>/i);
      if (descMatch) {
        snippet = stripTagsAndEntities(descMatch[1]).slice(0, 350);
      }

      // Image
      let imageUrl: string | undefined;
      const mediaMatch = item.match(/<(?:enclosure|media:content)[^>]*url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i);
      if (mediaMatch) {
        imageUrl = mediaMatch[1];
      }

      // Keyword brand detection
      const hLower = headline.toLowerCase();
      let brand = defaultBrand;
      if (hLower.includes('nvidia') || hLower.includes('geforce') || hLower.includes('rtx')) brand = 'nvidia';
      else if (hLower.includes('amd') || hLower.includes('ryzen') || hLower.includes('radeon')) brand = 'amd';
      else if (hLower.includes('intel') || hLower.includes('arrow lake') || hLower.includes('core ultra')) brand = 'intel';
      else if (hLower.includes('apple') || hLower.includes('m4') || hLower.includes('m3')) brand = 'apple';
      else if (hLower.includes('samsung')) brand = 'samsung';

      // Keyword category detection
      let category = defaultCat;
      if (hLower.includes('cpu') || hLower.includes('ryzen') || hLower.includes('intel core') || hLower.includes('processor')) {
        category = 'CPU Architecture';
      } else if (hLower.includes('gpu') || hLower.includes('geforce') || hLower.includes('rtx') || hLower.includes('radeon') || hLower.includes('blackwell')) {
        category = 'AI Hardware & GPU Architecture';
      } else if (hLower.includes('laptop') || hLower.includes('notebook') || hLower.includes('legion') || hLower.includes('victus') || hLower.includes('rog')) {
        category = 'Laptop Launches';
      } else if (hLower.includes('ssd') || hLower.includes('nvme') || hLower.includes('ddr5') || hLower.includes('ram')) {
        category = 'Storage Silicon & Solid State';
      } else if (hLower.includes('tsmc') || hLower.includes('foundry') || hLower.includes('wafer') || hLower.includes('semiconductor') || hLower.includes('lithography')) {
        category = 'Semiconductor Fabrication';
      }

      const slug = headline.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 90);

      articles.push({
        id: `rss-${Date.now()}-${articles.length}`,
        headline,
        slug: `${slug}-${Math.abs(sourceUrl.split('').reduce((a, b) => ((a << 5) - a + b.charCodeAt(0)) | 0, 0)).toString(36)}`,
        summary: snippet || `${headline}. Comprehensive hardware reporting via ${sourceName}.`,
        contentSnippet: snippet,
        publisher: sourceName,
        sourceUrl,
        imageUrl,
        publishedAt,
        category,
        classification: hLower.includes('leak') || hLower.includes('rumor') ? 'LEAK_RUMOR' : hLower.includes('announces') || hLower.includes('official') ? 'OFFICIAL_ANNOUNCEMENT' : 'CONFIRMED',
        relatedBrandId: brand,
        relatedProductIds: []
      });
    } catch {
      // Continue parsing remaining items
    }
  }

  return articles;
}

export class NewsIngestionService {
  /**
   * Optional Gemini Summarisation & Categorisation Service
   * Strictly summarizes REAL raw articles. Never invents fake information.
   */
  public async enrichWithGemini(articles: NewsArticle[]): Promise<number> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || articles.length === 0) return 0;

    let enrichedCount = 0;
    // Process up to 5 newest articles per cycle to conserve quota and latency
    const targets = articles.slice(0, 5);

    for (const article of targets) {
      if (!article.contentSnippet || article.contentSnippet.length < 40) continue;

      try {
        const prompt = `You are a technical computer hardware news editor for Hotware. Summarize and categorize the following REAL incoming news article. DO NOT invent details.
Title: "${article.headline}"
Publisher: "${article.publisher}"
Published Date: "${article.publishedAt}"
Raw Text: "${article.contentSnippet}"

Return ONLY a valid JSON object in this exact format:
{
  "technicalSummary": "2 concise, factual technical sentences highlighting the engineering specifications or market implications.",
  "category": "one of: 'CPU Architecture', 'AI Hardware & GPU Architecture', 'Laptop Launches', 'Storage Silicon & Solid State', 'Gaming Hardware & Displays', 'Semiconductor Fabrication', 'PC Industry & Standards'",
  "brandSlug": "one of: 'nvidia', 'amd', 'intel', 'apple', 'samsung', 'lenovo', 'asus', 'general'",
  "classification": "one of: 'OFFICIAL_ANNOUNCEMENT', 'CONFIRMED', 'LEAK_RUMOR'"
}`;

        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-lite-latest:generateContent?key=${apiKey}`;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);

        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 }
          }),
          signal: controller.signal
        });

        clearTimeout(timeout);

        if (res.ok) {
          const data = await res.json();
          const jsonText = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (jsonText) {
            const parsed = JSON.parse(jsonText);
            if (parsed.technicalSummary) {
              article.summary = parsed.technicalSummary;
            }
            if (parsed.category) {
              article.category = parsed.category;
            }
            if (parsed.brandSlug) {
              article.relatedBrandId = parsed.brandSlug;
            }
            if (parsed.classification) {
              article.classification = parsed.classification;
            }
            enrichedCount++;
          }
        }
      } catch {
        // Graceful continuation on Gemini timeout or rate limit
      }
    }

    return enrichedCount;
  }

  /**
   * Fetches news from GNews API v4 when configured.
   */
  public async fetchFromGNews(topic: NewsTopicQuery, apiKey: string): Promise<NewsArticle[]> {
    const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(topic.query)}&category=technology&lang=en&max=5&apikey=${apiKey}`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`GNews HTTP ${res.status}: ${res.statusText}`);
    }

    const json = await res.json();
    if (!Array.isArray(json.articles)) return [];

    return json.articles.map((a: any, idx: number) => {
      const slug = a.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 90);
      return {
        id: `gnews-${Date.now()}-${idx}`,
        headline: a.title,
        slug: `${slug}-${Math.abs((a.url || '').split('').reduce((acc: number, char: string) => ((acc << 5) - acc + char.charCodeAt(0)) | 0, 0)).toString(36)}`,
        summary: a.description || a.content?.slice(0, 200) || `${a.title}. Published via GNews Wire.`,
        contentSnippet: a.content || a.description || '',
        publisher: a.source?.name || 'GNews Technology Wire',
        sourceUrl: a.url || '/news',
        imageUrl: a.image,
        publishedAt: a.publishedAt || new Date().toISOString(),
        category: topic.category,
        classification: topic.classification || 'CONFIRMED',
        relatedBrandId: topic.brand,
        relatedProductIds: []
      };
    });
  }

  /**
   * Fetches news from authorized public technology RSS feeds.
   */
  public async fetchFromAuthorizedRss(feed: typeof AUTHORIZED_RSS_FEEDS[0]): Promise<NewsArticle[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Hotware-News-Telemetry-Engine/1.0 (+https://hotware.in)'
      }
    });
    clearTimeout(timeout);

    if (!res.ok) {
      throw new Error(`RSS feed ${feed.name} responded with HTTP ${res.status}`);
    }

    const xmlText = await res.text();
    return parseRssFeed(xmlText, feed.name, feed.defaultBrand, feed.defaultCategory);
  }

  /**
   * Runs complete automated ingestion cycle across topic queries & feeds.
   */
  public async runIngestionCycle(options: {
    useGemini?: boolean;
    specificTopicId?: string;
  } = {}): Promise<IngestionResult> {
    const startTime = Date.now();
    const errors: string[] = [];
    const allFetchedArticles: NewsArticle[] = [];
    const apiKey = process.env.GNEWS_API_KEY?.trim();

    const providerUsed: 'GNews API' | 'Authorized Tech RSS' | 'Hybrid Ingestion' = apiKey ? 'Hybrid Ingestion' : 'Authorized Tech RSS';

    // 1. If GNews API key is available, query relevant topic queries
    if (apiKey) {
      const topicsToQuery = options.specificTopicId
        ? NEWS_TOPIC_QUERIES.filter(t => t.id === options.specificTopicId)
        : NEWS_TOPIC_QUERIES.slice(0, 3); // Query top 3 topics per run to respect free-tier 100/day quota

      for (const topic of topicsToQuery) {
        try {
          const articles = await this.fetchFromGNews(topic, apiKey);
          allFetchedArticles.push(...articles);
        } catch (err: any) {
          errors.push(`[GNews ${topic.id}]: ${err.message}`);
        }
      }
    }

    // 2. Query Authorized Hardware RSS Feeds in parallel (fast zero-key reliability)
    const feedResults = await Promise.allSettled(
      AUTHORIZED_RSS_FEEDS.map(feed => this.fetchFromAuthorizedRss(feed))
    );
    feedResults.forEach((res, idx) => {
      if (res.status === 'fulfilled') {
        allFetchedArticles.push(...res.value);
      } else {
        errors.push(`[RSS ${AUTHORIZED_RSS_FEEDS[idx].name}]: ${res.reason?.message || 'Feed unreachable'}`);
      }
    });

    // 3. Optional Gemini Technical Summarisation and Categorisation
    let geminiEnriched = 0;
    if (options.useGemini !== false && allFetchedArticles.length > 0) {
      try {
        geminiEnriched = await this.enrichWithGemini(allFetchedArticles);
      } catch (err: any) {
        errors.push(`[Gemini Enrichment]: ${err.message}`);
      }
    }

    // 4. De-duplicate and Persist Articles
    const { added, updated, duplicates } = newsStore.upsertArticles(allFetchedArticles);
    const durationMs = Date.now() - startTime;
    const success = added > 0 || updated > 0 || allFetchedArticles.length > 0;

    // 5. Update Persistent Sync State and Log
    const syncState = newsStore.getSyncState();
    const intervalHours = syncState.intervalHours || 3;
    const nextScheduled = Date.now() + intervalHours * 3600 * 1000;

    newsStore.updateSyncState({
      lastSyncTimestamp: Date.now(),
      nextScheduledSync: nextScheduled,
      lastSuccessTimestamp: success ? Date.now() : syncState.lastSuccessTimestamp,
      consecutiveErrors: success ? 0 : (syncState.consecutiveErrors || 0) + 1,
      lastError: errors.length > 0 ? errors[0] : undefined
    });

    newsStore.logSyncEvent({
      id: `sync-${Date.now()}`,
      timestamp: Date.now(),
      provider: providerUsed,
      topic: options.specificTopicId || 'Automated Fleet Ingestion',
      articlesFound: allFetchedArticles.length,
      articlesAdded: added,
      articlesUpdated: updated,
      duplicatesSkipped: duplicates,
      status: success ? (errors.length > 0 ? 'PARTIAL' : 'SUCCESS') : 'FAILED',
      durationMs,
      errorDetail: errors.length > 0 ? errors.join('; ') : undefined,
      geminiEnrichmentCount: geminiEnriched
    });

    return {
      success,
      articlesFound: allFetchedArticles.length,
      articlesAdded: added,
      articlesUpdated: updated,
      duplicatesSkipped: duplicates,
      geminiEnriched,
      durationMs,
      errors,
      source: providerUsed
    };
  }
}

export const newsIngestionService = new NewsIngestionService();
