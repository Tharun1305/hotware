import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { 
  Building2, 
  ExternalLink, 
  ArrowLeft, 
  Cpu, 
  CircuitBoard, 
  Laptop, 
  ArrowRight, 
  Newspaper 
} from 'lucide-react';
import { HardwareRepository } from '@/lib/repository';
import { formatProductPriceRangeINR, formatDate } from '@/lib/formatters';
import { GlassCard } from '@/components/glass';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animation';

interface BrandProfileProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: BrandProfileProps): Promise<Metadata> {
  const { slug } = await params;
  const brand = HardwareRepository.getBrandBySlug(slug);
  if (!brand) return { title: 'Brand Intelligence Not Found | HOTWARE' };
  return {
    title: `${brand.name} Silicon Profile, Catalog & News | HOTWARE`,
    description: brand.overview
  };
}

export default async function BrandProfilePage({ params }: BrandProfileProps) {
  const { slug } = await params;
  const brand = HardwareRepository.getBrandBySlug(slug);

  if (!brand) {
    notFound();
  }

  const products = HardwareRepository.getProductsByBrand(brand.id);
  const news = HardwareRepository.getNewsByBrand(brand.id);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Breadcrumb Navigation */}
      <div className="mb-6 text-xs font-mono text-ink-muted">
        <Link 
          href="/brands" 
          className="inline-flex items-center gap-1.5 w-fit text-ink-secondary hover:text-[#00ff88] transition-colors rounded-full px-3.5 py-2 min-h-[36px] liquid-glass-pill hover:border-white/20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back To Brand Intelligence Directory</span>
        </Link>
      </div>

      {/* Brand Dossier Header with Liquid Glass */}
      <ScrollReveal distance={16}>
        <div className="p-5 sm:p-6 rounded-2xl liquid-glass-elevated border border-border-glass shadow-glass-sm mb-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle mb-4 text-xs font-mono">
          <div className="flex items-center gap-3">
            <span className="text-[#38bdf8] uppercase">ORIGIN: {brand.originCountry}</span>
            <span>•</span>
            <span className="text-ink-muted">FOUNDED: {brand.foundedYear}</span>
            {brand.ticker && (
              <>
                <span>•</span>
                <span className="text-[#00ff88]">TICKER: {brand.ticker}</span>
              </>
            )}
          </div>
          <a
            href={brand.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 text-ink-primary hover:text-[#00ff88] px-3 py-1 rounded-full liquid-glass-pill transition-colors"
          >
            <span>Official Portal</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <h1 className="text-3xl sm:text-4xl font-sans font-bold text-ink-primary">
          {brand.name}
        </h1>

        <p className="text-sm font-sans text-ink-secondary mt-3 leading-relaxed max-w-3xl">
          {brand.overview}
        </p>

        {/* Categories */}
        <div className="flex flex-wrap gap-2 mt-4">
          {brand.categories.map((cat, i) => (
            <span key={i} className="px-3 py-1 text-xs font-mono liquid-glass-pill text-ink-primary uppercase">
              {cat}
            </span>
          ))}
        </div>
      </div>
      </ScrollReveal>

      {/* Tracked Catalog for this Brand */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6 pb-2 border-b border-border-subtle">
          <h2 className="text-xl font-sans font-bold text-ink-primary">
            Tracked Hardware SKUs By {brand.name} ({products.length})
          </h2>
          <Link href={`/explorer?brand=${brand.id}`} className="text-xs font-mono text-ink-secondary hover:text-[#00ff88] transition-colors">
            View All {products.length} In Explorer →
          </Link>
        </div>

        <StaggerContainer staggerDelay={0.04} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {products.slice(0, 48).map(prod => (
            <StaggerItem key={prod.id}>
              <GlassCard
                interactiveGlare
                hoverLift
                className="p-5 flex flex-col justify-between group h-full"
              >
              <div>
                <div className="flex items-center justify-between text-[10px] font-mono mb-2">
                  <span className="px-2.5 py-0.5 rounded-full liquid-glass-pill text-ink-muted uppercase">
                    {prod.category}
                  </span>
                  <span className="text-ink-secondary font-mono">{prod.modelNumber}</span>
                </div>
                <Link href={`/product/${prod.slug}`}>
                  <h3 className="font-sans font-bold text-base text-ink-primary group-hover:text-[#00ff88] transition-colors line-clamp-1">
                    {prod.name}
                  </h3>
                </Link>
                <p className="text-xs font-sans text-ink-secondary mt-2 line-clamp-2 leading-relaxed">
                  {prod.shortSummary}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-mono">
                <div>
                  <div className="text-[10px] text-ink-muted uppercase tracking-wider">Estimated Market Price</div>
                  <div className="text-sm font-bold text-ink-primary tabular-nums mt-0.5">
                    {formatProductPriceRangeINR(prod)}
                  </div>
                </div>
                <Link
                  href={`/product/${prod.slug}`}
                  className="px-3 py-1 rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-[#00ff88] transition-all flex items-center gap-1"
                >
                  <span>Specs</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </GlassCard>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {products.length > 48 && (
          <div className="mt-6 text-center">
            <Link
              href={`/explorer?brand=${brand.id}`}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full liquid-glass-pill hover:border-[#00ff88]/50 text-xs font-mono text-[#00ff88] transition-all"
            >
              <span>Browse All {products.length.toLocaleString()} {brand.name} Components In Explorer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Brand Specific News & Whitepapers */}
      {news.length > 0 && (
        <div>
          <h2 className="text-xl font-sans font-bold text-ink-primary mb-6 pb-2 border-b border-border-subtle">
            Verified Announcements &amp; News For {brand.name}
          </h2>
          <StaggerContainer staggerDelay={0.05} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {news.map(art => (
              <StaggerItem key={art.id}>
                <GlassCard
                  interactiveGlare
                  hoverLift
                  className="p-5 flex flex-col justify-between h-full"
                >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-ink-muted mb-2">
                    <span className="text-[#00ff88] uppercase">{art.category}</span>
                    <span>{formatDate(art.publishedAt)}</span>
                  </div>
                  <h3 className="font-sans font-bold text-sm text-ink-primary mb-2">
                    {art.headline}
                  </h3>
                  <p className="text-xs font-sans text-ink-secondary line-clamp-2 leading-relaxed">
                    {art.summary}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-border-subtle text-right">
                  <a
                    href={art.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono text-[#00ff88] hover:underline inline-flex items-center gap-1"
                  >
                    <span>Read Full Dispatch</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </GlassCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      )}
    </div>
  );
}
