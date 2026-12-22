import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { ProductComplete } from '@/types/hardware';
import { SmartphoneCompareClient } from '@/components/compare/SmartphoneCompareClient';

const SEED_PHONE_SLUGS = [
  'apple-iphone-18-pro',
  'apple-iphone-18-pro-max',
  'apple-iphone-duo',
  'apple-iphone-17-pro',
  'apple-iphone-air',
  'apple-iphone-16-pro',
  'samsung-galaxy-s26-ultra-5g',
  'samsung-galaxy-s25-ultra-5g',
  'google-pixel-10-pro-xl',
  'oneplus-13-5g',
  'iqoo-13-5g',
  'nothing-phone-3',
];

export const metadata = {
  title: 'Mobile Phone Comparator | HOTWARE',
  description: 'Compare Apple iPhone Generations (2007–2026) And India Android Smartphones Across Chipsets, Displays, Cameras, Batteries, And Charging.',
};

export default function SmartphoneComparePage() {
  const allPhones = HardwareRepository.getSmartphones();
  const topSeed = SEED_PHONE_SLUGS
    .map((slug) => HardwareRepository.getProductBySlug(slug))
    .filter((p): p is ProductComplete => Boolean(p));

  const seen = new Set(topSeed.map((p) => p.slug));
  const extraTop = allPhones.filter((p) => !seen.has(p.slug)).slice(0, 12);

  return (
    <SmartphoneCompareClient
      initialPhones={[...topSeed, ...extraTop].map(stripListTelemetry)}
      totalIndexedCount={allPhones.length}
    />
  );
}
