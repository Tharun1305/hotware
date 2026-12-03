import { hardwareRefreshService } from './hardwareRefreshService';
import { hardwareChangeStore } from './hardwareChangeStore';
import { newsScheduler } from '@/lib/news/newsScheduler';
import { RefreshTier, RefreshExecutionResult } from './types';

declare global {
  var __hotwareHardwareScheduler: HardwareScheduler | undefined;
}

export class HardwareScheduler {
  private priceTimer: NodeJS.Timeout | null = null;
  private catalogTimer: NodeJS.Timeout | null = null;
  private isRunning = false;

  private priceIntervalMs = 8 * 3600 * 1000; // 8 hours (within 6–12h range)
  private catalogIntervalMs = 24 * 3600 * 1000; // 24 hours (daily)

  constructor() {
    const syncState = hardwareChangeStore.getSyncState();
    const priceHours = Math.max(6, Math.min(12, syncState.tiers.retailerPrices.intervalHours || 8));
    this.priceIntervalMs = priceHours * 3600 * 1000;
  }

  public setPriceIntervalHours(hours: number): void {
    const clamped = Math.max(6, Math.min(12, hours));
    this.priceIntervalMs = clamped * 3600 * 1000;
    hardwareChangeStore.updateTierStatus('RETAILER_PRICES', {
      intervalHours: clamped,
      nextRun: Date.now() + this.priceIntervalMs
    });
    if (this.isRunning) {
      this.restart();
    }
  }

  public start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    console.log(`[HardwareScheduler] Initializing Multi-Tier Hardware Refresh Scheduler (Prices: ${this.priceIntervalMs / 3600000}h, Catalogs/Specs: 24h)`);

    // Ensure news scheduler is also running
    newsScheduler.start();

    // 1. Retailer Prices Timer (6–12h)
    this.priceTimer = setInterval(async () => {
      try {
        console.log('[HardwareScheduler] Executing scheduled retailer price refresh cycle...');
        await hardwareRefreshService.refreshRetailerPrices();
      } catch (err) {
        console.error('[HardwareScheduler] Scheduled price refresh encountered an error:', err);
      }
    }, this.priceIntervalMs);

    // 2. Daily Catalog, Specs & Benchmarks Timer (24h)
    this.catalogTimer = setInterval(async () => {
      try {
        console.log('[HardwareScheduler] Executing scheduled daily catalog & spec verification cycle...');
        await hardwareRefreshService.refreshProductCatalogs();
        await hardwareRefreshService.refreshSpecifications();
        await hardwareRefreshService.refreshBenchmarks();
      } catch (err) {
        console.error('[HardwareScheduler] Scheduled catalog verification encountered an error:', err);
      }
    }, this.catalogIntervalMs);
  }

  public stop(): void {
    if (this.priceTimer) {
      clearInterval(this.priceTimer);
      this.priceTimer = null;
    }
    if (this.catalogTimer) {
      clearInterval(this.catalogTimer);
      this.catalogTimer = null;
    }
    this.isRunning = false;
    console.log('[HardwareScheduler] Hardware Refresh Scheduler stopped.');
  }

  public restart(): void {
    this.stop();
    this.start();
  }

  public async runNow(tier: RefreshTier = 'ALL', force = false): Promise<any> {
    console.log(`[HardwareScheduler] On-demand execution triggered for tier: ${tier} (force=${force})`);

    if (tier === 'NEWS') {
      return newsScheduler.runNow({ useGemini: true });
    }

    if (tier === 'RETAILER_PRICES') {
      return hardwareRefreshService.refreshRetailerPrices(force);
    }

    if (tier === 'PRODUCT_CATALOGS') {
      return hardwareRefreshService.refreshProductCatalogs();
    }

    if (tier === 'SPECIFICATIONS') {
      return hardwareRefreshService.refreshSpecifications(force);
    }

    if (tier === 'BENCHMARKS') {
      return hardwareRefreshService.refreshBenchmarks(force);
    }

    // Default: ALL
    const hardwareRes = await hardwareRefreshService.refreshAll({ force });
    const newsRes = await newsScheduler.runNow({ useGemini: false });

    return {
      hardware: hardwareRes,
      news: newsRes,
      timestamp: Date.now()
    };
  }

  public getStatus() {
    return {
      isRunning: this.isRunning,
      priceIntervalHours: this.priceIntervalMs / 3600000,
      catalogIntervalHours: this.catalogIntervalMs / 3600000,
      syncState: hardwareChangeStore.getSyncState()
    };
  }
}

// Global Singleton
export const hardwareScheduler = global.__hotwareHardwareScheduler || new HardwareScheduler();

if (process.env.NODE_ENV !== 'production' || !global.__hotwareHardwareScheduler) {
  global.__hotwareHardwareScheduler = hardwareScheduler;
}
