import { BaseAdapter } from '../BaseAdapter';
import { ProviderDomain, NormalizedSpecRecord } from '../types';
import { HardwareRepository } from '@/lib/repository';
import { GPUSpecifications } from '@/types/hardware';

export class GpuSpecsAdapter extends BaseAdapter {
  readonly domain: ProviderDomain = 'gpu_specifications';
  readonly providerId = 'gpu-silicon-telemetry-engine';
  readonly providerName = 'Graphics Silicon & TGP Specification Telemetry';
  readonly requiresApiKey = false;
  readonly sourceAttribution = 'NVIDIA Ada/Blackwell & AMD RDNA 3/4 Engineering Specifications via Hotware DB';

  private ttlMs = 60 * 60 * 1000; // 1 hour TTL

  protected isApiKeyConfigured(): boolean {
    return true;
  }

  protected async pingProvider(): Promise<boolean> {
    return HardwareRepository.getGPUs().length > 0;
  }

  public async getGpuSpecs(slugOrModel: string): Promise<NormalizedSpecRecord<GPUSpecifications> | null> {
    const key = `gpu_${slugOrModel.toLowerCase().trim()}`;

    return this.executeCached(key, this.ttlMs, async () => {
      const q = slugOrModel.toLowerCase().trim();
      const gpus = HardwareRepository.getGPUs();

      const match = gpus.find(p => 
        p.slug === q || 
        p.id === q || 
        p.name.toLowerCase().includes(q) || 
        p.modelNumber.toLowerCase().includes(q)
      );

      if (!match || !match.gpuSpecs) return null;

      return {
        id: match.id,
        slug: match.slug,
        name: match.name,
        category: match.category,
        domain: this.domain,
        source: match.verificationSource || this.sourceAttribution,
        lastUpdated: Date.now(),
        data: match.gpuSpecs,
        verified: match.isVerified
      };
    });
  }

  public async searchGpus(query: string, maxPriceINR?: number): Promise<NormalizedSpecRecord<GPUSpecifications>[]> {
    const gpus = HardwareRepository.getGPUs();
    const q = query.toLowerCase().trim();
    const filtered = gpus.filter(p => {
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
      data: p.gpuSpecs!,
      verified: p.isVerified
    }));
  }
}
