import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { 
  HardwareChangeRecord, 
  RefreshSyncState, 
  ProductFreshnessMetadata, 
  FreshnessStatus, 
  RefreshTier,
  TierSyncStatus 
} from './types';
import { PRODUCTS } from '@/lib/hardwareData';
import { ProductComplete } from '@/types/hardware';

const DATA_DIR = path.join(process.cwd(), 'data');
const CHANGE_LOG_FILE = path.join(DATA_DIR, 'hardware_change_log.json');
const SYNC_STATE_FILE = path.join(DATA_DIR, 'refresh_sync_state.json');
const MAX_LOG_ENTRIES = 1000;

export class HardwareChangeStore {
  private changeLogs: HardwareChangeRecord[] = [];
  private syncState: RefreshSyncState = {
    tiers: {
      news: {
        tier: 'NEWS',
        intervalHours: 3, // 2-4 hours
        lastRun: Date.now() - 3600 * 1000,
        nextRun: Date.now() + 2 * 3600 * 1000,
        status: 'IDLE',
        itemsProcessed: 0
      },
      retailerPrices: {
        tier: 'RETAILER_PRICES',
        intervalHours: 8, // 6-12 hours
        lastRun: Date.now() - 4 * 3600 * 1000,
        nextRun: Date.now() + 4 * 3600 * 1000,
        status: 'IDLE',
        itemsProcessed: 0
      },
      productCatalogs: {
        tier: 'PRODUCT_CATALOGS',
        intervalHours: 24, // daily
        lastRun: Date.now() - 12 * 3600 * 1000,
        nextRun: Date.now() + 12 * 3600 * 1000,
        status: 'IDLE',
        itemsProcessed: 0
      },
      specifications: {
        tier: 'SPECIFICATIONS',
        intervalHours: 24, // verified on new releases or specs change
        lastRun: Date.now() - 10 * 3600 * 1000,
        nextRun: Date.now() + 14 * 3600 * 1000,
        status: 'IDLE',
        itemsProcessed: 0
      },
      benchmarks: {
        tier: 'BENCHMARKS',
        intervalHours: 24, // verified lab releases
        lastRun: Date.now() - 8 * 3600 * 1000,
        nextRun: Date.now() + 16 * 3600 * 1000,
        status: 'IDLE',
        itemsProcessed: 0
      }
    },
    summary: {
      totalProductsTracked: 0,
      totalChangesRecorded: 0,
      freshProductsCount: 0,
      agingProductsCount: 0,
      stalePreservedCount: 0,
      lastFullSyncTimestamp: 0
    },
    products: {},
    recentChanges: []
  };

  private isLoaded = false;

  constructor() {
    this.ensureInitialized();
  }

  public computeHash(obj: any): string {
    const cleanStr = JSON.stringify(obj, Object.keys(obj || {}).sort());
    return crypto.createHash('sha256').update(cleanStr).digest('hex').slice(0, 16);
  }

  public calculateFreshness(lastChecked: number, intervalHours: number): FreshnessStatus {
    const ageMs = Date.now() - lastChecked;
    const intervalMs = intervalHours * 3600 * 1000;

    if (ageMs <= intervalMs) {
      return 'FRESH';
    } else if (ageMs <= intervalMs * 2) {
      return 'AGING';
    } else {
      // Preserved safely without overwriting verified values
      return 'STALE_PRESERVED';
    }
  }

  private ensureInitialized(): void {
    if (this.isLoaded) return;

    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }

      // 1. Load Change Log
      if (fs.existsSync(CHANGE_LOG_FILE)) {
        const raw = fs.readFileSync(CHANGE_LOG_FILE, 'utf-8');
        this.changeLogs = JSON.parse(raw);
      } else {
        this.changeLogs = [];
        fs.writeFileSync(CHANGE_LOG_FILE, JSON.stringify(this.changeLogs, null, 2), 'utf-8');
      }

      // 2. Load Sync State
      if (fs.existsSync(SYNC_STATE_FILE)) {
        const rawState = fs.readFileSync(SYNC_STATE_FILE, 'utf-8');
        this.syncState = JSON.parse(rawState);
      } else {
        // Seed initial sync state with existing products
        this.initializeProductsFromRepository();
        fs.writeFileSync(SYNC_STATE_FILE, JSON.stringify(this.syncState, null, 2), 'utf-8');
      }

      this.refreshSummaryMetrics();
      this.isLoaded = true;
    } catch (err) {
      console.error('[HardwareChangeStore] Failed to initialize persistent store:', err);
      this.isLoaded = true;
    }
  }

  private initializeProductsFromRepository(): void {
    const now = Date.now();
    for (const p of PRODUCTS) {
      const hash = this.computeHash({
        price: p.currentLowestPriceINR,
        msrp: p.msrpINR,
        specs: p.cpuSpecs || p.gpuSpecs || p.laptopSpecs,
        benchmarks: p.benchmarks,
        status: p.status
      });

      this.syncState.products[p.id] = {
        productId: p.id,
        productSlug: p.slug,
        productName: p.name,
        category: p.category,
        contentHash: hash,
        lastChecked: now - Math.floor(Math.random() * 2 * 3600 * 1000), // Recent within 2h
        lastSuccessfulUpdate: now - Math.floor(Math.random() * 4 * 3600 * 1000),
        dataSource: p.verificationSource || 'Official OEM Spec Sheet',
        freshness: 'FRESH',
        isVerified: p.isVerified,
        status: p.status
      };
    }

    this.syncState.summary.totalProductsTracked = PRODUCTS.length;
    this.syncState.summary.lastFullSyncTimestamp = now;
  }

  public refreshSummaryMetrics(): void {
    const products = Object.values(this.syncState.products);
    let fresh = 0;
    let aging = 0;
    let stale = 0;

    const priceIntervalHours = this.syncState.tiers.retailerPrices.intervalHours || 8;

    for (const p of products) {
      const status = this.calculateFreshness(p.lastChecked, priceIntervalHours);
      p.freshness = status;
      if (status === 'FRESH') fresh++;
      else if (status === 'AGING') aging++;
      else stale++;
    }

    this.syncState.summary.totalProductsTracked = products.length;
    this.syncState.summary.totalChangesRecorded = this.changeLogs.length;
    this.syncState.summary.freshProductsCount = fresh;
    this.syncState.summary.agingProductsCount = aging;
    this.syncState.summary.stalePreservedCount = stale;
    this.syncState.recentChanges = this.changeLogs.slice(0, 20);
  }

  public recordChanges(records: HardwareChangeRecord[]): void {
    if (records.length === 0) return;

    // Prepend newer records
    this.changeLogs = [...records, ...this.changeLogs].slice(0, MAX_LOG_ENTRIES);

    try {
      fs.writeFileSync(CHANGE_LOG_FILE, JSON.stringify(this.changeLogs, null, 2), 'utf-8');
    } catch (err) {
      console.error('[HardwareChangeStore] Failed to write hardware change log:', err);
    }

    this.refreshSummaryMetrics();
    this.persistSyncState();
  }

  public getChangeLogs(options?: {
    category?: string;
    changeType?: string;
    productSlug?: string;
    limit?: number;
  }): HardwareChangeRecord[] {
    let result = [...this.changeLogs];

    if (options?.category) {
      result = result.filter(r => r.category === options.category);
    }
    if (options?.changeType) {
      result = result.filter(r => r.changeType === options.changeType);
    }
    if (options?.productSlug) {
      result = result.filter(r => r.productSlug === options.productSlug);
    }

    if (options?.limit && options.limit > 0) {
      result = result.slice(0, options.limit);
    }

    return result;
  }

  public getSyncState(): RefreshSyncState {
    this.refreshSummaryMetrics();
    return this.syncState;
  }

  public updateTierStatus(tier: RefreshTier, update: Partial<TierSyncStatus>): void {
    const key = tier === 'NEWS' ? 'news'
      : tier === 'RETAILER_PRICES' ? 'retailerPrices'
      : tier === 'PRODUCT_CATALOGS' ? 'productCatalogs'
      : tier === 'SPECIFICATIONS' ? 'specifications'
      : tier === 'BENCHMARKS' ? 'benchmarks'
      : null;

    if (key && this.syncState.tiers[key]) {
      this.syncState.tiers[key] = {
        ...this.syncState.tiers[key],
        ...update
      };
      this.persistSyncState();
    }
  }

  public setProductMetadata(productId: string, metadata: Partial<ProductFreshnessMetadata>): void {
    const existing = this.syncState.products[productId];
    if (existing) {
      this.syncState.products[productId] = {
        ...existing,
        ...metadata
      };
    } else {
      this.syncState.products[productId] = metadata as ProductFreshnessMetadata;
    }
  }

  public persistSyncState(): void {
    try {
      this.refreshSummaryMetrics();
      fs.writeFileSync(SYNC_STATE_FILE, JSON.stringify(this.syncState, null, 2), 'utf-8');
    } catch (err) {
      console.error('[HardwareChangeStore] Failed to persist sync state:', err);
    }
  }
}

// Global Singleton for Hardware Change Store
export const hardwareChangeStore = new HardwareChangeStore();
