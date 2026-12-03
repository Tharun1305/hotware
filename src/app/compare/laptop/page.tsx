import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';
import { LaptopCompareClient } from '@/components/compare/LaptopCompareClient';

const SEED_LAPTOP_SLUGS = [
  'lenovo-legion-pro-5-16irx9',
  'hp-victus-15-fa2303tx',
  'asus-rog-zephyrus-g16-ga605',
  'lenovo-loq-15-16gb-512gb',
  'asus-rog-strix-g16-16gb-512gb',
  'apple-macbook-air-13-m5-16gb-512gb',
  'apple-macbook-pro-14-m5-pro-32gb-1tb',
  'dell-xps-14-32gb-1tb',
  'hp-omen-16-16gb-512gb',
  'acer-nitro-v-15-16gb-512gb',
  'msi-katana-15-16gb-512gb',
  'samsung-galaxy-book6-pro-14-16gb-512gb',
];

export const metadata = {
  title: 'Laptop SKU Comparator | HOTWARE',
  description: 'Side-by-side processors, configured GPU TGP, RAM expandability, and display specs across Indian market laptops.',
};

export default function LaptopComparePage() {
  const allLaptops = HardwareRepository.getLaptops();
  const topSeed = SEED_LAPTOP_SLUGS
    .map((slug) => HardwareRepository.getProductBySlug(slug))
    .filter((p): p is ProductComplete => Boolean(p));

  const seen = new Set(topSeed.map((p) => p.slug));
  const extraTop = allLaptops.filter((l) => !seen.has(l.slug)).slice(0, 12);

  return (
    <LaptopCompareClient
      initialLaptops={[...topSeed, ...extraTop].map(stripListTelemetry)}
      totalIndexedCount={allLaptops.length}
    />
  );
}
