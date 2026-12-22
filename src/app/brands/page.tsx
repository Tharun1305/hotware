import React from 'react';
import type { Metadata } from 'next';
import { HardwareRepository } from '@/lib/repository';
import { BrandsClient } from '@/components/brands/BrandsClient';

export const metadata: Metadata = {
  title: 'Brand Intelligence Hub | HOTWARE',
  description: 'Profiles, Architectures, And Tracked Products Across Major Semiconductor Manufacturers And PC OEMs.'
};

export default function BrandsDirectoryPage() {
  const brands = HardwareRepository.getAllBrands()
    .map((brand) => ({
      ...brand,
      productCount: HardwareRepository.getBrandProductCount(brand.id),
    }))
    .filter((brand) => brand.productCount > 0);

  return <BrandsClient brands={brands} />;
}
