import { BaseAdapter } from '../BaseAdapter';
import { ProviderDomain, NormalizedSpecRecord } from '../types';
import { HardwareRepository } from '@/lib/repository';
import { CPUSpecifications } from '@/types/hardware';

export class CpuSpecsAdapter extends BaseAdapter {
  readonly domain: ProviderDomain = 'cpu_specifications';
  readonly providerId = 'cpu-spec-telemetry-engine';
  readonly providerName = 'Processor Silicon Specification Telemetry';
  readonly requiresApiKey = false;
  readonly sourceAttribution = 'Intel, AMD & Apple Laboratory Spec Sheets via Hotware Verified DB';

  private ttlMs = 60 * 60 * 1000; // 1 hour TTL

  protected isApiKeyConfigured(): boolean {
    return true;
  }

  protected async pingProvider(): Promise<boolean> {
    return HardwareRepository.getCPUs().length > 0;
  }

  public async getCpuSpecs(slugOrModel: string): Promise<NormalizedSpecRecord<CPUSpecifications> | null> {
    const key = `cpu_${slugOrModel.toLowerCase().trim()}`;

    return this.executeCached(key, this.ttlMs, async () => {
      const q = slugOrModel.toLowerCase().trim();
      const cpus = HardwareRepository.getCPUs();

      const match = cpus.find(p => 
        p.slug === q || 
        p.id === q || 
        p.name.toLowerCase().includes(q) || 
        p.modelNumber.toLowerCase().includes(q)
      );

      if (!match || !match.cpuSpecs) return null;

      return {
        id: match.id,
        slug: match.slug,
        name: match.name,
        category: match.category,
        domain: this.domain,
        source: match.verificationSource || this.sourceAttribution,
        lastUpdated: Date.now(),
        data: match.cpuSpecs,
        verified: match.isVerified
      };
    });
  }

  public async searchCpus(query: string, maxPriceINR?: number): Promise<NormalizedSpecRecord<CPUSpecifications>[]> {
    const cpus = HardwareRepository.getCPUs();
    const q = query.toLowerCase().trim();
    const filtered = cpus.filter(p => {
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
      data: p.cpuSpecs!,
      verified: p.isVerified
    }));
  }
}
