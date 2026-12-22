import React from 'react';
import { HardwareRepository, stripListTelemetry } from '@/lib/repository';
import { ExplorerClient } from '@/components/explorer/ExplorerClient';

export const metadata = {
  title: 'Silicon & Component Explorer | HOTWARE',
  description: 'Filter And Cross-Reference Verified CPUs, GPUs, Laptops, Memory, Motherboards, And NVMe SSDs In India.',
};

export default function ExplorerPage() {
  const categories = HardwareRepository.getAllCategories();
  const brands = HardwareRepository.getAllBrands();
  const { items: initialProducts, total } = HardwareRepository.queryCatalog({
    category: 'all',
    brand: 'all',
    sortBy: 'newest',
    offset: 0,
    limit: 24,
  });

  return (
    <ExplorerClient
      categories={categories}
      brands={brands}
      initialProducts={initialProducts.map(stripListTelemetry)}
      totalCatalogCount={total}
    />
  );
}
