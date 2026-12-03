import { NextRequest, NextResponse } from 'next/server';
import { centralizedData } from '@/lib/integrations/CentralizedDataService';
import { newsStore } from '@/lib/news/newsStore';
import { TimeframeOption } from '@/lib/news/types';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category') || 'all';
    const brand = searchParams.get('brand') || 'all';
    const timeframe = (searchParams.get('timeframe') || 'latest') as TimeframeOption;
    const query = searchParams.get('query') || '';
    const limit = Math.min(50, Math.max(1, Number(searchParams.get('limit') || 25)));
    const refresh = searchParams.get('refresh') === 'true';

    if (refresh) {
      try {
        await centralizedData.refreshNews();
      } catch (refreshErr) {
        console.warn('[API /api/news] On-demand live sync failed, serving persisted store:', refreshErr);
      }
    }

    const result = await centralizedData.getTechnologyNews({
      category: category !== 'all' ? category : undefined,
      brand: brand !== 'all' ? brand : undefined,
      timeframe,
      query: query || undefined,
      limit
    });

    const syncState = newsStore.getSyncState();
    const apiKeyConfigured = Boolean(process.env.GNEWS_API_KEY?.trim());

    return NextResponse.json({
      success: true,
      source: result.source,
      isLiveGNews: apiKeyConfigured,
      keyConfigured: apiKeyConfigured,
      totalArticles: result.totalCount,
      articles: result.articles,
      lastUpdated: result.lastUpdated,
      timeframe,
      syncState: {
        lastSyncTimestamp: syncState.lastSyncTimestamp,
        nextScheduledSync: syncState.nextScheduledSync,
        intervalHours: syncState.intervalHours,
        isSchedulerActive: syncState.isSchedulerActive
      },
      limitationNotice: 'Publication timestamps reflect authentic OEM and editorial releases. Provider plan limits & publication delays are strictly respected.'
    });

  } catch (error: any) {
    console.error('[Centralized News API Error]:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to retrieve technology news feeds.',
        details: error.message
      },
      { status: 500 }
    );
  }
}
