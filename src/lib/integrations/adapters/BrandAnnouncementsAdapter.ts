import { BaseAdapter } from '../BaseAdapter';
import { ProviderDomain, NormalizedBrandTelemetry } from '../types';
import { HardwareRepository } from '@/lib/repository';

export class BrandAnnouncementsAdapter extends BaseAdapter {
  readonly domain: ProviderDomain = 'brand_announcements';
  readonly providerId = 'brand-announcements-engine';
  readonly providerName = 'OEM & Silicon Manufacturer Architectural Roadmaps';
  readonly requiresApiKey = false;
  readonly sourceAttribution = 'Official Manufacturer Dispatches (NVIDIA, AMD, Intel & Apple Newsrooms)';

  private ttlMs = 24 * 60 * 60 * 1000; // 24 hours TTL

  protected isApiKeyConfigured(): boolean {
    return true;
  }

  protected async pingProvider(): Promise<boolean> {
    return HardwareRepository.getAllBrands().length > 0;
  }

  public async getBrandTelemetry(brandSlug: string): Promise<NormalizedBrandTelemetry | null> {
    const key = `brand_${brandSlug.toLowerCase().trim()}`;

    return this.executeCached(key, this.ttlMs, async () => {
      const q = brandSlug.toLowerCase().trim();
      const brands = HardwareRepository.getAllBrands();
      const brand = brands.find(b => b.slug === q || b.id === q || b.name.toLowerCase().includes(q));

      if (!brand) return null;

      // Extract verified brand announcements
      const articles = HardwareRepository.getNewsByBrand(brand.id);
      const recentAnnouncements = articles.slice(0, 3).map(a => ({
        title: a.headline,
        date: a.publishedAt,
        url: `/news#${a.id}`
      }));

      return {
        brandSlug: brand.slug,
        brandName: brand.name,
        website: brand.websiteUrl,
        activeArchitectures: (brand as any).activeArchitectures || [brand.overview.slice(0, 50)],
        upcomingRoadmap: (brand as any).upcomingRoadmap || `${brand.name} 2026 Architectural Roadmap`,
        recentAnnouncements,
        source: `${brand.name} Engineering Newsroom via Hotware Verified DB`,
        lastUpdated: Date.now()
      };
    });
  }
}
