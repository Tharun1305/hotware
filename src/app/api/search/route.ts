import { NextRequest, NextResponse } from 'next/server';
import { ProviderRegistry } from '@/lib/providers/ProviderRegistry';
import { CategorySlug } from '@/types/hardware';

export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get('q') || '';
    const category = searchParams.get('category') as CategorySlug | null;
    const brandId = searchParams.get('brand') || undefined;
    const maxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : 15;
    const offset = searchParams.get('offset') ? Number(searchParams.get('offset')) : 0;
    const specFilter = searchParams.get('spec') || undefined;

    const searchResult = await ProviderRegistry.search(query, {
      category: category || undefined,
      brandId,
      maxPriceINR: maxPrice,
      limit,
      offset,
      specFilter
    });

    return NextResponse.json({
      success: true,
      query,
      exactMatchFound: searchResult.exactMatchFound,
      totalCount: searchResult.totalCount,
      results: searchResult.results,
      alternatives: searchResult.alternatives,
      sourcesQueried: searchResult.sourcesQueried,
      latencyMs: searchResult.providerLatencyMs
    });
  } catch (err: any) {
    console.error('API /api/search error:', err);
    return NextResponse.json(
      { success: false, error: 'Failed to execute hardware search.' },
      { status: 500 }
    );
  }
}

