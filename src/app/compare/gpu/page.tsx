import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';
import { GpuCompareClient } from '@/components/compare/GpuCompareClient';

const SEED_GPU_SLUGS = [
  'nvidia-geforce-rtx-5090-desktop',
  'nvidia-geforce-rtx-4090-desktop',
  'nvidia-geforce-rtx-4070-super',
  'nvidia-geforce-rtx-4060-ti-8-gb-desktop',
  'nvidia-geforce-rtx-4060-desktop',
  'nvidia-geforce-rtx-4060-mobile-laptop-gpu',
  'nvidia-geforce-rtx-3050-8gb-desktop',
  'nvidia-geforce-rtx-3050-6gb-desktop',
  'nvidia-geforce-rtx-3050-6gb-laptop',
  'amd-radeon-rx-9070-xt-desktop',
  'amd-radeon-rx-7900-xtx-desktop',
  'amd-radeon-rx-7800-xt',
  'amd-radeon-rx-7700-xt-desktop',
  'amd-radeon-rx-7600-desktop',
  'nvidia-geforce-gtx-1060-6-gb-desktop',
];

export const metadata = {
  title: 'GPU & TGP Comparator | HOTWARE',
  description: 'Side-by-side VRAM, compute cores, memory bandwidth, TGP limits, and benchmarks across desktop & laptop GPUs.',
};

export default function GpuComparePage() {
  const allGpus = HardwareRepository.getGPUs();
  const topSeed = SEED_GPU_SLUGS
    .map((slug) => HardwareRepository.getProductBySlug(slug))
    .filter((p): p is ProductComplete => Boolean(p));

  const seen = new Set(topSeed.map((p) => p.slug));
  const extraTop = allGpus.filter((g) => !seen.has(g.slug)).slice(0, 12);

  return (
    <GpuCompareClient
      initialGpus={[...topSeed, ...extraTop].map(stripListTelemetry)}
      totalIndexedCount={allGpus.length}
    />
  );
}
