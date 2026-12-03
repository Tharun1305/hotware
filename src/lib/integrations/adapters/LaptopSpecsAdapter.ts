import { BaseAdapter } from '../BaseAdapter';
import { ProviderDomain, NormalizedSpecRecord } from '../types';
import { HardwareRepository } from '@/lib/repository';
import { LaptopSpecifications } from '@/types/hardware';

export class LaptopSpecsAdapter extends BaseAdapter {
  readonly domain: ProviderDomain = 'laptop_specifications';
  readonly providerId = 'laptop-telemetry-engine';
  readonly providerName = 'OEM Laptop Configuration & Power Envelope Telemetry';
  readonly requiresApiKey = false;
  readonly sourceAttribution = 'Lenovo, HP, ASUS & Acer OEM Engineering Sheets via Hotware Verified DB';

  private ttlMs = 60 * 60 * 1000; // 1 hour TTL

  protected isApiKeyConfigured(): boolean {
    return true;
  }

  protected async pingProvider(): Promise<boolean> {
    return HardwareRepository.getLaptops().length > 0;
  }

  public async getLaptopSpecs(slugOrModel: string): Promise<NormalizedSpecRecord<LaptopSpecifications> | null> {
    const key = `laptop_${slugOrModel.toLowerCase().trim()}`;

    return this.executeCached(key, this.ttlMs, async () => {
      const q = slugOrModel.toLowerCase().trim();
      const laptops = HardwareRepository.getLaptops();

      const match = laptops.find(p => 
        p.slug === q || 
        p.id === q || 
        p.name.toLowerCase().includes(q) || 
        p.modelNumber.toLowerCase().includes(q)
      );

      if (!match || !match.laptopSpecs) return null;

      return {
        id: match.id,
        slug: match.slug,
        name: match.name,
        category: match.category,
        domain: this.domain,
        source: match.verificationSource || this.sourceAttribution,
        lastUpdated: Date.now(),
        data: match.laptopSpecs,
        verified: match.isVerified
      };
    });
  }

  public async searchLaptops(query: string, maxPriceINR?: number): Promise<NormalizedSpecRecord<LaptopSpecifications>[]> {
    const laptops = HardwareRepository.getLaptops();
    const q = query.toLowerCase().trim();
    const filtered = laptops.filter(p => {
      const nameMatch = !q || p.name.toLowerCase().includes(q) || p.slug.includes(q);
      const priceMatch = !maxPriceINR || p.currentLowestPriceINR <= maxPriceINR;
      return nameMatch && priceMatch;
    });

    return filtered.map(p => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      category: p.category,
      domain: this.domain,
      source: p.verificationSource || this.sourceAttribution,
      lastUpdated: Date.now(),
      data: p.laptopSpecs!,
      verified: p.isVerified
    }));
  }
}
