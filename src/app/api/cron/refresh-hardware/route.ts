import { NextRequest, NextResponse } from 'next/server';
import { hardwareScheduler } from '@/lib/refresh/hardwareScheduler';
import { hardwareChangeStore } from '@/lib/refresh/hardwareChangeStore';
import { RefreshTier } from '@/lib/refresh/types';

export const runtime = 'nodejs';

/**
 * Hotware Automated Hardware Refresh Webhook & Cron Handler
 * Trigger multi-tier refresh pipelines via GET or POST.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tier = (searchParams.get('tier') || 'ALL').toUpperCase() as RefreshTier;
    const force = searchParams.get('force') === 'true';

    console.log(`[API /api/cron/refresh-hardware] GET request received (tier=${tier}, force=${force})`);

    const result = await hardwareScheduler.runNow(tier, force);
    const syncState = hardwareChangeStore.getSyncState();

    return NextResponse.json({
      success: true,
      message: `Hardware refresh executed successfully for tier: ${tier}`,
      tier,
      result,
      summary: syncState.summary,
      tiers: syncState.tiers
    }, { status: 200 });
  } catch (err: any) {
    console.error('[API /api/cron/refresh-hardware] Failed to execute refresh:', err);
    return NextResponse.json({
      success: false,
      error: 'Hardware data refresh execution failed',
      details: err.message
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Body may be empty
    }

    const tier = (body.tier || 'ALL').toUpperCase() as RefreshTier;
    const force = Boolean(body.force);

    console.log(`[API /api/cron/refresh-hardware] POST request received (tier=${tier}, force=${force})`);

    const result = await hardwareScheduler.runNow(tier, force);
    const syncState = hardwareChangeStore.getSyncState();

    return NextResponse.json({
      success: true,
      message: `Hardware refresh executed successfully for tier: ${tier}`,
      tier,
      result,
      summary: syncState.summary,
      tiers: syncState.tiers
    }, { status: 200 });
  } catch (err: any) {
    console.error('[API /api/cron/refresh-hardware] POST execution error:', err);
    return NextResponse.json({
      success: false,
      error: 'Hardware data refresh execution failed',
      details: err.message
    }, { status: 500 });
  }
}
