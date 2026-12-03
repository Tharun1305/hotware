import { 
  ProviderDomain, 
  ProviderHealth, 
  ProviderHealthStatus, 
  RateLimitStatus, 
  QuotaInfo 
} from './types';
import { jobMonitorService } from './JobMonitorService';

export abstract class BaseAdapter {
  abstract readonly domain: ProviderDomain;
  abstract readonly providerId: string;
  abstract readonly providerName: string;
  abstract readonly requiresApiKey: boolean;
  abstract readonly sourceAttribution: string;

  protected cache = new Map<string, { data: any; expiresAt: number; cachedAt: number }>();
  protected inFlight = new Map<string, Promise<any>>();
  
  protected lastSuccessfulSync: number = Date.now();
  protected lastSuccessfulRequest: number = Date.now();
  protected lastFailedRequest?: number;
  protected lastFailedError?: string;
  protected lastDataRefresh: number = Date.now();
  protected lastHealthStatus: ProviderHealthStatus = 'OPERATIONAL';
  protected lastError?: string;

  protected requestsUsed: number = 0;
  protected errorCount: number = 0;
  protected consecutiveFailures: number = 0;
  protected timeoutMs: number = 8000; // 8 second timeout ceiling

  // Rate Limiter tracking (Sliding 60-second window)
  protected rateLimitLimit: number = 120; // requests per minute
  protected rateLimitRemaining: number = 120;
  protected rateLimitWindowStart: number = Date.now();

  /**
   * Safe sliding-window rate limit checker
   */
  protected checkRateLimit(): boolean {
    const now = Date.now();
    if (now - this.rateLimitWindowStart > 60000) {
      this.rateLimitWindowStart = now;
      this.rateLimitRemaining = this.rateLimitLimit;
    }

    if (this.rateLimitRemaining <= 0) {
      jobMonitorService.recordApiLog({
        providerId: this.providerId,
        domain: this.domain,
        action: 'rate_limit_throttle',
        status: 'THROTTLED',
        latencyMs: 1,
        errorDetails: `Provider rate limit of ${this.rateLimitLimit} req/min reached.`
      });
      return false;
    }

    this.rateLimitRemaining--;
    return true;
  }

  /**
   * Generic request deduplication + TTL caching + Timeout + Backoff wrapper
   */
  protected async executeCached<T>(
    cacheKey: string,
    ttlMs: number,
    fetcher: () => Promise<T>,
    actionName: string = 'query_data'
  ): Promise<T> {
    const now = Date.now();

    // 1. Check TTL cache
    const cached = this.cache.get(cacheKey);
    if (cached && now < cached.expiresAt) {
      return cached.data as T;
    }

    // 2. Request Deduplication: reuse in-flight promise if identical query is already running
    const existingPromise = this.inFlight.get(cacheKey);
    if (existingPromise) {
      return existingPromise as Promise<T>;
    }

    // 3. Check Rate Limit
    if (!this.checkRateLimit()) {
      if (cached) {
        // Fallback to stale cached data during throttle
        return cached.data as T;
      }
      throw new Error(`Rate limit exceeded for provider ${this.providerName}. Please retry shortly.`);
    }

    const startPerf = performance.now();
    this.requestsUsed++;

    // 4. Initiate fetch with backoff and strict timeout
    const fetchPromise = (async () => {
      try {
        const result = await this.executeWithTimeoutAndRetry(fetcher);
        const latencyMs = Math.round(performance.now() - startPerf);

        this.cache.set(cacheKey, {
          data: result,
          expiresAt: Date.now() + ttlMs,
          cachedAt: Date.now()
        });

        this.lastSuccessfulSync = Date.now();
        this.lastSuccessfulRequest = Date.now();
        this.lastDataRefresh = Date.now();
        this.lastHealthStatus = 'OPERATIONAL';
        this.lastError = undefined;
        this.consecutiveFailures = 0;

        jobMonitorService.recordApiLog({
          providerId: this.providerId,
          domain: this.domain,
          action: actionName,
          status: 'SUCCESS',
          latencyMs
        });

        return result;
      } catch (err: any) {
        const latencyMs = Math.round(performance.now() - startPerf);
        this.errorCount++;
        this.consecutiveFailures++;
        this.lastFailedRequest = Date.now();
        this.lastFailedError = err.message || 'Operation failed';
        this.lastHealthStatus = this.consecutiveFailures >= 3 ? 'OFFLINE' : 'DEGRADED';
        this.lastError = this.lastFailedError;

        jobMonitorService.recordApiLog({
          providerId: this.providerId,
          domain: this.domain,
          action: actionName,
          status: 'FAILED',
          latencyMs,
          errorDetails: this.lastFailedError
        });

        // If stale cache is available, return it on failure as safe fallback
        if (cached) {
          console.warn(`[${this.providerId}] Request failed, serving preserved stale data: ${err.message}`);
          return cached.data as T;
        }

        throw err;
      } finally {
        this.inFlight.delete(cacheKey);
      }
    })();

    this.inFlight.set(cacheKey, fetchPromise);
    return fetchPromise;
  }

  /**
   * Exponential backoff retry handler with timeout protection
   */
  protected async executeWithTimeoutAndRetry<T>(
    fn: () => Promise<T>,
    maxRetries = 2,
    initialDelayMs = 400
  ): Promise<T> {
    let delay = initialDelayMs;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        // Strict timeout protection
        const timeoutPromise = new Promise<never>((_, reject) => {
          setTimeout(() => reject(new Error(`Timeout of ${this.timeoutMs}ms exceeded on ${this.providerId}`)), this.timeoutMs);
        });

        return await Promise.race([fn(), timeoutPromise]);
      } catch (err: any) {
        if (attempt === maxRetries) {
          throw err;
        }

        jobMonitorService.recordApiLog({
          providerId: this.providerId,
          domain: this.domain,
          action: 'retry_backoff_attempt',
          status: 'RETRY',
          latencyMs: delay,
          retryAttempt: attempt + 1,
          errorDetails: err.message
        });

        const jitter = Math.random() * 150;
        await new Promise(r => setTimeout(r, delay + jitter));
        delay *= 2;
      }
    }
    throw new Error(`Max retries (${maxRetries}) exceeded for ${this.providerId}`);
  }

  /**
   * Flush all cached items
   */
  public clearCache(): void {
    this.cache.clear();
  }

  /**
   * Comprehensive Health Check Contract (Zero API key exposure)
   */
  public async checkHealth(): Promise<ProviderHealth> {
    const start = performance.now();
    let status: ProviderHealthStatus = 'OPERATIONAL';
    let errorMessage: string | undefined = undefined;

    if (this.requiresApiKey && !this.isApiKeyConfigured()) {
      status = 'UNCONFIGURED';
      errorMessage = `Missing environment credentials for ${this.providerId}`;
    } else {
      try {
        const isHealthy = await this.pingProvider();
        status = isHealthy ? (this.consecutiveFailures > 0 ? 'DEGRADED' : 'OPERATIONAL') : 'DEGRADED';
      } catch (err: any) {
        status = 'OFFLINE';
        errorMessage = err.message;
      }
    }

    const latencyMs = Math.round(performance.now() - start);

    const now = Date.now();
    const rateLimitStatus: RateLimitStatus = {
      limit: this.rateLimitLimit,
      remaining: Math.max(0, this.rateLimitRemaining),
      resetAt: this.rateLimitWindowStart + 60000,
      isThrottled: this.rateLimitRemaining <= 0,
      windowSeconds: 60
    };

    // Stale warning: if last refresh was older than 24h
    const staleWarning = (now - this.lastDataRefresh) > (24 * 3600 * 1000);

    return {
      domain: this.domain,
      providerId: this.providerId,
      providerName: this.providerName,
      status,
      latencyMs,
      lastChecked: now,
      lastSuccessfulSync: this.lastSuccessfulSync,
      lastSuccessfulRequest: this.lastSuccessfulRequest,
      lastFailedRequest: this.lastFailedRequest,
      lastFailedError: this.lastFailedError,
      lastDataRefresh: this.lastDataRefresh,
      requestsUsed: this.requestsUsed,
      errorCount: this.errorCount,
      consecutiveFailures: this.consecutiveFailures,
      rateLimitStatus,
      quotaInfo: this.getQuotaInfo(),
      nextScheduledRefresh: now + 8 * 3600 * 1000,
      staleWarning,
      sourceAttribution: this.sourceAttribution,
      requiresApiKey: this.requiresApiKey,
      isApiKeyConfigured: this.isApiKeyConfigured(),
      cachedEntriesCount: this.cache.size,
      timeoutMs: this.timeoutMs,
      errorMessage
    };
  }

  protected getQuotaInfo(): QuotaInfo | undefined {
    return {
      tier: 'Standard Integration Tier',
      requestsLimit: `${this.rateLimitLimit} req/min`,
      remainingRequests: `${this.rateLimitRemaining}`,
      notes: 'Monitored continuously with exponential backoff & deduplication'
    };
  }

  protected abstract isApiKeyConfigured(): boolean;
  protected abstract pingProvider(): Promise<boolean>;
}
