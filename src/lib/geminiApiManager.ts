/**
 * Hotware Gemini API Management, Usage Tracking, Caching & Rate Limiting Engine
 * Enforces cost-efficiency, transparency, rate limiting, and zero redundant API calls.
 */

export interface UsageAuditRecord {
  id: string;
  timestamp: number;
  model: string;
  queryPreview: string;
  cacheHit: boolean;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUSD: number;
  costINR: number;
  latencyMs: number;
  status: 'success' | 'cached' | 'rate_limited' | 'error' | 'fallback';
  errorDetail?: string;
}

export interface ModelPricing {
  model: string;
  displayName: string;
  inputPerMillionUSD: number;
  outputPerMillionUSD: number;
  description: string;
}

export const SUPPORTED_MODELS: Record<string, ModelPricing> = {
  'gpt-4o-mini': {
    model: 'gpt-4o-mini',
    displayName: 'OpenAI GPT-4o Mini',
    inputPerMillionUSD: 0.15,
    outputPerMillionUSD: 0.60,
    description: 'Fast, cost-effective OpenAI reasoning model for hardware consultations.'
  },
  'gpt-4.1-mini': {
    model: 'gpt-4.1-mini',
    displayName: 'OpenAI GPT-4.1 Mini',
    inputPerMillionUSD: 0.40,
    outputPerMillionUSD: 1.60,
    description: 'Next-gen OpenAI mini model for detailed hardware synthesis.'
  },
  'gpt-4o': {
    model: 'gpt-4o',
    displayName: 'OpenAI GPT-4o',
    inputPerMillionUSD: 2.50,
    outputPerMillionUSD: 10.00,
    description: 'Flagship OpenAI omni reasoning model.'
  },
  'grok-3-mini': {
    model: 'grok-3-mini',
    displayName: 'xAI Grok 3 Mini',
    inputPerMillionUSD: 0.30,
    outputPerMillionUSD: 0.50,
    description: 'Fast xAI Grok reasoning model for responsive hardware conversations.'
  },
  'grok-3': {
    model: 'grok-3',
    displayName: 'xAI Grok 3',
    inputPerMillionUSD: 3.00,
    outputPerMillionUSD: 15.00,
    description: 'Flagship xAI Grok model for deep hardware synthesis.'
  },
  'grok-2-latest': {
    model: 'grok-2-latest',
    displayName: 'xAI Grok 2',
    inputPerMillionUSD: 2.00,
    outputPerMillionUSD: 10.00,
    description: 'Stable xAI Grok fallback model.'
  },
  'gemini-3.5-flash': {
    model: 'gemini-3.5-flash',
    displayName: 'Gemini 3.5 Flash',
    inputPerMillionUSD: 0.10,
    outputPerMillionUSD: 0.40,
    description: 'Reliable high-speed fallback model.'
  },
  'gemini-3.5-flash-lite': {
    model: 'gemini-3.5-flash-lite',
    displayName: 'Gemini 3.5 Flash Lite',
    inputPerMillionUSD: 0.075,
    outputPerMillionUSD: 0.30,
    description: 'Ultra-fast lightweight Gemini fallback.'
  },
  'gemini-pro-latest': {
    model: 'gemini-pro-latest',
    displayName: 'Gemini Pro (Default)',
    inputPerMillionUSD: 1.25,
    outputPerMillionUSD: 5.00,
    description: 'Flagship Pro reasoning and crisp hardware synthesis.'
  },
  'gemini-3.1-pro-preview': {
    model: 'gemini-3.1-pro-preview',
    displayName: 'Gemini 3.1 Pro Preview',
    inputPerMillionUSD: 1.25,
    outputPerMillionUSD: 5.00,
    description: 'Latest Pro preview for technical hardware comparisons.'
  },
  'gemini-flash-latest': {
    model: 'gemini-flash-latest',
    displayName: 'Gemini Flash Latest',
    inputPerMillionUSD: 0.075,
    outputPerMillionUSD: 0.30,
    description: 'Standard Flash fallback.'
  }
};

const USD_TO_INR = 86.5;

interface CachedResponse {
  key: string;
  query: string;
  model: string;
  fullText: string;
  toolTraces: any[];
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  cachedAt: number;
  expiresAt: number;
}

class GeminiApiManager {
  private cache = new Map<string, CachedResponse>();
  private cacheTTLMs = 30 * 60 * 1000; // 30 minutes TTL
  private maxCacheEntries = 200;

  // Rate Limiter: IP -> timestamp array
  private requestBuckets = new Map<string, number[]>();
  private rateLimitWindowMs = 60 * 1000; // 1 minute
  private maxRequestsPerWindow = 25; // 25 requests per minute

  // Analytics Metrics
  private totalRequests = 0;
  private successfulRequests = 0;
  private cachedRequests = 0;
  private failedRequests = 0;
  private rateLimitedRequests = 0;

  private totalPromptTokens = 0;
  private totalCompletionTokens = 0;
  private totalTokens = 0;
  private totalCachedTokensSaved = 0;

  private totalCostUSD = 0;
  private totalCostINR = 0;

  // Errors by code
  private errorBreakdown = {
    quota429: 0,
    overload503: 0,
    timeout: 0,
    other: 0
  };

  // Recent 100 audit logs
  private auditLogs: UsageAuditRecord[] = [];

  constructor() {
    // Periodic cleanup of expired cache entries every 10 minutes
    if (typeof setInterval !== 'undefined') {
      setInterval(() => this.pruneExpiredCache(), 10 * 60 * 1000);
    }
  }

  // --- Caching Engine ---
  private normalizeKey(query: string, model: string, watchlistIds?: string[]): string {
    const cleanQuery = query.toLowerCase().trim().replace(/[^\w\s]/g, '').slice(0, 160);
    const wKey = (watchlistIds || []).sort().join(',');
    return `${model}::${cleanQuery}::${wKey}`;
  }

  public getCached(query: string, model: string, watchlistIds?: string[]): CachedResponse | null {
    const key = this.normalizeKey(query, model, watchlistIds);
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry;
  }

  public setCached(
    query: string,
    model: string,
    fullText: string,
    toolTraces: any[],
    promptTokens: number,
    completionTokens: number,
    watchlistIds?: string[]
  ): void {
    if (!fullText || fullText.length < 50) return;

    if (this.cache.size >= this.maxCacheEntries) {
      // Evict oldest entry
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey) this.cache.delete(oldestKey);
    }

    const key = this.normalizeKey(query, model, watchlistIds);
    const now = Date.now();
    const total = promptTokens + completionTokens;

    this.cache.set(key, {
      key,
      query,
      model,
      fullText,
      toolTraces,
      promptTokens,
      completionTokens,
      totalTokens: total,
      cachedAt: now,
      expiresAt: now + this.cacheTTLMs
    });
  }

  public clearCache(): void {
    this.cache.clear();
  }

  private pruneExpiredCache(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now > entry.expiresAt) {
        this.cache.delete(key);
      }
    }
  }

  // --- Rate Limiting ---
  public checkRateLimit(clientId: string): { allowed: boolean; retryAfterSeconds: number; currentUsage: number } {
    const now = Date.now();
    const timestamps = this.requestBuckets.get(clientId) || [];

    // Filter timestamps within the current sliding window
    const recent = timestamps.filter(t => now - t < this.rateLimitWindowMs);

    if (recent.length >= this.maxRequestsPerWindow) {
      const oldestInWindow = recent[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((this.rateLimitWindowMs - (now - oldestInWindow)) / 1000));
      this.rateLimitedRequests++;
      this.recordAudit({
        model: 'rate-limited',
        queryPreview: 'Client exceeded rate limit',
        cacheHit: false,
        promptTokens: 0,
        completionTokens: 0,
        latencyMs: 0,
        status: 'rate_limited',
        errorDetail: `Rate limit of ${this.maxRequestsPerWindow} req/min exceeded.`
      });
      return { allowed: false, retryAfterSeconds, currentUsage: recent.length };
    }

    recent.push(now);
    this.requestBuckets.set(clientId, recent);
    return { allowed: true, retryAfterSeconds: 0, currentUsage: recent.length };
  }

  // --- Cost & Token Calculation ---
  public calculateCost(model: string, promptTokens: number, completionTokens: number): { costUSD: number; costINR: number } {
    const pricing = SUPPORTED_MODELS[model] || SUPPORTED_MODELS['gemini-pro-latest'];
    const inputCost = (promptTokens / 1_000_000) * pricing.inputPerMillionUSD;
    const outputCost = (completionTokens / 1_000_000) * pricing.outputPerMillionUSD;
    const costUSD = inputCost + outputCost;
    const costINR = costUSD * USD_TO_INR;
    return { costUSD, costINR };
  }

  // --- Usage Recording ---
  public recordRequest(params: {
    model: string;
    queryPreview: string;
    cacheHit: boolean;
    promptTokens: number;
    completionTokens: number;
    latencyMs: number;
    status: 'success' | 'cached' | 'error' | 'fallback';
    errorDetail?: string;
  }): UsageAuditRecord {
    const { model, queryPreview, cacheHit, promptTokens, completionTokens, latencyMs, status, errorDetail } = params;

    this.totalRequests++;

    if (cacheHit) {
      this.cachedRequests++;
      this.successfulRequests++;
      this.totalCachedTokensSaved += (promptTokens + completionTokens);
    } else if (status === 'success' || status === 'fallback') {
      this.successfulRequests++;
      this.totalPromptTokens += promptTokens;
      this.totalCompletionTokens += completionTokens;
      this.totalTokens += (promptTokens + completionTokens);

      const { costUSD, costINR } = this.calculateCost(model, promptTokens, completionTokens);
      this.totalCostUSD += costUSD;
      this.totalCostINR += costINR;
    } else {
      this.failedRequests++;
      if (errorDetail?.includes('429')) this.errorBreakdown.quota429++;
      else if (errorDetail?.includes('503')) this.errorBreakdown.overload503++;
      else if (errorDetail?.toLowerCase().includes('timeout') || errorDetail?.toLowerCase().includes('abort')) this.errorBreakdown.timeout++;
      else this.errorBreakdown.other++;
    }

    const { costUSD, costINR } = this.calculateCost(model, promptTokens, completionTokens);

    return this.recordAudit({
      model,
      queryPreview: queryPreview.slice(0, 100),
      cacheHit,
      promptTokens,
      completionTokens,
      latencyMs,
      status,
      errorDetail
    });
  }

  private recordAudit(params: {
    model: string;
    queryPreview: string;
    cacheHit: boolean;
    promptTokens: number;
    completionTokens: number;
    latencyMs: number;
    status: 'success' | 'cached' | 'rate_limited' | 'error' | 'fallback';
    errorDetail?: string;
  }): UsageAuditRecord {
    const { costUSD, costINR } = this.calculateCost(params.model, params.promptTokens, params.completionTokens);
    const record: UsageAuditRecord = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      model: params.model,
      queryPreview: params.queryPreview,
      cacheHit: params.cacheHit,
      promptTokens: params.promptTokens,
      completionTokens: params.completionTokens,
      totalTokens: params.promptTokens + params.completionTokens,
      costUSD,
      costINR,
      latencyMs: params.latencyMs,
      status: params.status,
      errorDetail: params.errorDetail
    };

    this.auditLogs.unshift(record);
    if (this.auditLogs.length > 100) {
      this.auditLogs.pop();
    }

    return record;
  }

  // --- Admin Reporting API ---
  public getUsageReport() {
    const cacheHitRate = this.totalRequests > 0
      ? ((this.cachedRequests / this.totalRequests) * 100).toFixed(1) + '%'
      : '0.0%';

    return {
      overview: {
        totalRequests: this.totalRequests,
        successfulRequests: this.successfulRequests,
        cachedRequests: this.cachedRequests,
        failedRequests: this.failedRequests,
        rateLimitedRequests: this.rateLimitedRequests,
        cacheHitRate,
        cacheEntriesActive: this.cache.size
      },
      tokens: {
        totalPromptTokens: this.totalPromptTokens,
        totalCompletionTokens: this.totalCompletionTokens,
        totalTokens: this.totalTokens,
        cachedTokensSaved: this.totalCachedTokensSaved
      },
      estimatedCosts: {
        totalCostUSD: `$${this.totalCostUSD.toFixed(4)}`,
        totalCostINR: `₹${this.totalCostINR.toFixed(2)}`,
        cachedSavingsUSD: `$${(this.totalCachedTokensSaved / 1_000_000 * 0.15).toFixed(4)}`,
        cachedSavingsINR: `₹${(this.totalCachedTokensSaved / 1_000_000 * 0.15 * USD_TO_INR).toFixed(2)}`
      },
      errorBreakdown: this.errorBreakdown,
      supportedModels: Object.values(SUPPORTED_MODELS),
      recentLogs: this.auditLogs.slice(0, 30)
    };
  }

  public resetStats(): void {
    this.totalRequests = 0;
    this.successfulRequests = 0;
    this.cachedRequests = 0;
    this.failedRequests = 0;
    this.rateLimitedRequests = 0;
    this.totalPromptTokens = 0;
    this.totalCompletionTokens = 0;
    this.totalTokens = 0;
    this.totalCachedTokensSaved = 0;
    this.totalCostUSD = 0;
    this.totalCostINR = 0;
    this.errorBreakdown = { quota429: 0, overload503: 0, timeout: 0, other: 0 };
    this.auditLogs = [];
  }
}

// Global Singleton (persists across API invocations in runtime memory)
export const apiManager = new GeminiApiManager();
