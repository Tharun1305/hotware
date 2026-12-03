import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Cpu,
  CircuitBoard,
  Laptop
} from 'lucide-react';
import { HardwareRepository } from '@/lib/repository';
import { formatProductPriceRangeINR } from '@/lib/formatters';
import { ProductComplete } from '@/types/hardware';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';
import { GlassCard } from '@/components/glass';
import {
  SectionHeader,
  ParagraphReveal,
  TextReveal,
  ScrollReveal,
  StaggerContainer,
  StaggerItem
} from '@/components/design-system';

export default function HomePage() {
  const productCount = HardwareRepository.getAllProducts().length;
  const featuredSlugs = [
    'amd-ryzen-7-7800x3d',
    'nvidia-geforce-rtx-4070-super',
    'apple-macbook-air-13-m5-16gb-512gb',
    'lg-ultragear-27gs95qe',
    'asus-rog-crosshair-x870e-hero',
    'g-skill-trident-z5-neo-rgb-64gb',
  ];
  const featuredProducts = featuredSlugs
    .map((slug) => HardwareRepository.getProductBySlug(slug))
    .filter((p): p is ProductComplete => Boolean(p));

  return (
    <div className="w-full flex flex-col items-center relative">
      {/* Subtle Liquid Ambient Backdrop Lights (soft radial gradient without costly GPU blur filter) */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[85vw] max-w-5xl h-[440px] pointer-events-none opacity-35 -z-10"
        style={{
          background: 'radial-gradient(ellipse 62% 52% at 50% 28%, rgba(0, 255, 136, 0.22), rgba(56, 189, 248, 0.11), transparent 76%)'
        }}
      />

      {/* ===================== HERO SECTION ===================== */}
      <section className="w-full relative pt-6 sm:pt-14 pb-10 sm:pb-14 px-4 sm:px-6 lg:px-8 border-b border-border-subtle">
        {/* Hero Header */}
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-5 sm:space-y-7">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-display font-bold tracking-[-0.03em] text-ink-primary leading-[1.08] max-w-4xl text-center">
            Hardware decisions,{' '}
            <em className="not-italic animate-gradient-text font-bold">
              without the guesswork.
            </em>
          </h1>

          {/* Universal Search Bar Directly in Hero with Liquid Glass styling */}
          <ScrollReveal distance={10} delay={0.08} className="w-full max-w-[560px] mx-auto text-left relative">
            <div
              className="absolute -inset-2 rounded-3xl pointer-events-none opacity-45 -z-10"
              style={{
                background: 'radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0, 255, 136, 0.14), rgba(56, 189, 248, 0.06), transparent 75%)'
              }}
            />
            <UniversalSearchBar variant="hero-large" />
          </ScrollReveal>
        </div>
      </section>

      {/* ===================== QUICK COMPARISON SHORTCUTS ===================== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 border-b border-border-subtle">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            kicker="Hardware Head-to-Heads"
            title="Popular Hardware Head-to-Heads"
            subtitle="Flagship desktop, mobile and discrete silicon head-to-heads."
            actionHref="/compare"
            actionText="Explore All Comparisons"
          />

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {/* Card 1: 7800X3D vs 14700K */}
            <StaggerItem>
              <Link
                href="/compare/cpu?left=amd-ryzen-7-7800x3d&right=intel-core-i7-14700k"
                className="block h-full group"
              >
                <GlassCard
                  hoverLift
                  className="p-5 sm:p-6 flex flex-col justify-between h-full border-l-2 border-l-[#38bdf8]/60 hover:border-[#38bdf8]/40"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-ink-muted mb-3">
                      <span>INDEX: CPU-01</span>
                      <span className="text-[#38bdf8] font-sans font-medium px-2.5 py-0.5 rounded-full bg-[#38bdf8]/10 border border-[#38bdf8]/20">Desktop Silicon</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-display font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors">
                      Ryzen 7 7800X3D vs Core i7-14700K
                    </h3>
                    <p className="text-sm font-sans text-ink-secondary mt-1.5 leading-relaxed">
                      AMD 3D V-Cache gaming vs Intel 20-core hybrid multitasking.
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-sans font-medium text-ink-muted group-hover:text-ink-primary">
                    <span>Compare IPC &amp; Power Limits</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#00ff88] group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </GlassCard>
              </Link>
            </StaggerItem>

            {/* Card 2: RTX 4070S vs RX 7800 XT */}
            <StaggerItem>
              <Link
                href="/compare/gpu?left=nvidia-geforce-rtx-4070-super&right=amd-radeon-rx-7800-xt"
                className="block h-full group"
              >
                <GlassCard
                  hoverLift
                  className="p-5 sm:p-6 flex flex-col justify-between h-full border-l-2 border-l-[#00ff88]/60 hover:border-[#00ff88]/40"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-ink-muted mb-3">
                      <span>INDEX: GPU-02</span>
                      <span className="text-[#00ff88] font-sans font-medium px-2.5 py-0.5 rounded-full bg-[#00ff88]/10 border border-[#00ff88]/20">Discrete Graphics</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-display font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors">
                      RTX 4070 SUPER vs Radeon RX 7800 XT
                    </h3>
                    <p className="text-sm font-sans text-ink-secondary mt-1.5 leading-relaxed">
                      DLSS 3.7 &amp; Ray Reconstruction vs AMD 16GB VRAM rasterization.
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-sans font-medium text-ink-muted group-hover:text-ink-primary">
                    <span>Compare Ray Tracing &amp; VRAM</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#00ff88] group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </GlassCard>
              </Link>
            </StaggerItem>

            {/* Card 3: Legion Pro 5 vs Victus 15 */}
            <StaggerItem>
              <Link
                href="/compare/laptop?left=lenovo-legion-pro-5-16irx9&right=hp-victus-15-fa2303tx"
                className="block h-full group"
              >
                <GlassCard
                  hoverLift
                  className="p-5 sm:p-6 flex flex-col justify-between h-full border-l-2 border-l-[#38bdf8]/60 hover:border-[#38bdf8]/40"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs font-mono text-ink-muted mb-3">
                      <span>INDEX: LAP-03</span>
                      <span className="text-[#38bdf8] font-sans font-medium px-2.5 py-0.5 rounded-full bg-[#38bdf8]/10 border border-[#38bdf8]/20">Notebook SKUs</span>
                    </div>
                    <h3 className="text-base sm:text-lg font-display font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors">
                      Legion Pro 5 vs HP Victus 15
                    </h3>
                    <p className="text-sm font-sans text-ink-secondary mt-1.5 leading-relaxed">
                      140W RTX 4060 gaming vs 75W budget STEM workhorse.
                    </p>
                  </div>
                  <div className="mt-5 pt-3 border-t border-border-subtle flex items-center justify-between text-xs font-sans font-medium text-ink-muted group-hover:text-ink-primary">
                    <span>Compare TGP Wattage &amp; Displays</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#00ff88] group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </GlassCard>
              </Link>
            </StaggerItem>
          </StaggerContainer>
        </div>
      </section>

      {/* ===================== FEATURED MARKET PRICE RANGES ===================== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 border-b border-border-subtle">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            kicker="Indian Market Index • Estimated Price Ranges"
            title="Live Hardware Price Bands & Expansion SKUs"
            subtitle="Explore realistic estimated Indian market price ranges across CPUs, GPUs, laptops, monitors, motherboards, and memory."
            actionHref="/explorer"
            actionText="Open Full Explorer"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {featuredProducts.map((prod) => (
              <Link
                key={prod.id}
                href={`/product/${prod.slug}`}
                className="hw-grid-card liquid-glass-card p-5 flex flex-col justify-between group h-full border border-border-subtle hover:border-[#00ff88]/45"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-ink-muted mb-2">
                    <span className="text-[#00ff88] uppercase font-semibold">{prod.category.replace(/-/g, ' ')}</span>
                    <span className="uppercase">{prod.brandId}</span>
                  </div>
                  <h3 className="text-base font-display font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors line-clamp-1">
                    {prod.name}
                  </h3>
                  <p className="text-xs font-sans text-ink-secondary mt-1.5 line-clamp-2 leading-relaxed">
                    {prod.shortSummary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-border-subtle flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">
                      Estimated Market Price
                    </div>
                    <div className="text-sm sm:text-base font-mono font-bold text-[#00ff88] tabular-nums truncate mt-0.5">
                      {formatProductPriceRangeINR(prod)}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-muted group-hover:text-[#00ff88] group-hover:translate-x-1 transition-all shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== TRACKED SILICON & HARDWARE CATALOG ===================== */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="max-w-6xl mx-auto">
          <ScrollReveal distance={16} duration={0.48}>
            <GlassCard
              elevated
              hoverLift={false}
              className="rounded-2xl sm:rounded-3xl border border-border-glass-bright p-7 sm:p-12 shadow-glass-lg text-center flex flex-col items-center justify-center"
            >
            {/* Ambient Emerald Radial Glow */}
            <div
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
                background: 'radial-gradient(circle 350px at 50% 50%, rgba(0, 255, 136, 0.14) 0%, transparent 72%)',
              }}
            />

            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              {/* Kicker */}
              <ScrollReveal distance={8} delay={0.05} className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-pill text-xs font-mono font-semibold text-[#00ff88] border border-[#00ff88]/30">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
                <span>Silicon Repository</span>
              </ScrollReveal>

              {/* Title with Scroll-Triggered Reveal */}
              <TextReveal
                text="Tracked Silicon & Hardware Catalog"
                as="h2"
                className="text-2xl sm:text-3xl font-display font-bold text-ink-primary tracking-tight text-center"
                delay={0.06}
              />

              {/* Scroll-Triggered Description */}
              <ParagraphReveal
                text={`Explore ${productCount.toLocaleString()}+ hardware CPUs, GPUs, laptops, monitors, components, and peripherals with estimated Indian market price ranges.`}
                className="text-sm sm:text-base font-sans text-ink-secondary leading-relaxed text-center"
                delay={0.1}
              />

              {/* Category Quick Filter Buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                <Link
                  href="/explorer?category=cpus"
                  className="px-3.5 py-2 min-h-[38px] rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] transition-all flex items-center gap-1.5"
                >
                  <Cpu className="w-3.5 h-3.5 text-signal-cyan" />
                  <span>CPUs</span>
                </Link>
                <Link
                  href="/explorer?category=gpus"
                  className="px-3.5 py-2 min-h-[38px] rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] transition-all flex items-center gap-1.5"
                >
                  <CircuitBoard className="w-3.5 h-3.5 text-signal-green" />
                  <span>GPUs</span>
                </Link>
                <Link
                  href="/explorer?category=laptops"
                  className="px-3.5 py-2 min-h-[38px] rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] transition-all flex items-center gap-1.5"
                >
                  <Laptop className="w-3.5 h-3.5 text-amber-400" />
                  <span>Laptops (203)</span>
                </Link>
                {[
                  ['monitors', 'Monitors'],
                  ['motherboards', 'Motherboards'],
                  ['ram', 'RAM'],
                  ['ssds', 'SSDs'],
                  ['hdds', 'HDDs'],
                  ['power-supplies', 'PSUs'],
                  ['cooling', 'Coolers'],
                  ['pc-cases', 'PC Cases'],
                  ['keyboards', 'Keyboards'],
                  ['mice', 'Mice'],
                  ['headsets', 'Headsets'],
                  ['networking', 'Networking'],
                  ['ups', 'UPS'],
                ].map(([slug, label]) => (
                  <Link
                    key={slug}
                    href={`/explorer?category=${slug}`}
                    className="px-3.5 py-2 min-h-[38px] rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] transition-all flex items-center"
                  >
                    {label}
                  </Link>
                ))}
              </div>

              {/* Prominent Primary CTA: "Click to Explore More" */}
              <ScrollReveal distance={10} delay={0.14} className="pt-2">
                <Link
                  href="/explorer"
                  className="inline-flex items-center gap-2 px-8 py-3 rounded-full bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-transparent hover:border-[#00ff88]/50 text-sm font-sans font-semibold text-[#00ff88] hover:shadow-[0_0_24px_rgba(0,255,136,0.28)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer group"
                >
                  <span>Click to Explore More</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </ScrollReveal>
            </div>
          </GlassCard>
        </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
