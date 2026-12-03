import { newsIngestionService } from './newsIngestionService';
import { newsStore } from './newsStore';
import { NewsSyncState, IngestionResult } from './types';

// Ensure singleton across Node.js runtime / Next.js module re-evaluations
declare global {
  var __hotwareNewsScheduler: NewsScheduler | undefined;
}

export class NewsScheduler {
  private timer: NodeJS.Timeout | null = null;
  private isRunning = false;
  private intervalMs: number;
  private retryCount = 0;
  private maxRetries = 3;

  constructor() {
    const syncState = newsStore.getSyncState();
    const hours = Math.max(2, Math.min(4, syncState.intervalHours || 3));
    this.intervalMs = hours * 3600 * 1000;
  }

  public setIntervalHours(hours: number): void {
    const clampedHours = Math.max(2, Math.min(4, hours));
    this.intervalMs = clampedHours * 3600 * 1000;
    newsStore.updateSyncState({
      intervalHours: clampedHours,
      nextScheduledSync: Date.now() + this.intervalMs
    });
    if (this.isRunning) {
      this.restart();
    }
  }

  public start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    const syncState = newsStore.getSyncState();
    newsStore.updateSyncState({
      isSchedulerActive: true,
      nextScheduledSync: Date.now() + this.intervalMs
    });

    console.log(`[NewsScheduler] Background News Ingestion Scheduler initialized (Interval: ${this.intervalMs / (3600 * 1000)}h)`);

    // Automatically trigger background ingestion on startup if feed cache is stale
    if (!syncState.lastSyncTimestamp || (Date.now() - syncState.lastSyncTimestamp > this.intervalMs)) {
      setTimeout(() => {
        void this.executeScheduledCycle();
      }, 1500);
    }

    this.timer = setInterval(async () => {
      await this.executeScheduledCycle();
    }, this.intervalMs);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
    newsStore.updateSyncState({ isSchedulerActive: false });
    console.log('[NewsScheduler] News Scheduler stopped.');
  }

  public restart(): void {
    this.stop();
    this.start();
  }

  /**
   * Executes scheduled cycle with automatic exponential-backoff retry on temporary failure
   */
  public async executeScheduledCycle(): Promise<IngestionResult> {
    try {
      console.log('[NewsScheduler] Initiating scheduled automated news ingestion cycle...');
      const result = await newsIngestionService.runIngestionCycle({ useGemini: true });

      if (result.success) {
        this.retryCount = 0;
        console.log(`[NewsScheduler] Scheduled cycle completed: +${result.articlesAdded} new, ~${result.articlesUpdated} updated, ${result.duplicatesSkipped} deduplicated.`);
        return result;
      }

      // If cycle failed and retries remain, attempt exponential backoff
      if (this.retryCount < this.maxRetries) {
        this.retryCount++;
        const backoffMs = Math.pow(3, this.retryCount) * 5000; // 15s, 45s, 135s
        console.warn(`[NewsScheduler] Temporary ingestion issue detected. Scheduling retry ${this.retryCount}/${this.maxRetries} in ${backoffMs / 1000}s...`);

        setTimeout(async () => {
          await this.executeScheduledCycle();
        }, backoffMs);
      } else {
        this.retryCount = 0;
        console.error('[NewsScheduler] Max retry attempts reached for news cycle. Will resume at next standard interval.');
      }

      return result;
    } catch (err: any) {
      console.error('[NewsScheduler] Unexpected error during scheduled cycle:', err);
      return {
        success: false,
        articlesFound: 0,
        articlesAdded: 0,
        articlesUpdated: 0,
        duplicatesSkipped: 0,
        geminiEnriched: 0,
        durationMs: 0,
        errors: [err.message || 'Fatal scheduler exception'],
        source: 'NewsScheduler'
      };
    }
  }

  /**
   * Triggers immediate manual on-demand execution.
   */
  public async runNow(options: { useGemini?: boolean; specificTopicId?: string } = {}): Promise<IngestionResult> {
    console.log('[NewsScheduler] Triggering on-demand immediate news ingestion...');
    return newsIngestionService.runIngestionCycle(options);
  }

  public getStatus(): {
    isRunning: boolean;
    intervalHours: number;
    syncState: NewsSyncState;
  } {
    const syncState = newsStore.getSyncState();
    return {
      isRunning: this.isRunning,
      intervalHours: this.intervalMs / (3600 * 1000),
      syncState
    };
  }
}

// Global Singleton Instance (skip auto-starting during `next build` static analysis/collection)
const isBuildPhase = process.env.NEXT_PHASE === 'phase-production-build';
if (!globalThis.__hotwareNewsScheduler) {
  globalThis.__hotwareNewsScheduler = new NewsScheduler();
  if (!isBuildPhase) {
    globalThis.__hotwareNewsScheduler.start();
  }
}

export const newsScheduler = globalThis.__hotwareNewsScheduler;
