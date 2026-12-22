import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { HardwareRepository } from '@/lib/repository';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';
import { PageHeader } from '@/components/design-system';

export const metadata: Metadata = {
  title: 'Brand Intelligence Hub | HOTWARE',
  description: 'Profiles, Architectures, And Tracked Products Across Major Semiconductor Manufacturers And PC OEMs.'
};

export default function BrandsDirectoryPage() {
  const brands = HardwareRepository.getAllBrands();

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        kicker="SEMICONDUCTOR & OEM DIRECTORY"
        badge={`${brands.length} MANUFACTURERS`}
        badgeVariant="cyan"
        title="Brand Intelligence Hub"
        description="Architectural Roadmaps, Manufacturing Nodes, And Component Catalogs For Premier Hardware Manufacturers."
        searchBar={
          <UniversalSearchBar placeholder="Search Brands Or Hardware..." />
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {brands.map((brand) => {
          const productCount = HardwareRepository.getBrandProductCount(brand.id);

          return (
            <div
              key={brand.id}
              className="hw-grid-card liquid-glass-card p-5 sm:p-6 rounded-2xl flex flex-col justify-between group h-full"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono mb-3">
                  <span className="text-ink-muted uppercase truncate pr-2">{brand.originCountry}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    {brand.ticker && (
                      <span className="px-2.5 py-0.5 liquid-glass-pill text-[#38bdf8]">
                        {brand.ticker}
                      </span>
                    )}
                    <span className="text-ink-muted">Est. {brand.foundedYear}</span>
                  </div>
                </div>

                <Link
                  href={`/brands/${brand.slug}`}
                  className="text-lg sm:text-xl font-mono font-bold text-ink-primary group-hover:text-[#00ff88] transition-colors block py-1 mb-2 cursor-pointer"
                >
                  {brand.name}
                </Link>

                <p className="text-xs font-sans text-ink-secondary leading-relaxed line-clamp-3">
                  {brand.overview}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {brand.categories.slice(0, 5).map((cat, i) => (
                    <span key={i} className="px-2.5 py-0.5 text-[10px] font-mono liquid-glass-pill text-ink-secondary uppercase">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-border-subtle flex items-center justify-between text-xs font-mono">
                <span className="text-ink-muted">
                  {productCount} Tracked {productCount === 1 ? 'Product' : 'Products'}
                </span>
                <Link
                  href={`/brands/${brand.slug}`}
                  className="text-[#38bdf8] group-hover:text-[#00ff88] inline-flex items-center gap-1.5 py-2 px-2.5 min-h-[40px] transition-colors cursor-pointer"
                >
                  <span>Brand Dossier</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
