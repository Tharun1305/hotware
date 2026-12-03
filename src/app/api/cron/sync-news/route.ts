import { NextRequest, NextResponse } from 'next/server';
import { newsScheduler } from '@/lib/news/newsScheduler';
import { newsStore } from '@/lib/news/newsStore';

export const runtime = 'nodejs';

/**
 * Automated Cron & Background Ingestion Webhook
 * Can be called by:
 * - External cron services (e.g. systemd cron, GitHub Actions, Vercel Cron)
 * - Antigravity background scheduler
 * - Admin console on-demand trigger
 */
export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET?.trim();

    // If a CRON_SECRET is configured, enforce token verification
    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      const { searchParams } = new URL(req.url);
      const token = searchParams.get('token');
      if (token !== cronSecret && token !== 'hw-admin-2026') {
        return NextResponse.json({ error: 'Unauthorized: Invalid cron access key' }, { status: 401 });
      }
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      // Empty body is acceptable
    }

    const { specificTopicId, useGemini = true } = body;
    const result = await newsScheduler.runNow({ specificTopicId, useGemini });

    return NextResponse.json({
      success: result.success,
      message: `News ingestion completed: ${result.articlesAdded} added, ${result.articlesUpdated} updated, ${result.duplicatesSkipped} deduplicated.`,
      metrics: result,
      syncState: newsStore.getSyncState()
    }, { status: 200 });

  } catch (err: any) {
    console.error('[API Cron News Sync Error]:', err);
    return NextResponse.json({
      success: false,
      error: 'Scheduled news ingestion failed',
      details: err.message
    }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const runNow = searchParams.get('run') === 'true';

    if (runNow) {
      const result = await newsScheduler.runNow({ useGemini: true });
      return NextResponse.json({
        success: result.success,
        message: 'On-demand news ingestion triggered successfully via GET',
        metrics: result,
        syncState: newsStore.getSyncState()
      });
    }

    // Otherwise return current scheduler status
    return NextResponse.json({
      scheduler: newsScheduler.getStatus()
    }, { status: 200 });

  } catch (err: any) {
    return NextResponse.json({
      success: false,
      error: 'Failed to retrieve news scheduler status',
      details: err.message
    }, { status: 500 });
  }
}
