import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';
import { PricesClient } from '@/components/prices/PricesClient';

const SEED_PRICE_IDS = [
  'cpu-intel-core-i5-12400f',
  'cpu-amd-ryzen-5-7600x',
  'cpu-amd-ryzen-7-7800x3d',
  'cpu-intel-i7-14700k',
  'gpu-rtx-4070-super',
  'gpu-amd-rx-7800-xt',
  'lap-lenovo-legion-pro-5-16irx9',
  'lap-hp-victus-15-fa2303tx',
  'cpu-intel-i9-14900k',
  'cpu-amd-ryzen-9-7950x3d',
];

export const metadata = {
  title: 'Hardware Price History & Market Movements | HOTWARE',
  description: 'Track Indian retail spot prices, historic lows, medians, and multi-asset price overlays across CPUs, GPUs, laptops, and components.',
};

export default function PricesPage() {
  const totalCatalogCount = HardwareRepository.getTotalCount();
  const seeded = SEED_PRICE_IDS
    .map((id) => HardwareRepository.getProductById(id))
    .filter((p): p is ProductComplete => Boolean(p));

  const seen = new Set(seeded.map((p) => p.id));
  const { items: latestItems } = HardwareRepository.queryCatalog({
    sortBy: 'newest',
    limit: 24,
  });

  const initialProducts = [
    ...seeded,
    ...latestItems.filter((p) => !seen.has(p.id)).map(stripListTelemetry),
  ];

  return (
    <PricesClient
      initialProducts={initialProducts}
      totalCatalogCount={totalCatalogCount}
    />
  );
}
