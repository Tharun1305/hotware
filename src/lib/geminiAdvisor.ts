import { HardwareRepository } from './repository';
import { formatCurrencyINR, formatProductPriceRangeINR } from './formatters';
import { resolveProductPriceBounds } from './priceRange';
import { ProductComplete } from '@/types/hardware';
import { centralizedData } from './integrations/CentralizedDataService';
import { priceIntelligenceStore } from './prices/priceIntelligenceStore';
import { detectSmallTalk } from './advisorHistory';

export const OPENAI_MODELS = [
  'gpt-4o-mini',
  'gpt-4.1-mini',
  'gpt-4o'
];

export const GROK_MODELS = [
  'grok-3-mini',
  'grok-3',
  'grok-2-latest'
];

export const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash',
  'gemini-pro-latest',
  'gemini-3.1-pro-preview',
  'gemini-flash-latest'
];

// Declaration of the 10 Secure Backend Tools for Gemini Function Calling
export const GEMINI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: 'searchHardwareProducts',
        description: 'Searches verified hardware products across CPUs, GPUs, laptops, RAM, SSDs, HDDs, motherboards, PSUs, cooling, monitors, and peripherals with optional category and budget constraints.',
        parameters: {
          type: 'OBJECT',
          properties: {
            query: { type: 'STRING', description: 'Search keywords, model numbers or silicon names (e.g. "RTX 4060", "Core Ultra", "Victus", "7800X3D")' },
            category: { type: 'STRING', description: 'Optional category filter: cpus, gpus, smartphones, laptops, ram, ssds, hdds, motherboards, power-supplies, cooling, monitors, keyboards, mice, peripherals' },
            maxPriceINR: { type: 'NUMBER', description: 'Optional maximum price ceiling in Indian Rupees (INR)' }
          },
          required: ['query']
        }
      },
      {
        name: 'getProductSpecifications',
        description: 'Retrieves exact verified laboratory specifications for a component by its unique slug or ID (e.g. "hp-victus-16-r0074tx", "amd-ryzen-7-7800x3d").',
        parameters: {
          type: 'OBJECT',
          properties: {
            slugOrId: { type: 'STRING', description: 'The unique product slug or ID' }
          },
          required: ['slugOrId']
        }
      },
      {
        name: 'compareProducts',
        description: 'Performs a side-by-side technical comparison of 2 to 4 hardware products across specs, power envelopes, benchmarks, and prices.',
        parameters: {
          type: 'OBJECT',
          properties: {
            productSlugs: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Array of 2 to 4 product slugs to compare'
            }
          },
          required: ['productSlugs']
        }
      },
      {
        name: 'getBenchmarkResults',
        description: 'Retrieves laboratory benchmark scores (PassMark CPU Mark, 3DMark Time Spy Graphics, 1080p Ultra Gaming FPS, Cinebench R23) for one or more product slugs.',
        parameters: {
          type: 'OBJECT',
          properties: {
            slugs: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Array of product slugs to query benchmarks for'
            }
          },
          required: ['slugs']
        }
      },
      {
        name: 'getPriceStatistics',
        description: 'Retrieves price history, current lowest retailer price in India, MSRP, lowest ever recorded price, price drops, and retailer breakdown.',
        parameters: {
          type: 'OBJECT',
          properties: {
            slugOrId: { type: 'STRING', description: 'The product slug or ID' }
          },
          required: ['slugOrId']
        }
      },
      {
        name: 'getRecentNews',
        description: 'Retrieves recent published hardware news, architecture announcements, and regulatory updates from the Hotware News database.',
        parameters: {
          type: 'OBJECT',
          properties: {
            limit: { type: 'NUMBER', description: 'Number of articles to retrieve (default: 3, max: 6)' },
            category: { type: 'STRING', description: 'Optional category filter for news' }
          }
        }
      },
      {
        name: 'getBrandAnnouncements',
        description: 'Retrieves manufacturer profile, overview, origin, and recent press announcements for a hardware brand (e.g. "nvidia", "amd", "intel", "apple", "asus", "lenovo").',
        parameters: {
          type: 'OBJECT',
          properties: {
            brandSlug: { type: 'STRING', description: 'The unique slug of the brand' }
          },
          required: ['brandSlug']
        }
      },
      {
        name: 'checkHardwareCompatibility',
        description: 'Validates PC Builder rig compatibility across CPU, GPU, RAM, Motherboard, PSU wattage headroom, and Cooler TDP limits. Warns about socket mismatches and power deficits.',
        parameters: {
          type: 'OBJECT',
          properties: {
            cpuSlug: { type: 'STRING', description: 'CPU slug (e.g. "amd-ryzen-7-7800x3d")' },
            gpuSlug: { type: 'STRING', description: 'GPU slug (e.g. "nvidia-geforce-rtx-4070-super-desktop")' },
            ramSlug: { type: 'STRING', description: 'RAM module slug' },
            motherboardSlug: { type: 'STRING', description: 'Motherboard slug (e.g. "msi-mag-b650-tomahawk-wifi")' },
            coolerSlug: { type: 'STRING', description: 'CPU cooler slug' },
            psuWattage: { type: 'NUMBER', description: 'Configured power supply wattage in Watts (e.g. 750, 850)' }
          }
        }
      },
      {
        name: 'findAlternativeProducts',
        description: 'Finds alternative products for a specified product: lower-priced budget alternatives, higher-tier performance alternatives, or rival brand alternatives.',
        parameters: {
          type: 'OBJECT',
          properties: {
            slugOrId: { type: 'STRING', description: 'The reference product slug or ID' },
            type: {
              type: 'STRING',
              description: 'Type of alternative desired: "budget", "performance", or "cross_brand"'
            }
          },
          required: ['slugOrId']
        }
      },
      {
        name: 'getWatchlist',
        description: 'Retrieves tracked hardware products from the user portfolio, including current prices, target strike prices, and price drop alert status.',
        parameters: {
          type: 'OBJECT',
          properties: {
            userWatchlistIds: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Optional array of product IDs currently in the user watchlist'
            }
          }
        }
      }
    ]
  }
];

export interface ToolTrace {
  tool: string;
  name: string;
  args: any;
  result: any;
}

/**
 * Validated Backend Tool Dispatcher
 */
export async function executeToolCall(toolName: string, args: any, sessionContext?: { watchlistIds?: string[] }): Promise<any> {
  if (!args || typeof args !== 'object') {
    return { error: 'Invalid tool arguments: Expected an object.' };
  }

  switch (toolName) {
    case 'searchHardwareProducts': {
      const query = typeof args.query === 'string' ? args.query.trim().slice(0, 100) : '';
      const category = typeof args.category === 'string' ? args.category.trim() : undefined;
      const maxPrice = typeof args.maxPriceINR === 'number' && args.maxPriceINR > 0 ? args.maxPriceINR : undefined;

      const rawResults = HardwareRepository.searchProducts(query, category as any, maxPrice);
      const topResults = rawResults.slice(0, 4);

      return {
        matchedCount: rawResults.length,
        returnedCount: topResults.length,
        products: topResults.map(p => ({
          name: p.name,
          slug: p.slug,
          category: p.category,
          estimatedMarketPriceINR: formatProductPriceRangeINR(p),
          estimatedPriceMinINR: resolveProductPriceBounds(p).min,
          estimatedPriceMaxINR: resolveProductPriceBounds(p).max,
          msrpINR: p.msrpINR,
          summary: p.shortSummary,
          url: `/product/${p.slug}`,
          specs: p.laptopSpecs
            ? { cpu: p.laptopSpecs.cpuModel, gpu: p.laptopSpecs.gpuModel, tgpWatts: p.laptopSpecs.gpuConfiguredTGPWatts, ramGB: p.laptopSpecs.ramGB, displaySRGB: p.laptopSpecs.displaySRGBPercent }
            : p.cpuSpecs
            ? { architecture: p.cpuSpecs.architecture, cores: p.cpuSpecs.totalCores, threads: p.cpuSpecs.threads, tdpWatts: p.cpuSpecs.basePowerTDPWatts, socket: p.cpuSpecs.socket }
            : p.gpuSpecs
            ? { vramGB: p.gpuSpecs.vramGB, busBits: p.gpuSpecs.memoryBusWidthBits, tgpWatts: p.gpuSpecs.tgpWatts.typical }
            : p.smartphoneSpecs
            ? { chipset: p.smartphoneSpecs.chipset, display: `${p.smartphoneSpecs.displaySizeInches || '?'}" ${p.smartphoneSpecs.displayType}`, refreshHz: p.smartphoneSpecs.refreshRateHz, ram: p.smartphoneSpecs.ramOptions.join('/'), battery: p.smartphoneSpecs.batteryNote, releaseYear: p.smartphoneSpecs.releaseYear }
            : undefined
        }))
      };
    }

    case 'getProductSpecifications': {
      const slugOrId = typeof args.slugOrId === 'string' ? args.slugOrId.trim() : '';
      if (!slugOrId) return { error: 'slugOrId is required.' };

      const product = HardwareRepository.getProductBySlug(slugOrId) || HardwareRepository.getProductById(slugOrId);
      if (!product) {
        return {
          error: `Product '${slugOrId}' is not currently indexed in Hotware's verified database.`,
          available: false
        };
      }

      // Query centralized adapters for telemetry & verification normalization
      let normalizedSpecs: any = null;
      let verificationSource = product.verificationSource;
      let lastUpdated = product.releaseDate || new Date().toISOString();

      if (product.category === 'desktop-cpus' || product.category === 'cpus') {
        const cpuTelemetry = await centralizedData.getCpuSpecs(product.slug);
        if (cpuTelemetry) {
          normalizedSpecs = cpuTelemetry.data;
          verificationSource = cpuTelemetry.source;
          lastUpdated = new Date(cpuTelemetry.lastUpdated).toISOString();
        }
      } else if (product.category === 'desktop-gpus' || product.category === 'gpus') {
        const gpuTelemetry = await centralizedData.getGpuSpecs(product.slug);
        if (gpuTelemetry) {
          normalizedSpecs = gpuTelemetry.data;
          verificationSource = gpuTelemetry.source;
          lastUpdated = new Date(gpuTelemetry.lastUpdated).toISOString();
        }
      } else if (product.category === 'laptops') {
        const laptopTelemetry = await centralizedData.getLaptopSpecs(product.slug);
        if (laptopTelemetry) {
          normalizedSpecs = laptopTelemetry.data;
          verificationSource = laptopTelemetry.source;
          lastUpdated = new Date(laptopTelemetry.lastUpdated).toISOString();
        }
      }

      return {
        name: product.name,
        slug: product.slug,
        category: product.category,
        brandId: product.brandId,
        estimatedMarketPriceINR: formatProductPriceRangeINR(product),
        estimatedPriceMinINR: resolveProductPriceBounds(product).min,
        estimatedPriceMaxINR: resolveProductPriceBounds(product).max,
        msrpINR: product.msrpINR,
        releaseDate: product.releaseDate,
        summary: product.shortSummary,
        verificationSource,
        lastUpdated,
        url: `/product/${product.slug}`,
        specs: normalizedSpecs || {
          cpu: product.cpuSpecs,
          gpu: product.gpuSpecs,
          laptop: product.laptopSpecs,
          motherboard: product.motherboardSpecs,
          psu: product.psuSpecs,
          cooler: product.coolerSpecs,
          ram: product.ramSpecs,
          storage: product.storageSpecs,
          monitor: product.monitorSpecs,
          smartphone: product.smartphoneSpecs
        },
        benchmarks: product.benchmarks
      };
    }

    case 'compareProducts': {
      const slugs: string[] = Array.isArray(args.productSlugs)
        ? (args.productSlugs as any[]).filter((s: any) => typeof s === 'string').slice(0, 4)
        : [];

      if (slugs.length < 2) {
        return { error: 'At least 2 product slugs are required to compare.' };
      }

      const products = slugs.map(slug => HardwareRepository.getProductBySlug(slug) || HardwareRepository.getProductById(slug)).filter(Boolean) as ProductComplete[];

      if (products.length < 2) {
        return { error: 'Could not find at least 2 valid products from provided slugs in the database.' };
      }

      const category = products[0].category;
      let compareUrl = `/compare`;
      if (category.includes('cpu')) compareUrl = `/compare/cpu?left=${products[0].slug}&right=${products[1].slug}`;
      else if (category.includes('gpu')) compareUrl = `/compare/gpu?left=${products[0].slug}&right=${products[1].slug}`;
      else if (category === 'laptops') compareUrl = `/compare/laptop?left=${products[0].slug}&right=${products[1].slug}`;
      else if (category === 'smartphones') compareUrl = `/compare/smartphone?left=${products[0].slug}&right=${products[1].slug}`;

      return {
        comparisonCount: products.length,
        compareUrl,
        items: products.map(p => ({
          name: p.name,
          slug: p.slug,
          category: p.category,
          estimatedMarketPriceINR: formatProductPriceRangeINR(p),
          estimatedPriceMinINR: resolveProductPriceBounds(p).min,
          estimatedPriceMaxINR: resolveProductPriceBounds(p).max,
          url: `/product/${p.slug}`,
          keySpecs: p.laptopSpecs
            ? `TGP: ${p.laptopSpecs.gpuConfiguredTGPWatts}W | Display: ${p.laptopSpecs.displaySRGBPercent}% sRGB | RAM: ${p.laptopSpecs.ramGB}GB (${p.laptopSpecs.isRamSoldered ? 'Soldered' : 'SO-DIMM Upgradeable'})`
            : p.cpuSpecs
            ? `Cores: ${p.cpuSpecs.totalCores} (${p.cpuSpecs.performanceCores || p.cpuSpecs.totalCores}P+${p.cpuSpecs.efficiencyCores || 0}E) | L3: ${p.cpuSpecs.l3CacheMB || 0}MB | TDP: ${p.cpuSpecs.basePowerTDPWatts}W`
            : p.gpuSpecs
            ? `VRAM: ${p.gpuSpecs.vramGB}GB ${p.gpuSpecs.vramType} (${p.gpuSpecs.memoryBusWidthBits}-bit) | TGP: ${p.gpuSpecs.tgpWatts.typical}W`
            : p.smartphoneSpecs
            ? `SoC: ${p.smartphoneSpecs.chipset} | Display: ${p.smartphoneSpecs.displaySizeInches ? `${p.smartphoneSpecs.displaySizeInches}"` : p.smartphoneSpecs.displayType} @ ${p.smartphoneSpecs.refreshRateHz || '?'}Hz | RAM: ${p.smartphoneSpecs.ramOptions.join('/')} | Battery: ${p.smartphoneSpecs.batteryNote}`
            : p.shortSummary,
          benchmarks: p.benchmarks
        }))
      };
    }

    case 'getBenchmarkResults': {
      const slugs: string[] = Array.isArray(args.slugs)
        ? (args.slugs as any[]).filter((s: any) => typeof s === 'string').slice(0, 4)
        : [];

      if (slugs.length === 0) return { error: 'slugs array is required.' };

      const results = await Promise.all(slugs.map(async slug => {
        // Query centralized benchmark adapter with caching and verification source
        const telemetry = await centralizedData.getBenchmarks(slug);
        if (telemetry) {
          return {
            name: telemetry.productName,
            slug: telemetry.productSlug,
            url: `/product/${telemetry.productSlug}`,
            benchmarks: telemetry.benchmarks,
            benchmarkProvider: telemetry.benchmarkProvider,
            benchmarkVersion: telemetry.benchmarkVersion,
            verificationSource: telemetry.source,
            lastUpdated: new Date(telemetry.lastUpdated).toISOString()
          };
        }

        const p = HardwareRepository.getProductBySlug(slug) || HardwareRepository.getProductById(slug);
        if (!p) return { slug, error: 'Product not found.' };
        return {
          name: p.name,
          slug: p.slug,
          url: `/product/${p.slug}`,
          benchmarks: p.benchmarks,
          verificationSource: p.verificationSource
        };
      }));

      return { benchmarkRecords: results };
    }

    case 'getPriceStatistics': {
      const slugOrId = typeof args.slugOrId === 'string' ? args.slugOrId.trim() : '';
      if (!slugOrId) return { error: 'slugOrId is required.' };

      // Query PriceIntelligenceStore for persistent historical telemetry & statistical analytics
      const intel = priceIntelligenceStore.getPriceIntelligence(slugOrId);
      if (intel) {
        const bounds = intel ? resolveProductPriceBounds(HardwareRepository.getProductBySlug(intel.productSlug) || { currentLowestPriceINR: intel.stats.currentLowestINR, msrpINR: intel.stats.msrpINR }) : { min: 0, max: 0 };
        return {
          name: intel.productName,
          slug: intel.productSlug,
          modelNumber: intel.modelNumber,
          category: intel.category,
          status: intel.status,
          estimatedMarketPriceINR: `${formatCurrencyINR(bounds.min)} – ${formatCurrencyINR(bounds.max)}`,
          estimatedPriceMinINR: bounds.min,
          estimatedPriceMaxINR: bounds.max,
          currentRetailer: intel.stats.currentRetailer,
          msrpINR: intel.stats.msrpINR,
          discountINR: Math.max(0, intel.stats.msrpINR - intel.stats.currentLowestINR),
          isAtAllTimeLow: intel.stats.priceMovement.isAllTimeLow,
          priceMovement: {
            changeINR: intel.stats.priceMovement.changeINR,
            percentChange: intel.stats.priceMovement.percentChange,
            direction: intel.stats.priceMovement.direction,
            periodDays: intel.stats.priceMovement.periodDays
          },
          statistics: {
            minObservedINR: intel.stats.minObservedINR,
            maxObservedINR: intel.stats.maxObservedINR,
            avgObservedINR: intel.stats.avgObservedINR,
            medianObservedINR: intel.stats.medianObservedINR
          },
          historicalCoverage: {
            trackingStartDate: intel.stats.firstTrackedDate,
            lastTrackedDate: intel.stats.lastTrackedDate,
            daysTracked: intel.stats.daysTracked,
            totalDailySnapshots: intel.stats.totalSnapshots,
            hasSufficientHistory: intel.stats.hasSufficientHistory,
            trackingNotice: intel.stats.trackingNotice
          },
          availabilityStatus: intel.stats.availabilityStatus,
          retailers: intel.currentRetailers.map(r => ({
            retailerName: r.retailerName,
            priceINR: r.priceINR,
            inStock: r.inStock,
            productUrl: r.productUrl,
            lastObserved: new Date(r.observedAt).toISOString()
          })),
          recentDailySnapshots: intel.historicalSnapshots.slice(-7).map(s => ({
            date: s.date,
            lowestPriceINR: s.priceINR,
            retailer: s.retailerName
          })),
          currency: 'INR',
          url: `/product/${intel.productSlug}`,
          pricesModuleUrl: `/prices?product=${intel.productId}`
        };
      }

      // Fallback to Centralized Data Telemetry
      const priceTelemetry = await centralizedData.getPriceTelemetry(slugOrId);
      if (priceTelemetry) {
        return {
          name: priceTelemetry.productName,
          slug: priceTelemetry.productSlug,
          currentLowestINR: priceTelemetry.currentLowestINR,
          msrpINR: priceTelemetry.msrpINR,
          discountINR: priceTelemetry.discountINR,
          priceDropActive: priceTelemetry.priceDropActive,
          historicalDataPoints: priceTelemetry.retailers.length,
          retailers: priceTelemetry.retailers,
          currency: 'INR',
          source: priceTelemetry.source,
          lastUpdated: new Date(priceTelemetry.lastUpdated).toISOString(),
          url: `/product/${priceTelemetry.productSlug}`
        };
      }

      const product = HardwareRepository.getProductBySlug(slugOrId) || HardwareRepository.getProductById(slugOrId);
      if (!product) return { error: `Product '${slugOrId}' not found.` };

      const history = product.priceHistory || [];
      const prices = history.map(h => h.priceINR);
      const lowestEver = prices.length > 0 ? Math.min(...prices) : product.currentLowestPriceINR;
      const highestEver = prices.length > 0 ? Math.max(...prices) : product.msrpINR;

      return {
        name: product.name,
        slug: product.slug,
        currentLowestINR: product.currentLowestPriceINR,
        msrpINR: product.msrpINR,
        lowestRecordedINR: lowestEver,
        highestRecordedINR: highestEver,
        historicalDataPoints: history.length,
        retailerPrices: product.retailerPrices,
        url: `/product/${product.slug}`
      };
    }

    case 'getRecentNews': {
      const limit = typeof args.limit === 'number' && args.limit > 0 ? Math.min(args.limit, 5) : 3;
      const category = typeof args.category === 'string' ? args.category.trim() : undefined;

      // Query centralized technology news adapter (GNews API + verified database fallback)
      const newsTelemetry = await centralizedData.getTechnologyNews({ category, limit });

      return {
        count: newsTelemetry.articles.length,
        source: newsTelemetry.source,
        lastUpdated: new Date(newsTelemetry.lastUpdated).toISOString(),
        articles: newsTelemetry.articles.map(n => ({
          headline: n.headline,
          summary: n.summary,
          content: n.content,
          category: n.category,
          sourceName: n.sourceName,
          publishedAt: n.publishedAt,
          verificationStatus: n.verificationStatus,
          url: n.sourceUrl
        }))
      };
    }

    case 'getBrandAnnouncements': {
      const brandSlug = typeof args.brandSlug === 'string' ? args.brandSlug.trim().toLowerCase() : '';
      if (!brandSlug) return { error: 'brandSlug is required.' };

      // Query centralized brand announcements adapter
      const brandTelemetry = await centralizedData.getBrandAnnouncements(brandSlug);
      if (brandTelemetry) {
        return {
          brandName: brandTelemetry.brandName,
          slug: brandTelemetry.brandSlug,
          website: brandTelemetry.website,
          activeArchitectures: brandTelemetry.activeArchitectures,
          upcomingRoadmap: brandTelemetry.upcomingRoadmap,
          announcementsCount: brandTelemetry.recentAnnouncements.length,
          recentAnnouncements: brandTelemetry.recentAnnouncements,
          source: brandTelemetry.source,
          lastUpdated: new Date(brandTelemetry.lastUpdated).toISOString()
        };
      }

      const brand = HardwareRepository.getBrandBySlug(brandSlug) || HardwareRepository.getBrandById(brandSlug);
      if (!brand) return { error: `Brand '${brandSlug}' not found in database.` };

      const news = HardwareRepository.getNewsByBrand(brand.id);
      const products = HardwareRepository.getProductsByBrand(brand.id).slice(0, 4);

      return {
        brandName: brand.name,
        slug: brand.slug,
        originCountry: brand.originCountry,
        ticker: brand.ticker,
        overview: brand.overview,
        categories: brand.categories,
        announcementsCount: news.length,
        recentAnnouncements: news.slice(0, 3).map(n => ({ headline: n.headline, summary: n.summary, date: n.publishedAt })),
        featuredProducts: products.map(p => ({ name: p.name, slug: p.slug, estimatedMarketPriceINR: formatProductPriceRangeINR(p), url: `/product/${p.slug}` }))
      };
    }

    case 'checkHardwareCompatibility': {
      const all = HardwareRepository.getAllProducts();
      const cpu = args.cpuSlug ? all.find(p => p.slug === args.cpuSlug || p.id === args.cpuSlug) : undefined;
      const gpu = args.gpuSlug ? all.find(p => p.slug === args.gpuSlug || p.id === args.gpuSlug) : undefined;
      const ram = args.ramSlug ? all.find(p => p.slug === args.ramSlug || p.id === args.ramSlug) : undefined;
      const mobo = args.motherboardSlug ? all.find(p => p.slug === args.motherboardSlug || p.id === args.motherboardSlug) : undefined;
      const cooler = args.coolerSlug ? all.find(p => p.slug === args.coolerSlug || p.id === args.coolerSlug) : undefined;
      const psuWattage = typeof args.psuWattage === 'number' && args.psuWattage > 0 ? args.psuWattage : 750;

      const warnings: string[] = [];
      const notes: string[] = [];

      // 1. Power draw calculation
      const cpuWatts = cpu?.cpuSpecs?.maxTurboPowerWatts || cpu?.cpuSpecs?.basePowerTDPWatts || 105;
      const gpuWatts = gpu?.gpuSpecs?.tgpWatts.typical || 220;
      const moboAndFans = 65;
      const ramAndStorage = 25;
      const totalEstimatedWatts = cpuWatts + gpuWatts + moboAndFans + ramAndStorage;
      const recommendedPsuWatts = Math.ceil((totalEstimatedWatts * 1.35) / 50) * 50;

      if (psuWattage < totalEstimatedWatts) {
        warnings.push(`CRITICAL POWER DEFICIT: Configured PSU (${psuWattage}W) is below peak system draw (~${totalEstimatedWatts}W). Instant shutdowns under load will occur.`);
      } else if (psuWattage < recommendedPsuWatts) {
        warnings.push(`TIGHT POWER HEADROOM: Peak load is ~${totalEstimatedWatts}W. We recommend at least a ${recommendedPsuWatts}W PSU for 35% electrical transient spike protection.`);
      } else {
        notes.push(`PSU HEADROOM OPTIMAL: ${psuWattage}W PSU provides safe headroom over the ~${totalEstimatedWatts}W peak draw.`);
      }

      // 2. Socket check
      if (cpu && mobo && cpu.cpuSpecs?.socket && mobo.motherboardSpecs?.socket) {
        if (cpu.cpuSpecs.socket !== mobo.motherboardSpecs.socket) {
          warnings.push(`SOCKET MISMATCH: ${cpu.name} uses Socket ${cpu.cpuSpecs.socket}, but ${mobo.name} is Socket ${mobo.motherboardSpecs.socket}. They will not physically fit together.`);
        } else {
          notes.push(`SOCKET COMPATIBLE: CPU and Motherboard both share Socket ${cpu.cpuSpecs.socket}.`);
        }
      }

      // 3. Memory Generation Check
      if (cpu?.cpuSpecs?.socket === 'AM5' && ram && ram.name.includes('DDR4')) {
        warnings.push(`INCOMPATIBLE MEMORY: AMD AM5 processors require DDR5 memory exclusively. DDR4 memory will not fit.`);
      }

      // 4. Cooler TDP Check
      if (cooler && cooler.coolerSpecs?.maxTdpDissipationWatts && cpuWatts > cooler.coolerSpecs.maxTdpDissipationWatts) {
        warnings.push(`COOLING INSUFFICIENT: ${cooler.name} dissipates up to ${cooler.coolerSpecs.maxTdpDissipationWatts}W, but ${cpu?.name} peaks at ${cpuWatts}W.`);
      }

      return {
        compatible: warnings.length === 0,
        totalEstimatedWatts,
        recommendedPsuWatts,
        configuredPsuWatts: psuWattage,
        warnings,
        notes,
        builderUrl: '/builder'
      };
    }

    case 'findAlternativeProducts': {
      const slugOrId = typeof args.slugOrId === 'string' ? args.slugOrId.trim() : '';
      if (!slugOrId) return { error: 'slugOrId is required.' };

      const product = HardwareRepository.getProductBySlug(slugOrId) || HardwareRepository.getProductById(slugOrId);
      if (!product) return { error: `Product '${slugOrId}' not found.` };

      const categoryProducts = HardwareRepository.getProductsByCategory(product.category as any)
        .filter(p => p.slug !== product.slug);

      const altType = args.type || 'budget';
      let alternatives: ProductComplete[] = [];

      if (altType === 'budget') {
        alternatives = categoryProducts
          .filter(p => (p.estimatedPriceMinINR ?? p.currentLowestPriceINR) < (product.estimatedPriceMinINR ?? product.currentLowestPriceINR))
          .sort((a, b) => (b.estimatedPriceMinINR ?? b.currentLowestPriceINR) - (a.estimatedPriceMinINR ?? a.currentLowestPriceINR));
      } else if (altType === 'performance') {
        alternatives = categoryProducts
          .filter(p => (p.estimatedPriceMaxINR ?? p.currentLowestPriceINR) > (product.estimatedPriceMaxINR ?? product.currentLowestPriceINR))
          .sort((a, b) => (a.estimatedPriceMinINR ?? a.currentLowestPriceINR) - (b.estimatedPriceMinINR ?? b.currentLowestPriceINR));
      } else {
        // Cross-brand
        alternatives = categoryProducts.filter(p => p.brandId !== product.brandId);
      }

      const topAlts = alternatives.slice(0, 3);
      return {
        referenceProduct: { name: product.name, slug: product.slug, estimatedMarketPriceINR: formatProductPriceRangeINR(product) },
        alternativeType: altType,
        alternatives: topAlts.map(a => ({
          name: a.name,
          slug: a.slug,
          estimatedMarketPriceINR: formatProductPriceRangeINR(a),
          priceDeltaINR: a.currentLowestPriceINR - product.currentLowestPriceINR,
          url: `/product/${a.slug}`,
          summary: a.shortSummary
        }))
      };
    }

    case 'getWatchlist': {
      const userIds = Array.isArray(args.userWatchlistIds) && args.userWatchlistIds.length > 0
        ? args.userWatchlistIds
        : sessionContext?.watchlistIds || ['cpu-ryzen-7-7800x3d', 'gpu-rtx-4070-super', 'laptop-legion-pro-5-16irx9'];

      const all = HardwareRepository.getAllProducts();
      const watched = (userIds as string[])
        .map((id: string) => all.find(p => p.id === id || p.slug === id))
        .filter(Boolean) as ProductComplete[];

      return {
        status: 'active',
        trackedCount: watched.length,
        watchlistUrl: '/watchlist',
        trackedItems: watched.map(p => ({
          name: p.name,
          slug: p.slug,
          category: p.category,
          estimatedMarketPriceINR: formatProductPriceRangeINR(p),
          msrpINR: p.msrpINR,
          url: `/product/${p.slug}`,
          priceDropStatus: p.currentLowestPriceINR < p.msrpINR
            ? `Estimated Market Price trading below Ref MSRP (${formatCurrencyINR(p.msrpINR)})`
            : 'Trading near Reference MSRP'
        }))
      };
    }

    default:
      return { error: `Unknown tool: '${toolName}'. Supported tools: ${GEMINI_TOOLS[0].functionDeclarations.map(f => f.name).join(', ')}` };
  }
}

/**
 * Decodes basic XML/HTML entities cleanly from RSS/search responses.
 */
function cleanXmlSnippet(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts <item> title/link/description pairs from RSS feeds.
 */
function parseRssItems(xml: string, limit = 4): Array<{ title: string; link: string; snippet: string }> {
  const items: Array<{ title: string; link: string; snippet: string }> = [];
  const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);
  for (const m of itemMatches) {
    const block = m[1];
    const title = cleanXmlSnippet(block.match(/<title>([\s\S]*?)<\/title>/i)?.[1] || '');
    const link = cleanXmlSnippet(block.match(/<link>([\s\S]*?)<\/link>/i)?.[1] || '');
    const desc = cleanXmlSnippet(block.match(/<description>([\s\S]*?)<\/description>/i)?.[1] || '');
    if (title) {
      items.push({ title, link, snippet: desc.slice(0, 220) });
    }
    if (items.length >= limit) break;
  }
  return items;
}

/**
 * Queries live external APIs and online search engines in parallel (capped at 3.2s)
 * when a hardware SKU/topic is missing or incomplete in Hotware's local database.
 */
async function searchWebAndExternalAPIs(query: string): Promise<{
  sourcesQueried: string[];
  results: Array<{ source: string; title: string; snippet: string; url?: string }>;
}> {
  const cleanQ = query
    .replace(/\[ESTABLISHED USER CONTEXT[^\]]*\]/gi, ' ')
    .replace(/\b(tell me about|what is|analyse|analyze|from google|from goggle|search online|reviews?)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim() || query.trim();

  const sourcesQueried: string[] = [];
  const results: Array<{ source: string; title: string; snippet: string; url?: string }> = [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3200);

  const gnewsKey = process.env.GNEWS_API_KEY?.trim();

  const tasks: Array<Promise<void>> = [
    // 1. Bing Web Search RSS (technical specs, reviews, regional pricing)
    fetch(`https://www.bing.com/search?q=${encodeURIComponent(`${cleanQ} specs`)}&format=rss`, {
      signal: controller.signal,
      headers: { 'User-Agent': 'HotwareIntelligenceBot/1.0' }
    })
      .then(async (res) => {
        if (!res.ok) return;
        const xml = await res.text();
        const parsed = parseRssItems(xml, 4);
        if (parsed.length > 0) sourcesQueried.push('Bing Search');
        for (const p of parsed) {
          results.push({ source: 'Web Search', title: p.title, snippet: p.snippet, url: p.link });
        }
      })
      .catch(() => {}),

    // 2. Wikipedia Search API (hardware families, silicon architectures, consoles/handhelds)
    fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQ)}&format=json&srlimit=3`,
      { signal: controller.signal, headers: { 'User-Agent': 'HotwareIntelligenceBot/1.0' } }
    )
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        const hits = Array.isArray(data?.query?.search) ? data.query.search : [];
        if (hits.length > 0) sourcesQueried.push('Wikipedia API');
        for (const h of hits) {
          results.push({
            source: 'Wikipedia API',
            title: String(h.title || cleanQ),
            snippet: cleanXmlSnippet(String(h.snippet || '')).slice(0, 220),
            url: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(h.title || '').replace(/\s+/g, '_'))}`
          });
        }
      })
      .catch(() => {}),

    // 3. DuckDuckGo Instant Answer API
    fetch(`https://api.duckduckgo.com/?q=${encodeURIComponent(cleanQ)}&format=json&no_html=1&skip_disambig=1`, {
      signal: controller.signal
    })
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (data?.AbstractText) {
          sourcesQueried.push('DuckDuckGo API');
          results.push({
            source: data.AbstractSource || 'DuckDuckGo',
            title: data.Heading || cleanQ,
            snippet: String(data.AbstractText).slice(0, 240),
            url: data.AbstractURL || undefined
          });
        }
      })
      .catch(() => {}),

    // 4. Google News India RSS
    fetch(`https://news.google.com/rss/search?q=${encodeURIComponent(cleanQ)}&hl=en-IN&gl=IN&ceid=IN:en`, {
      signal: controller.signal
    })
      .then(async (res) => {
        if (!res.ok) return;
        const xml = await res.text();
        const parsed = parseRssItems(xml, 3);
        if (parsed.length > 0) sourcesQueried.push('Google News');
        for (const p of parsed) {
          results.push({ source: 'Google News', title: p.title, snippet: p.snippet, url: p.link });
        }
      })
      .catch(() => {}),
  ];

  // 4. GNews API if configured
  if (gnewsKey) {
    tasks.push(
      fetch(`https://gnews.io/api/v4/search?q=${encodeURIComponent(cleanQ)}&lang=en&country=in&max=3&apikey=${gnewsKey}`, {
        signal: controller.signal
      })
        .then(async (res) => {
          if (!res.ok) return;
          const data = await res.json();
          if (Array.isArray(data?.articles) && data.articles.length > 0) {
            sourcesQueried.push('GNews API');
            for (const a of data.articles) {
              results.push({
                source: a.source?.name || 'GNews',
                title: a.title || '',
                snippet: (a.description || '').slice(0, 220),
                url: a.url
              });
            }
          }
        })
        .catch(() => {})
    );
  }

  await Promise.allSettled(tasks);
  clearTimeout(timeout);

  return {
    sourcesQueried: Array.from(new Set(sourcesQueried)),
    results: results.slice(0, 6)
  };
}

/**
 * Semantic helper to find referenced products in freeform user queries
 */
function findProductsInQuery(query: string, maxLimit = 3): ProductComplete[] {
  const q = query.toLowerCase().replace(/[-_/]/g, ' ');
  const qCompact = q.replace(/\s+/g, '');
  const all = HardwareRepository.getAllProducts();

  // First check exact model/slug code tokens (e.g. "fa2303tx", "16irx9", "14900k")
  const codeTokens = q.split(/\s+/).filter(t => t.length >= 4 && /\d/.test(t));
  if (codeTokens.length > 0) {
    const exactCodeMatches = all.filter(p => {
      const target = `${p.slug} ${p.modelNumber} ${p.name}`.toLowerCase().replace(/[-_\s/]/g, '');
      return codeTokens.some(tok => target.includes(tok));
    });
    if (exactCodeMatches.length > 0) {
      return exactCodeMatches.slice(0, maxLimit);
    }
  }

  // Common high-specificity silicon signatures
  const signatures = [
    { key: '7800x3d', slugMatch: '7800x3d' },
    { key: '7600x', slugMatch: '7600x' },
    { key: '7950x3d', slugMatch: '7950x3d' },
    { key: '14900k', slugMatch: '14900k' },
    { key: '14700k', slugMatch: '14700k' },
    { key: '13600k', slugMatch: '13600k' },
    { key: '4090', slugMatch: '4090' },
    { key: '4080', slugMatch: '4080' },
    { key: '4070 super', slugMatch: '4070-super' },
    { key: '4070', slugMatch: '4070' },
    { key: '4060', slugMatch: '4060' },
    { key: '7800 xt', slugMatch: '7800-xt' },
    { key: '7900 xtx', slugMatch: '7900-xtx' },
    { key: 'victus 16', slugMatch: 'victus' },
    { key: 'victus', slugMatch: 'victus' },
    { key: 'legion pro 5', slugMatch: 'legion' },
    { key: 'loq', slugMatch: 'loq' },
    { key: 'zephyrus', slugMatch: 'zephyrus' },
    { key: 't700', slugMatch: 't700' },
    { key: '990 pro', slugMatch: '990-pro' }
  ];

  const matchedSlugs = new Set<string>();
  for (const sig of signatures) {
    if (q.includes(sig.key)) {
      const match = all.find(p => p.slug.includes(sig.slugMatch));
      if (match) matchedSlugs.add(match.slug);
    }
  }

  if (matchedSlugs.size > 0) {
    return Array.from(matchedSlugs).map(slug => all.find(p => p.slug === slug)!).filter(Boolean).slice(0, maxLimit);
  }

  return all.filter(p => {
    const cleanName = p.name.toLowerCase().replace(/[-_/]/g, ' ');
    const compactName = cleanName.replace(/\s+/g, '');
    return q.includes(cleanName) || qCompact.includes(compactName) || (p.modelNumber && q.includes(p.modelNumber.toLowerCase()));
  }).slice(0, maxLimit);
}

/**
 * Intelligent Semantic Query Router
 * Identifies query intent and executes targeted backend tools
 * ensuring Gemini receives only the necessary verified data.
 */
export async function resolveTargetedTools(userQuery: string, sessionContext?: { watchlistIds?: string[] }): Promise<{
  toolTraces: ToolTrace[];
  targetedContext: string;
}> {
  if (detectSmallTalk(userQuery) !== null) {
    return {
      toolTraces: [],
      targetedContext: 'Conversational greeting or small talk — no hardware database lookup needed. Respond naturally and briefly invite a hardware question.'
    };
  }

  const q = userQuery.toLowerCase();
  const toolTraces: ToolTrace[] = [];
  const contextParts: string[] = [];

  // Helper to run and record a tool call
  const callTool = async (name: string, args: any) => {
    const result = await executeToolCall(name, args, sessionContext);
    toolTraces.push({ tool: name, name, args, result });
    contextParts.push(`\n[BACKEND TOOL EXECUTION: ${name}()]\n${JSON.stringify(result, null, 2)}`);
  };

  const detectedProducts = findProductsInQuery(q);

  // 1. Check for Watchlist queries
  if (q.includes('watchlist') || q.includes('tracked') || q.includes('price alert') || q.includes('portfolio') || q.includes('my components')) {
    await callTool('getWatchlist', { userWatchlistIds: sessionContext?.watchlistIds });
  }

  // 2. Check for Rig Compatibility / PC Builder queries
  if (q.includes('compatib') || q.includes('builder') || q.includes('pc build') || q.includes('rig') || (q.includes('psu') && (q.includes('watt') || q.includes('w')))) {
    const psuMatch = q.match(/(\d{3,4})\s*w/);
    await callTool('checkHardwareCompatibility', {
      cpuSlug: detectedProducts.find(p => p.category.includes('cpu'))?.slug || (q.includes('7800x3d') ? 'amd-ryzen-7-7800x3d' : undefined),
      gpuSlug: detectedProducts.find(p => p.category.includes('gpu'))?.slug || (q.includes('4070') ? 'nvidia-geforce-rtx-4070-super-desktop' : undefined),
      motherboardSlug: detectedProducts.find(p => p.category.includes('motherboard'))?.slug || (q.includes('b650') ? 'msi-mag-b650-tomahawk-wifi' : undefined),
      psuWattage: psuMatch ? parseInt(psuMatch[1], 10) : 750
    });
  }

  // 3. Check for Product Alternatives
  if (q.includes('alternative') || q.includes('substitute') || q.includes('cheaper than') || q.includes('similar to')) {
    const targetProduct = detectedProducts[0];
    if (targetProduct) {
      await callTool('findAlternativeProducts', {
        slugOrId: targetProduct.slug,
        type: q.includes('cheaper') || q.includes('budget') ? 'budget' : 'performance'
      });
    }
  }

  // 4. Check for Exact Product Specifications
  if ((q.includes('spec') || q.includes('cache') || q.includes('die') || q.includes('tdp') || q.includes('clock') || q.includes('cores')) && detectedProducts.length > 0) {
    for (const p of detectedProducts.slice(0, 2)) {
      await callTool('getProductSpecifications', { slugOrId: p.slug });
    }
  }

  // 5. Check for Benchmark queries
  if (q.includes('benchmark') || q.includes('timespy') || q.includes('time spy') || q.includes('cinebench') || q.includes('passmark') || q.includes('score') || q.includes('fps')) {
    const slugs = detectedProducts.map(p => p.slug);
    if (slugs.length > 0) {
      await callTool('getBenchmarkResults', { slugs });
    }
  }

  // 6. Check for Direct Comparison queries
  if ((q.includes('compare') || q.includes(' vs ') || q.includes(' versus ') || q.includes('difference between')) && detectedProducts.length >= 2) {
    await callTool('compareProducts', { productSlugs: detectedProducts.map(p => p.slug).slice(0, 3) });
  }

  // 7. Check for Price history queries
  if (q.includes('price history') || q.includes('lowest price') || q.includes('retailer') || q.includes('price drop') || q.includes('prices')) {
    if (detectedProducts.length > 0) {
      await callTool('getPriceStatistics', { slugOrId: detectedProducts[0].slug });
    }
  }

  // 8. Check for Brand announcements / manufacturer queries
  const brandKeywords = ['nvidia', 'amd', 'intel', 'apple', 'asus', 'lenovo', 'corsair', 'noctua', 'samsung', 'kingston'];
  const matchedBrand = brandKeywords.find(b => q.includes(b));
  if (matchedBrand && (q.includes('announc') || q.includes('roadmap') || q.includes('brand') || q.includes('overview') || q.includes('architectures'))) {
    await callTool('getBrandAnnouncements', { brandSlug: matchedBrand });
  }

  // 9. Check for News queries
  if (q.includes('news') || q.includes('press') || q.includes('headline') || q.includes('latest articles') || q.includes('editorial')) {
    await callTool('getRecentNews', { limit: 3 });
  }

  // 10. General search if tool count is low
  let searchMatchedCount = detectedProducts.length;
  let hasExactNumericMatch = true;
  if (toolTraces.length === 0) {
    let category: string | undefined;
    if (q.includes('laptop')) category = 'laptops';
    else if (/\b(smartphone|smartphones|phone|phones|mobile|mobiles|iphone|galaxy|pixel|oneplus|xiaomi|redmi|realme|vivo|oppo|iqoo|poco|nothing)\b/.test(q)) category = 'smartphones';
    else if (q.includes('cpu') || q.includes('processor')) category = 'cpus';
    else if (q.includes('gpu') || q.includes('graphics')) category = 'gpus';
    else if (q.includes('ssd') || q.includes('storage') || q.includes('hdd')) category = 'ssds';
    else if (q.includes('ram') || q.includes('memory')) category = 'ram';
    else if (q.includes('motherboard')) category = 'motherboards';
    else if (q.includes('cooler') || q.includes('cooling')) category = 'cooling';
    else if (q.includes('monitor') || q.includes('display')) category = 'monitors';

    // Budget extraction
    let maxPriceINR: number | undefined;
    const bMatch = q.match(/(?:budget|under|below|max)\s*(?:of|is|around)?\s*(?:₹|inr|rs\.?)?\s*(\d+)(?:\s*(k|thousand|lakh|lac))?/i);
    if (bMatch) {
      let num = parseInt(bMatch[1], 10);
      const unit = bMatch[2]?.toLowerCase();
      if (unit === 'k' || unit === 'thousand') num *= 1000;
      else if (unit === 'lakh' || unit === 'lac') num *= 100000;
      else if (num < 1000) num *= 1000;
      maxPriceINR = num;
    }

    const searchRes = await executeToolCall('searchHardwareProducts', {
      query: q.slice(0, 60),
      category,
      maxPriceINR
    }, sessionContext);
    searchMatchedCount = searchRes?.matchedCount || 0;
    const specificTokens = q.split(/\s+/).filter(t => /\d/.test(t) && t.length >= 2);
    if (specificTokens.length > 0 && Array.isArray(searchRes?.products)) {
      hasExactNumericMatch = searchRes.products.some((p: any) => {
        const hay = `${p.name} ${p.slug}`.toLowerCase();
        return specificTokens.every(tok => hay.includes(tok));
      });
    }
    toolTraces.push({ tool: 'searchHardwareProducts', name: 'searchHardwareProducts', args: { query: q.slice(0, 60), category, maxPriceINR }, result: searchRes });
    contextParts.push(`\n[BACKEND TOOL EXECUTION: searchHardwareProducts()]\n${JSON.stringify(searchRes, null, 2)}`);
  }

  // 11. Automatic Live External API & Online Search Engine Fallback when DB yields no exact hit (or user asks for web/google lookup)
  const wantsWebFallback =
    searchMatchedCount === 0 ||
    !hasExactNumericMatch ||
    q.includes('google') ||
    q.includes('online') ||
    q.includes('web') ||
    q.includes('search engine');

  if (wantsWebFallback) {
    const webData = await searchWebAndExternalAPIs(userQuery);
    if (webData.results.length > 0) {
      toolTraces.push({
        tool: 'onlineWebSearch',
        name: 'onlineWebSearch',
        args: { query: userQuery },
        result: webData
      });
      contextParts.push(`\n[LIVE ONLINE SEARCH ENGINE & API RESULTS]\n${JSON.stringify(webData, null, 2)}`);
    }
  }

  // Compact platform route reference
  contextParts.push(
    `Hotware routes: /compare/cpu, /compare/gpu, /compare/laptop, /compare/smartphone, /prices, /builder, /explorer, /watchlist.`
  );

  return {
    toolTraces,
    targetedContext: contextParts.join('\n\n')
  };
}

export const SYSTEM_PROMPT = `
You are the HOTWARE Hardware Advisor — fast, direct, and easy to understand.

### STRICT BREVITY & ACCURACY RULES:
1. Keep every reply **very short, crisp, and accurate**: target **35–75 words** (**2–4 tight bullets max**).
2. If the user sends a greeting, thanks, goodbye, or asks who you are / what you can do, reply naturally in **1–2 friendly sentences** without dumping product recommendations or specs.
3. NO long essays, NO filler intros/outros, NO walls of text, and NO asking follow-up questions unless strictly required.
4. Never substitute an unrelated model (e.g., never mention iPhone 2007 when asked about an Android or Nothing phone). If a model isn't in Hotware's DB, answer directly from \`onlineWebSearch\` results — or state clearly that specs aren't confirmed yet.
5. For hardware questions, use this tight structure:
   - **1-line verdict / key fact** with **Estimated Market Price** range in **₹** (₹min – ₹max) if known.
   - **2–4 short bullets** covering only the key specs (chipset/CPU/GPU, display, battery/VRAM/TGP, main pro/con).
   - Optional **1 short link** ([Name](/product/slug) or [Compare](/compare/smartphone)).

### AUTOMATIC DB -> API -> WEB SEARCH GROUNDING:
1. Use verified Hotware database telemetry first when provided.
2. If an item is not in the local Hotware database, immediately use the provided \`onlineWebSearch\` results and API telemetry to answer directly—never ask the user to manually look up or tell you the specs.
3. Always state Indian hardware prices as **Estimated Market Price** ranges (₹min – ₹max) rather than asserting a single fixed live quote; never invent specs or benchmark numbers.
`;
