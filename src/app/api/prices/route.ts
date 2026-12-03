import { NextRequest, NextResponse } from 'next/server';
import { priceIntelligenceStore } from '@/lib/prices/priceIntelligenceStore';
import { priceRefreshService } from '@/lib/prices/priceRefreshService';

export const runtime = 'nodejs';

/**
 * Hotware Automated Price Intelligence API Endpoint
 * Exposes real-time spot pricing, daily snapshots, mathematical statistics (min, max, avg, median),
 * tracking start dates, data coverage, and retailer availability.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const productQuery = searchParams.get('product') || searchParams.get('slug') || searchParams.get('id');
    const drops = searchParams.get('drops') === 'true';
    const overview = searchParams.get('overview') === 'true';
    const limit = Math.max(1, Math.min(50, Number(searchParams.get('limit')) || 10));

    // 1. Market Overview request
    if (overview) {
      const summary = priceIntelligenceStore.getMarketOverview();
      return NextResponse.json({
        success: true,
        overview: summary
      }, { status: 200 });
    }

    // 2. Market Price Drops request
    if (drops) {
      const dropItems = priceIntelligenceStore.getPriceDrops(limit);
      return NextResponse.json({
        success: true,
        total: dropItems.length,
        priceDrops: dropItems
      }, { status: 200 });
    }

    // 3. Single Product Price Intelligence request
    if (productQuery) {
      const intel = priceIntelligenceStore.getPriceIntelligence(productQuery);
      if (!intel) {
        return NextResponse.json({
          success: false,
          error: `Product '${productQuery}' not found in price intelligence index.`
        }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        product: intel
      }, { status: 200 });
    }

    // 4. Default: return index listing with summary
    const all = priceIntelligenceStore.getAllPriceIntelligence();
    const summary = priceIntelligenceStore.getMarketOverview();

    return NextResponse.json({
      success: true,
      summary,
      totalCount: all.length,
      products: all.slice(0, limit)
    }, { status: 200 });

  } catch (err: any) {
    console.error('[API /api/prices] Error:', err);
    return NextResponse.json({
      success: false,
      error: 'Failed to retrieve price intelligence telemetry',
      details: err.message
    }, { status: 500 });
  }
}

/**
 * Trigger on-demand price refresh cycle
 */
export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Body may be empty
    }

    const force = Boolean(body.force);
    const result = await priceRefreshService.executePriceRefresh({ forceAll: force });
    const overview = priceIntelligenceStore.getMarketOverview();

    return NextResponse.json({
      success: true,
      message: `Price intelligence refresh complete: evaluated ${result.productsEvaluated} SKUs, recorded ${result.observationsRecorded} retailer observations, detected ${result.priceChangesDetected} price changes.`,
      result,
      marketOverview: overview
    }, { status: 200 });

  } catch (err: any) {
    console.error('[API /api/prices POST] Error:', err);
    return NextResponse.json({
      success: false,
      error: 'Failed to execute price refresh',
      details: err.message
    }, { status: 500 });
  }
}
