import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';
import { CpuCompareClient } from '@/components/compare/CpuCompareClient';

const SEED_CPU_SLUGS = [
  'intel-core-i9-14900k',
  'amd-ryzen-7-7800x3d',
  'amd-ryzen-7-9800x3d',
  'intel-core-ultra-9-285k',
  'amd-ryzen-ai-9-hx-370',
  'intel-core-i7-14700k',
  'amd-ryzen-5-9600x',
  'amd-ryzen-9-9950x3d',
  'amd-ryzen-9-7950x3d',
  'amd-ryzen-ai-max-395',
  'intel-core-i5-14600k',
  'intel-core-i5-12450h',
  'amd-ryzen-7-7840hs',
  'intel-core-ultra-9-288v',
];

export const metadata = {
  title: 'CPU Architecture Comparator | HOTWARE',
  description: 'Compare Intel Core & AMD Ryzen processors across cores, IPC clocks, 3D V-Cache, TDP limits, and benchmarks.',
};

export default function CpuComparePage() {
  const allCpus = HardwareRepository.getCPUs();
  const topSeed = SEED_CPU_SLUGS
    .map((slug) => HardwareRepository.getProductBySlug(slug))
    .filter((p): p is ProductComplete => Boolean(p));

  const seen = new Set(topSeed.map((p) => p.slug));
  const extraTop = allCpus.filter((c) => !seen.has(c.slug)).slice(0, 12);

  return (
    <CpuCompareClient
      initialCpus={[...topSeed, ...extraTop].map(stripListTelemetry)}
      totalIndexedCount={allCpus.length}
    />
  );
}
