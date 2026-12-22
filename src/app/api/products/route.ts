import { NextRequest, NextResponse } from 'next/server';
import {
  HardwareRepository,
  CatalogSortOption,
  toProductPickerItem,
  stripListTelemetry,
} from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';

export const runtime = 'nodejs';

const CACHE_HEADERS = {
  'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
};

/**
 * Lightweight Hardware Catalog Query API
 * Allows Explorer, Watchlist, Builder, Comparators, and Prices to fetch
 * targeted product slices on demand instead of bundling 15.5 MB JSON into client JS.
 */
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);

    // 1. Lookup exact products by ID list (?ids=id1,id2,...)
    const idsParam = searchParams.get('ids');
    if (idsParam) {
      const ids = idsParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 50);
      const products = ids
        .map((id) => HardwareRepository.getProductById(id))
        .filter((p): p is ProductComplete => Boolean(p));

      return NextResponse.json({ success: true, products, total: products.length }, { headers: CACHE_HEADERS });
    }

    // 2. Lookup exact products by slug list (?slugs=slug1,slug2,...)
    const slugsParam = searchParams.get('slugs');
    if (slugsParam) {
      const slugs = slugsParam.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 50);
      const products = slugs
        .map((slug) => HardwareRepository.getProductBySlug(slug))
        .filter((p): p is ProductComplete => Boolean(p));

      return NextResponse.json({ success: true, products, total: products.length }, { headers: CACHE_HEADERS });
    }

    // 3. Filtered + sorted paginated catalog query (?category=...&brand=...&q=...&sort=...&limit=24&offset=0)
    const category = searchParams.get('category') || 'all';
    const brand = searchParams.get('brand') || 'all';
    const query = searchParams.get('q') || '';
    const sortBy = (searchParams.get('sort') || 'newest') as CatalogSortOption;
    const maxPriceParam = searchParams.get('maxPrice');
    const maxPrice = maxPriceParam ? Number(maxPriceParam) : undefined;
    const yearParam = searchParams.get('year');
    const year = yearParam ? Number(yearParam) : undefined;
    const chipset = searchParams.get('chipset') || undefined;
    const minRamParam = searchParams.get('minRamGB');
    const minRamGB = minRamParam ? Number(minRamParam) : undefined;
    const minStorageParam = searchParams.get('minStorageGB');
    const minStorageGB = minStorageParam ? Number(minStorageParam) : undefined;
    const displayBucketParam = searchParams.get('displayBucket');
    const displayBucket =
      displayBucketParam === 'compact' || displayBucketParam === 'standard' || displayBucketParam === 'large'
        ? displayBucketParam
        : undefined;
    const offset = Math.max(0, Number(searchParams.get('offset')) || 0);
    const limit = Math.max(1, Math.min(60, Number(searchParams.get('limit')) || 24));
    const pickerMode = searchParams.get('picker') === '1';

    const { items, total } = HardwareRepository.queryCatalog({
      category,
      brand,
      query,
      maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
      year: year && Number.isFinite(year) ? year : undefined,
      chipset,
      minRamGB: minRamGB && Number.isFinite(minRamGB) ? minRamGB : undefined,
      minStorageGB: minStorageGB && Number.isFinite(minStorageGB) ? minStorageGB : undefined,
      displayBucket,
      sortBy,
      offset,
      limit,
    });

    if (pickerMode) {
      return NextResponse.json(
        {
          success: true,
          total,
          items: items.map(toProductPickerItem),
        },
        { headers: CACHE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        total,
        products: items.map(stripListTelemetry),
      },
      { headers: CACHE_HEADERS }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to query hardware catalog';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
