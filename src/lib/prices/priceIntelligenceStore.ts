import fs from 'fs';
import path from 'path';
import { 
  ProductPriceIntelligence, 
  PriceObservation, 
  DailyPriceSnapshot, 
  PriceIntelligenceStats, 
  ProductAvailability 
} from './types';
import { PRODUCTS } from '@/lib/hardwareData';
import { ProductComplete } from '@/types/hardware';

const DATA_DIR = path.join(process.cwd(), 'data');
const PRICE_STORE_FILE = path.join(DATA_DIR, 'price_intelligence.json');

export class PriceIntelligenceStore {
  private data: Record<string, ProductPriceIntelligence> = {};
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

      if (fs.existsSync(PRICE_STORE_FILE)) {
        const raw = fs.readFileSync(PRICE_STORE_FILE, 'utf-8');
        this.data = JSON.parse(raw);
        if (this.seedMissingProducts()) {
          this.persist();
        }
      } else {
        // Seed initial price intelligence from PRODUCTS database
        this.seedInitialData();
        this.persist();
      }

      this.isLoaded = true;
    } catch (err) {
      console.error('[PriceIntelligenceStore] Initialization error:', err);
      this.isLoaded = true;
    }
  }

  private buildIntelligenceEntry(p: ProductComplete, today: string): ProductPriceIntelligence {
    const history = p.priceHistory || [];
    const snapshots: DailyPriceSnapshot[] = history.map(h => ({
      date: h.date,
      priceINR: h.priceINR,
      retailerName: h.retailerName,
      inStock: true
    }));

    // Ensure snapshots are strictly sorted by date ascending
    snapshots.sort((a, b) => a.date.localeCompare(b.date));

    const nowTs = Date.now();
    const retailers: PriceObservation[] = (p.retailerPrices || []).map(r => ({
      id: `obs_${p.id}_${r.retailerId}_${nowTs}`,
      productId: p.id,
      productSlug: p.slug,
      modelNumber: p.modelNumber,
      retailerId: r.retailerId,
      retailerName: r.retailerName,
      priceINR: r.priceINR,
      inStock: r.inStock,
      productUrl: r.productUrl,
      observedAt: new Date(r.lastCheckedDate || today).getTime(),
      date: r.lastCheckedDate || today
    }));

    const stats = this.computeStats(p, snapshots, retailers);

    return {
      productId: p.id,
      productSlug: p.slug,
      productName: p.name,
      modelNumber: p.modelNumber,
      category: p.category,
      status: p.status,
      currentRetailers: retailers,
      historicalSnapshots: snapshots,
      stats,
      recentChanges: [],
      lastChecked: nowTs,
      trackingStartDate: snapshots[0]?.date || today
    };
  }

  private seedInitialData(): void {
    const today = new Date().toISOString().split('T')[0];
    for (const p of PRODUCTS) {
      this.data[p.id] = this.buildIntelligenceEntry(p, today);
    }
  }

  private seedMissingProducts(): boolean {
    const today = new Date().toISOString().split('T')[0];
    const validIds = new Set(PRODUCTS.map(p => p.id));
    let changed = false;

    for (const id of Object.keys(this.data)) {
      if (!validIds.has(id)) {
        delete this.data[id];
        changed = true;
      }
    }

    for (const p of PRODUCTS) {
      if (!this.data[p.id]) {
        this.data[p.id] = this.buildIntelligenceEntry(p, today);
        changed = true;
      }
    }
    return changed;
  }

  public computeStats(
    product: { status?: string; msrpINR: number; currentLowestPriceINR: number },
    snapshots: DailyPriceSnapshot[],
    currentRetailers: PriceObservation[]
  ): PriceIntelligenceStats {
    const today = new Date().toISOString().split('T')[0];

    // Determine availability status
    let availability: ProductAvailability = 'IN_STOCK';
    if (product.status === 'discontinued') {
      availability = 'DISCONTINUED';
    } else if (currentRetailers.length > 0 && currentRetailers.every(r => !r.inStock)) {
      availability = 'OUT_OF_STOCK';
    }

    const prices = snapshots.map(s => s.priceINR).filter(p => typeof p === 'number' && p > 0);
    const currentPrices = currentRetailers.filter(r => r.inStock && r.priceINR > 0).map(r => r.priceINR);
    
    const lowestSpot = currentPrices.length > 0 
      ? Math.min(...currentPrices) 
      : (product.currentLowestPriceINR || product.msrpINR);

    const lowestRetailer = currentRetailers.find(r => r.priceINR === lowestSpot)?.retailerName 
      || currentRetailers[0]?.retailerName 
      || 'Amazon India';

    if (prices.length === 0) {
      return {
        currentLowestINR: lowestSpot,
        currentRetailer: lowestRetailer,
        msrpINR: product.msrpINR,
        minObservedINR: lowestSpot,
        maxObservedINR: lowestSpot,
        avgObservedINR: lowestSpot,
        medianObservedINR: lowestSpot,
        firstTrackedDate: today,
        lastTrackedDate: today,
        daysTracked: 1,
        totalSnapshots: 0,
        hasSufficientHistory: false,
        trackingNotice: 'Tracking initiated recently — preliminary baseline data collected.',
        priceMovement: {
          changeINR: 0,
          percentChange: 0,
          direction: 'FLAT',
          isAllTimeLow: true,
          periodDays: 0
        },
        availabilityStatus: availability,
        lastObservedAt: Date.now()
      };
    }

    // Precise mathematical metrics calculated from ground-truth observations
    const minObserved = Math.min(...prices);
    const maxObserved = Math.max(...prices);
    const sum = prices.reduce((a, b) => a + b, 0);
    const avgObserved = Math.round(sum / prices.length);

    const sorted = [...prices].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const medianObserved = sorted.length % 2 !== 0
      ? sorted[mid]
      : Math.round((sorted[mid - 1] + sorted[mid]) / 2);

    const firstDate = snapshots[0].date;
    const lastDate = snapshots[snapshots.length - 1].date;

    const d1 = new Date(firstDate).getTime();
    const d2 = new Date(lastDate).getTime();
    const daysTracked = Math.max(1, Math.round(Math.abs(d2 - d1) / (1000 * 3600 * 24)) + 1);

    const hasSufficientHistory = snapshots.length >= 3 && daysTracked >= 3;
    const trackingNotice = !hasSufficientHistory
      ? 'Tracking initiated recently — preliminary baseline data collected. Long-term trend analysis requires 3+ days of verified observations.'
      : undefined;

    // Price movement over recorded window
    const baselinePrice = snapshots[0]?.priceINR || lowestSpot;
    const changeINR = lowestSpot - baselinePrice;
    const percentChange = baselinePrice > 0 ? Math.round((changeINR / baselinePrice) * 100) : 0;
    const direction = changeINR < 0 ? 'DOWN' : changeINR > 0 ? 'UP' : 'FLAT';
    const isAllTimeLow = lowestSpot <= minObserved;

    return {
      currentLowestINR: lowestSpot,
      currentRetailer: lowestRetailer,
      msrpINR: product.msrpINR,
      minObservedINR: minObserved,
      maxObservedINR: maxObserved,
      avgObservedINR: avgObserved,
      medianObservedINR: medianObserved,
      firstTrackedDate: firstDate,
      lastTrackedDate: lastDate,
      daysTracked,
      totalSnapshots: snapshots.length,
      hasSufficientHistory,
      trackingNotice,
      priceMovement: {
        changeINR,
        percentChange,
        direction,
        isAllTimeLow,
        periodDays: daysTracked
      },
      availabilityStatus: availability,
      lastObservedAt: Date.now()
    };
  }

  public getPriceIntelligence(slugOrId: string): ProductPriceIntelligence | null {
    const q = slugOrId.toLowerCase().trim();
    if (this.data[q]) return this.data[q];

    const match = Object.values(this.data).find(p => 
      p.productId === q || 
      p.productSlug === q || 
      p.modelNumber.toLowerCase() === q
    );

    return match || null;
  }

  public getAllPriceIntelligence(): ProductPriceIntelligence[] {
    return Object.values(this.data);
  }

  public getPriceDrops(limit = 10): ProductPriceIntelligence[] {
    return Object.values(this.data)
      .filter(p => p.stats.currentLowestINR < p.stats.msrpINR && p.stats.availabilityStatus === 'IN_STOCK')
      .sort((a, b) => {
        const discountA = a.stats.msrpINR - a.stats.currentLowestINR;
        const discountB = b.stats.msrpINR - b.stats.currentLowestINR;
        return discountB - discountA;
      })
      .slice(0, limit);
  }

  public recordObservations(
    productId: string, 
    newObservations: PriceObservation[],
    skipPersist = false
  ): {
    updated: boolean;
    priceChanged: boolean;
    stockChanged: boolean;
    snapshotAppended: boolean;
    deltas: Array<{ retailer: string; oldPrice: number; newPrice: number }>;
  } {
    let entry = this.data[productId];
    if (!entry) {
      const prod = PRODUCTS.find(p => p.id === productId || p.slug === productId);
      if (!prod) {
        return { updated: false, priceChanged: false, stockChanged: false, snapshotAppended: false, deltas: [] };
      }
      this.data[prod.id] = {
        productId: prod.id,
        productSlug: prod.slug,
        productName: prod.name,
        modelNumber: prod.modelNumber,
        category: prod.category,
        status: prod.status,
        currentRetailers: [],
        historicalSnapshots: [],
        stats: this.computeStats(prod, [], []),
        recentChanges: [],
        lastChecked: Date.now(),
        trackingStartDate: new Date().toISOString().split('T')[0]
      };
      entry = this.data[prod.id];
    }

    const today = new Date().toISOString().split('T')[0];
    let priceChanged = false;
    let stockChanged = false;
    let snapshotAppended = false;
    const deltas: Array<{ retailer: string; oldPrice: number; newPrice: number }> = [];

    // Update retailer prices and track deltas
    for (const obs of newObservations) {
      const existingRetailerIdx = entry.currentRetailers.findIndex(r => r.retailerId === obs.retailerId);
      
      if (existingRetailerIdx >= 0) {
        const prev = entry.currentRetailers[existingRetailerIdx];
        if (prev.priceINR !== obs.priceINR) {
          priceChanged = true;
          const delta = obs.priceINR - prev.priceINR;
          const pct = prev.priceINR > 0 ? Math.round((delta / prev.priceINR) * 100) : 0;
          deltas.push({ retailer: obs.retailerName, oldPrice: prev.priceINR, newPrice: obs.priceINR });
          
          entry.recentChanges.unshift({
            timestamp: Date.now(),
            retailerName: obs.retailerName,
            previousPriceINR: prev.priceINR,
            newPriceINR: obs.priceINR,
            deltaINR: delta,
            percentChange: pct
          });
        }

        if (prev.inStock !== obs.inStock) {
          stockChanged = true;
        }

        entry.currentRetailers[existingRetailerIdx] = obs;
      } else {
        entry.currentRetailers.push(obs);
        priceChanged = true;
      }
    }

    // Keep only last 20 changes
    entry.recentChanges = entry.recentChanges.slice(0, 20);

    // Save or update daily historical snapshot
    const inStockRetailers = entry.currentRetailers.filter(r => r.inStock && r.priceINR > 0);
    const lowestToday = inStockRetailers.length > 0
      ? Math.min(...inStockRetailers.map(r => r.priceINR))
      : Math.min(...entry.currentRetailers.map(r => r.priceINR));
    
    const lowestRetailer = entry.currentRetailers.find(r => r.priceINR === lowestToday)?.retailerName || 'Amazon India';

    const existingTodaySnapshotIdx = entry.historicalSnapshots.findIndex(s => s.date === today);
    if (existingTodaySnapshotIdx >= 0) {
      // Update today's snapshot if lower or updated
      entry.historicalSnapshots[existingTodaySnapshotIdx] = {
        date: today,
        priceINR: lowestToday,
        retailerName: lowestRetailer,
        inStock: inStockRetailers.length > 0
      };
    } else {
      // Append today's new daily snapshot
      snapshotAppended = true;
      entry.historicalSnapshots.push({
        date: today,
        priceINR: lowestToday,
        retailerName: lowestRetailer,
        inStock: inStockRetailers.length > 0
      });
      // Sort snapshots chronologically
      entry.historicalSnapshots.sort((a, b) => a.date.localeCompare(b.date));
    }

    // Recompute statistics from ground truth
    entry.stats = this.computeStats(
      { status: entry.status, msrpINR: entry.stats.msrpINR, currentLowestPriceINR: lowestToday },
      entry.historicalSnapshots,
      entry.currentRetailers
    );

    entry.lastChecked = Date.now();
    if (!skipPersist) {
      this.persist();
    }

    return { updated: true, priceChanged, stockChanged, snapshotAppended, deltas };
  }

  public persist(): void {
    try {
      fs.writeFileSync(PRICE_STORE_FILE, JSON.stringify(this.data), 'utf-8');
    } catch (err) {
      console.error('[PriceIntelligenceStore] Persistence error:', err);
    }
  }

  public getMarketOverview() {
    const products = Object.values(this.data);
    const inStock = products.filter(p => p.stats.availabilityStatus === 'IN_STOCK');
    const outOfStock = products.filter(p => p.stats.availabilityStatus === 'OUT_OF_STOCK');
    const discontinued = products.filter(p => p.stats.availabilityStatus === 'DISCONTINUED');
    const drops = products.filter(p => p.stats.currentLowestINR < p.stats.msrpINR);

    const totalDiscountINR = drops.reduce((sum, p) => sum + (p.stats.msrpINR - p.stats.currentLowestINR), 0);
    const avgDiscountINR = drops.length > 0 ? Math.round(totalDiscountINR / drops.length) : 0;

    return {
      totalTrackedSKUs: products.length,
      inStockCount: inStock.length,
      outOfStockCount: outOfStock.length,
      discontinuedCount: discontinued.length,
      priceDropsActiveCount: drops.length,
      averageDiscountINR: avgDiscountINR,
      lastUpdated: Date.now()
    };
  }
}

// Master Global Singleton
export const priceIntelligenceStore = new PriceIntelligenceStore();
