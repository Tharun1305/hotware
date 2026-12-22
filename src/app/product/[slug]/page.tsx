import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import {
  Cpu,
  CircuitBoard,
  Laptop,
  ShieldCheck,
  ExternalLink,
  ArrowLeft,
  Share2,
  ArrowRight,
  TrendingUp,
  Tag,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  HelpCircle,
  Zap,
  Layers,
  Activity
} from 'lucide-react';
import { HardwareRepository } from '@/lib/repository';
import { formatCurrencyINR, formatProductPriceRangeINR, formatDate } from '@/lib/formatters';
import { AddToCompareButton } from '@/components/compare/AddToCompareButton';
import { GlassCard } from '@/components/glass';
import { CopyButton } from '@/components/ui/CopyButton';
import { PriceChartLazy } from '@/components/prices/PriceChartLazy';
import {
  ScrollReveal,
  ChartReveal,
  StaggerContainer,
  StaggerItem,
  TextReveal,
  CharacterReveal,
  ParagraphReveal,
  SpecHighlight,
  SectionLabel,
  BenchmarkBar,
  HardwareScanLine
} from '@/components/animation';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = HardwareRepository.getProductBySlug(slug);
  if (!product) return { title: 'Component Not Found | HOTWARE' };
  return {
    title: `${product.name} Specs, Laboratory Benchmarks & Indian Price Index | HOTWARE`,
    description: product.shortSummary
  };
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = HardwareRepository.getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const brand = HardwareRepository.getBrandById(product.brandId);
  const alternatives = HardwareRepository.getProductsByCategory(product.category)
    .filter(p => p.id !== product.id)
    .slice(0, 3);

  const isLaptopGPU = product.category === 'laptop-gpus' || Boolean(product.gpuSpecs?.isLaptopGPU);
  const isDesktopGPU = product.category === 'desktop-gpus' || (Boolean(product.gpuSpecs) && !product.gpuSpecs?.isLaptopGPU);
  const isLaptopCPU = product.category === 'laptop-cpus' || Boolean(product.cpuSpecs?.isLaptopCPU);
  const isDesktopCPU = product.category === 'desktop-cpus' || (Boolean(product.cpuSpecs) && !product.cpuSpecs?.isLaptopCPU);
  const isSmartphone = product.category === 'smartphones' || Boolean(product.smartphoneSpecs);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Top Breadcrumb & Metadata Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 text-xs font-mono text-ink-muted">
        <Link
          href="/explorer"
          className="flex items-center gap-1.5 text-ink-secondary hover:text-[#00ff88] transition-colors rounded-full px-3.5 py-2 min-h-[36px] liquid-glass-pill hover:border-white/20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back To Silicon Explorer</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <CopyButton text={`https://hotware.in/product/${product.slug}`} label="Share Link" />
          <span className="px-3 py-1.5 min-h-[36px] flex items-center rounded-full liquid-glass-pill text-ink-secondary">INDEX-ID: {product.modelNumber}</span>
          <span className="text-[#00ff88] flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-[#00ff88]/10 border border-[#00ff88]/30 shadow-[0_0_15px_rgba(0,255,136,0.18)]">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>{product.isVerified ? 'VERIFIED TELEMETRY' : 'PENDING VALIDATION'}</span>
          </span>
        </div>
      </div>

      {/* Main Product Header Card with Liquid Glass */}
      <ScrollReveal distance={16}>
        <div className="relative overflow-hidden p-5 md:p-6 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-sm mb-8">
          {/* Top Specular Rim */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full liquid-glass-pill uppercase text-[#38bdf8] text-[10px] font-mono font-bold">
                  {product.category}
                </span>
                {isLaptopGPU && (
                  <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-bold">
                    LAPTOP GPU (CONFIGURED TGP)
                  </span>
                )}
                {isDesktopGPU && (
                  <span className="px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-400 text-[10px] font-mono font-bold">
                    DESKTOP PCIe ADD-In
                  </span>
                )}
                {isLaptopCPU && (
                  <span className="px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono font-bold">
                    LAPTOP CPU
                  </span>
                )}
                {isSmartphone && (
                  <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10px] font-mono font-bold">
                    SMARTPHONE SILICON ({product.smartphoneSpecs?.releaseYear})
                  </span>
                )}
                {isDesktopCPU && (
                  <span className="px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 text-[10px] font-mono font-bold">
                    DESKTOP CPU
                  </span>
                )}
                {product.cpuSpecs?.npuTOPS && product.cpuSpecs.npuTOPS > 0 ? (
                  <span className="px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 text-[10px] font-mono font-bold">
                    {product.cpuSpecs.npuTOPS} TOPS NPU
                  </span>
                ) : null}
                {brand && (
                  <Link
                    href={`/brands/${brand.slug}`}
                    className="px-3 py-1 rounded-full liquid-glass-pill text-[10px] font-mono text-ink-secondary hover:text-ink-primary transition-colors"
                  >
                    {brand.name}
                  </Link>
                )}
                <span className="text-[10px] font-mono text-ink-muted">
                  Released: {formatDate(product.releaseDate)}
                </span>
              </div>

              <TextReveal
                text={product.name}
                as="h1"
                className="text-2xl sm:text-3xl md:text-4xl font-sans font-bold text-ink-primary tracking-tight"
                gradientWords={[product.modelNumber || '']}
              />

              <ParagraphReveal
                text={product.shortSummary}
                className="text-sm font-sans text-ink-secondary leading-relaxed max-w-3xl"
                delay={0.1}
              />

              {/* Tags strip */}
              <div className="flex flex-wrap gap-2 pt-2">
                {product.tags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 text-xs font-mono rounded-full liquid-glass-pill text-ink-primary">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Pricing & Comparison Launch Box with Liquid Glass */}
            <div className="relative overflow-hidden lg:col-span-4 p-5 rounded-2xl liquid-glass border border-border-glass-bright shadow-glass-sm space-y-4">
              {/* Top Specular Rim */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />

              <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-ink-secondary uppercase">
                <span>Estimated Market Price</span>
                {!product.hasLiveRetailerData && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400">
                    Catalogue Estimate
                  </span>
                )}
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-[#00ff88] tabular-nums">
                  {formatProductPriceRangeINR(product)}
                </div>
                <div className="text-xs font-mono text-ink-muted mt-1">
                  {product.msrpINR > 0
                    ? `Reference MSRP: ${formatCurrencyINR(product.msrpINR)}`
                    : product.smartphoneSpecs?.launchPriceIntl
                      ? `Launch Reference: ${product.smartphoneSpecs.launchPriceIntl}`
                      : 'Launch Reference: Not Disclosed In INR'}
                </div>
              </div>

              <div className="pt-3 border-t border-border-subtle space-y-2.5">
                {/* Add to Comparison Dock Pill Button */}
                <AddToCompareButton product={product} />

                <Link
                  href={`/compare/${product.category.includes('cpu') ? 'cpu' : product.category.includes('gpu') ? 'gpu' : product.category === 'smartphones' ? 'smartphone' : 'laptop'}?left=${product.slug}`}
                  className="w-full py-2.5 px-4 rounded-full liquid-glass-pill hover:border-[#00ff88]/50 text-xs font-mono text-ink-primary flex items-center justify-center gap-2 transition-all"
                >
                  <span>Launch In Head-To-Head Compare</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <Link
                  href={`/advisor?q=${encodeURIComponent(`Analyze ${product.name} specs, workload performance, and whether it is worth buying at estimated market price of ${formatProductPriceRangeINR(product)}.`)}`}
                  className="w-full py-2.5 px-4 bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] rounded-full flex items-center justify-center gap-2 transition-all font-semibold shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Advisor About This SKU</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>

      {/* Grid: Specifications & Historical Price Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left: Detailed Specifications Matrix */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 md:p-6 rounded-2xl liquid-glass-card">
            <div className="flex items-center justify-between pb-4 border-b border-border-subtle mb-4">
              <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-primary">
                Verified Technical Specifications
              </h2>
              <span className="text-[10px] font-mono text-ink-muted">
                Source: {product.verificationSource || 'Verified Datasheet'}
              </span>
            </div>

            {/* CPU Specs */}
            {product.cpuSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Device Classification</span>
                  <span className={`font-bold ${product.cpuSpecs.isLaptopCPU ? 'text-amber-400' : 'text-indigo-400'}`}>
                    {product.cpuSpecs.deviceType || (product.cpuSpecs.isLaptopCPU ? 'Laptop CPU' : 'Desktop CPU')}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Architecture / Lithography</span>
                  <span className="text-ink-primary font-bold">{product.cpuSpecs.architecture} ({product.cpuSpecs.manufacturingProcess})</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Generation / Family</span>
                  <span className="text-ink-primary font-bold">{product.cpuSpecs.generation || product.cpuSpecs.productFamily}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Cores &amp; Execution Threads</span>
                  <span className="text-[#00ff88] font-bold">{product.cpuSpecs.totalCores} Cores ({product.cpuSpecs.threads} Threads)</span>
                </div>
                {(product.cpuSpecs.performanceCores !== undefined && product.cpuSpecs.efficiencyCores !== undefined && product.cpuSpecs.efficiencyCores > 0) && (
                  <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                    <span className="text-ink-secondary">Hybrid Core Split</span>
                    <span className="text-ink-primary font-bold">{product.cpuSpecs.performanceCores} Performance + {product.cpuSpecs.efficiencyCores} Efficient Cores</span>
                  </div>
                )}
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Base &amp; Boost Clocks</span>
                  <span className="text-ink-primary font-bold">{product.cpuSpecs.baseClockGHz} GHz / {product.cpuSpecs.maxBoostClockGHz} GHz</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#38bdf8] font-bold">L3 Cache Hierarchy</span>
                  <span className="text-[#38bdf8] font-bold">{product.cpuSpecs.l3CacheMB ? `${product.cpuSpecs.l3CacheMB} MB L3 Cache` : 'Not Available'}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-amber-400 font-bold">Power Envelope (PBP / MTP)</span>
                  <span className="text-amber-400 font-bold">{product.cpuSpecs.basePowerTDPWatts}W Base {product.cpuSpecs.maxTurboPowerWatts ? `/ ${product.cpuSpecs.maxTurboPowerWatts}W Boost` : ''}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Integrated Graphics</span>
                  <span className="text-ink-primary font-bold">{product.cpuSpecs.integratedGraphics || 'None'}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#a855f7] font-bold">AI NPU Acceleration</span>
                  <span className="font-bold text-[#a855f7]">
                    {product.cpuSpecs.npuTOPS && product.cpuSpecs.npuTOPS > 0
                      ? `${product.cpuSpecs.npuTOPS} TOPS (${product.cpuSpecs.npuName || 'Dedicated NPU'})`
                      : 'None'}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Memory Support</span>
                  <span className="text-ink-primary font-bold">{product.cpuSpecs.memorySupport}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Socket &amp; Platform</span>
                  <span className="text-ink-primary font-bold">{product.cpuSpecs.socket}</span>
                </div>
              </div>
            )}

            {/* GPU Specs */}
            {product.gpuSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Architecture &amp; Die</span>
                  <span className="text-ink-primary font-bold">{product.gpuSpecs.architecture} ({product.gpuSpecs.chipModel})</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">{product.brandId === 'nvidia' ? 'CUDA Cores' : product.brandId === 'amd' ? 'Stream Processors' : 'Shading Units'}</span>
                  <span className="text-[#00ff88] font-bold">{product.gpuSpecs.cudaOrComputeUnits.toLocaleString()}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Ray Tracing Hardware</span>
                  <span className="text-ink-primary font-bold">
                    {product.gpuSpecs.rayTracingCores ? `${product.gpuSpecs.rayTracingCores} Cores` : 'Not Available'}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">AI / Tensor Hardware</span>
                  <span className="text-ink-primary font-bold">
                    {product.gpuSpecs.tensorOrAICores ? `${product.gpuSpecs.tensorOrAICores} Units` : 'Not Available'}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Texture &amp; Render Units</span>
                  <span className="text-ink-primary font-bold">
                    {product.gpuSpecs.tmus ? `${product.gpuSpecs.tmus} TMUs` : 'Not Available'} / {product.gpuSpecs.rops ? `${product.gpuSpecs.rops} ROPs` : 'Not Available'}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Base &amp; Boost Clocks</span>
                  <span className="text-ink-primary font-bold">{product.gpuSpecs.baseClockMHz} MHz / {product.gpuSpecs.boostClockMHz} MHz</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">VRAM &amp; Bus Width</span>
                  <span className="text-ink-primary font-bold">{product.gpuSpecs.vramGB}GB {product.gpuSpecs.vramType} ({product.gpuSpecs.memoryBusWidthBits}-Bit)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Memory Bandwidth</span>
                  <span className="text-[#38bdf8] font-bold">{product.gpuSpecs.memoryBandwidthGBs} GB/S</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary font-bold text-amber-400">Power Envelope (TGP/TDP)</span>
                  <span className="text-amber-400 font-bold">
                    {isLaptopGPU
                      ? `${product.gpuSpecs.tgpWatts.typical}W Configured (Range: ${product.gpuSpecs.tgpWatts.min}W–${product.gpuSpecs.tgpWatts.max}W)`
                      : `${product.gpuSpecs.tgpWatts.typical}W TDP Target`}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Interface &amp; Power</span>
                  <span className="text-ink-primary font-bold">{product.gpuSpecs.pcieInterface} | {product.gpuSpecs.powerConnectors || 'Standard Slot'}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Upscaling Ecosystem</span>
                  <span className="text-ink-secondary">{product.gpuSpecs.upscalingTech?.join(', ') || 'DirectX 12'}</span>
                </div>
              </div>
            )}

            {/* Laptop Specs */}
            {product.laptopSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Exact SKU Code</span>
                  <span className="text-ink-primary font-bold">{product.laptopSpecs.sku}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Processor</span>
                  <span className="text-ink-primary font-bold">{product.laptopSpecs.cpuModel}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Graphics &amp; TGP</span>
                  <span className="text-[#00ff88] font-bold">{product.laptopSpecs.gpuModel} ({product.laptopSpecs.gpuConfiguredTGPWatts}W Configured TGP)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">RAM Upgradeability</span>
                  <span className={`font-bold ${product.laptopSpecs.isRamSoldered ? 'text-[#ef4444]' : 'text-[#00ff88]'}`}>
                    {product.laptopSpecs.isRamSoldered ? 'Soldered Memory' : `2x SO-DIMM Slots (Up to ${product.laptopSpecs.ramMaxUpgradableGB}GB)`}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Display Panel &amp; Gamut</span>
                  <span className="text-[#38bdf8] font-bold">{product.laptopSpecs.displayResolution} @ {product.laptopSpecs.displayRefreshHz}Hz ({product.laptopSpecs.displaySRGBPercent}% sRGB)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Battery &amp; Weight</span>
                  <span className="text-ink-primary font-bold">{product.laptopSpecs.batteryWattHours}Wh / {product.laptopSpecs.weightKg} kg</span>
                </div>
              </div>
            )}

            {/* Monitor Specs */}
            {product.monitorSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Display Size &amp; Aspect</span>
                  <span className="text-ink-primary font-bold">{product.monitorSpecs.screenSizeInches}&quot; ({product.monitorSpecs.aspectRatio})</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#38bdf8] font-bold">Resolution &amp; Panel</span>
                  <span className="text-[#38bdf8] font-bold">{product.monitorSpecs.resolution} • {product.monitorSpecs.panelType}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Refresh Rate &amp; Response</span>
                  <span className="text-[#00ff88] font-bold">{product.monitorSpecs.refreshRateHz}Hz • {product.monitorSpecs.responseTimeMs}ms</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Brightness &amp; HDR</span>
                  <span className="text-ink-primary font-bold">{product.monitorSpecs.brightnessNits} Nits • {product.monitorSpecs.hdrCertification}</span>
                </div>
              </div>
            )}

            {/* Motherboard Specs */}
            {product.motherboardSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Socket &amp; Chipset</span>
                  <span className="text-[#00ff88] font-bold">{product.motherboardSpecs.socket} • {product.motherboardSpecs.chipset}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Form Factor &amp; Memory</span>
                  <span className="text-ink-primary font-bold">{product.motherboardSpecs.formFactor} • {product.motherboardSpecs.memoryType} ({product.motherboardSpecs.memorySlots}X Slots, Up To {product.motherboardSpecs.maxMemoryGB}GB)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Expansion &amp; Networking</span>
                  <span className="text-ink-primary font-bold">{product.motherboardSpecs.pcieSlots.join(', ')} • {product.motherboardSpecs.networking}</span>
                </div>
              </div>
            )}

            {/* RAM Specs */}
            {product.ramSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Capacity &amp; Kit</span>
                  <span className="text-[#00ff88] font-bold">{product.ramSpecs.capacityGB}GB ({product.ramSpecs.moduleCount}X Modules)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Generation &amp; Speed</span>
                  <span className="text-ink-primary font-bold">{product.ramSpecs.generation}-{product.ramSpecs.speedMHz} MT/S (CL{product.ramSpecs.casLatency})</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Profiles &amp; Form</span>
                  <span className="text-ink-primary font-bold">{product.ramSpecs.profilesSupported.join(' / ')} • {product.ramSpecs.formFactor}</span>
                </div>
              </div>
            )}

            {/* Storage (SSD / HDD) Specs */}
            {product.storageSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Storage Interface &amp; Form</span>
                  <span className="text-[#00ff88] font-bold">{product.storageSpecs.storageType} ({product.storageSpecs.formFactor})</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Capacity</span>
                  <span className="text-ink-primary font-bold">{product.storageSpecs.capacityGB >= 1000 ? `${product.storageSpecs.capacityGB / 1000}TB` : `${product.storageSpecs.capacityGB}GB`}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Sequential R/W Throughput</span>
                  <span className="text-ink-primary font-bold">{product.storageSpecs.sequentialReadMBs.toLocaleString()} / {product.storageSpecs.sequentialWriteMBs.toLocaleString()} MB/S</span>
                </div>
              </div>
            )}

            {/* PSU Specs */}
            {product.psuSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Wattage &amp; Efficiency</span>
                  <span className="text-[#00ff88] font-bold">{product.psuSpecs.wattage}W • {product.psuSpecs.efficiencyRating}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Standard &amp; Modularity</span>
                  <span className="text-ink-primary font-bold">{product.psuSpecs.formFactor} • {product.psuSpecs.modularity} • {product.psuSpecs.atx30Compliant ? 'ATX 3.x / PCIe 5 Ready' : 'Standard ATX'}</span>
                </div>
              </div>
            )}

            {/* Cooler Specs */}
            {product.coolerSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Cooler Architecture</span>
                  <span className="text-[#00ff88] font-bold">{product.coolerSpecs.coolerType} ({product.coolerSpecs.fanSizeMm}mm)</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Max Thermal Dissipation</span>
                  <span className="text-ink-primary font-bold">{product.coolerSpecs.maxTdpDissipationWatts}W TDP</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Socket Compatibility</span>
                  <span className="text-ink-primary font-bold">{product.coolerSpecs.socketSupport.join(', ')}</span>
                </div>
              </div>
            )}

            {/* PC Case Specs */}
            {product.caseSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Chassis Form Factor</span>
                  <span className="text-[#00ff88] font-bold">{product.caseSpecs.formFactor} ({product.caseSpecs.sidePanelMaterial})</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Motherboard Support</span>
                  <span className="text-ink-primary font-bold">{product.caseSpecs.supportedMotherboards.join(', ')}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">GPU / Radiator Clearance</span>
                  <span className="text-ink-primary font-bold">Up To {product.caseSpecs.maxGpuLengthMm}mm GPU • {product.caseSpecs.topRadiatorSupportMm}mm Top Rad</span>
                </div>
              </div>
            )}

            {/* Smartphone Specs */}
            {product.smartphoneSpecs && (
              <div className="space-y-3 text-xs font-mono">
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Series &amp; Release Date</span>
                  <span className="text-ink-primary font-bold">
                    {product.smartphoneSpecs.series} • {product.smartphoneSpecs.launchDateLabel} ({product.smartphoneSpecs.releaseYear})
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Processor / Chipset</span>
                  <span className="text-[#00ff88] font-bold">{product.smartphoneSpecs.chipset}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">CPU Architecture &amp; Cores</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.cpuCores} ({product.smartphoneSpecs.cpuArchitecture})
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">GPU Silicon</span>
                  <span className="text-ink-primary font-bold">{product.smartphoneSpecs.gpu}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-[#38bdf8] font-bold">Display Size &amp; Panel</span>
                  <span className="text-[#38bdf8] font-bold text-right">
                    {product.smartphoneSpecs.displaySizeInches ? `${product.smartphoneSpecs.displaySizeInches}" ` : ''}
                    {product.smartphoneSpecs.displayType}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Resolution, ppi &amp; Refresh Rate</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.resolution}
                    {product.smartphoneSpecs.ppi ? ` • ${product.smartphoneSpecs.ppi} ppi` : ''}
                    {product.smartphoneSpecs.refreshRateHz ? ` • ${product.smartphoneSpecs.refreshRateHz}Hz` : ''}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">RAM &amp; Internal Storage</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.ramOptions.join(' / ')} RAM • {product.smartphoneSpecs.storageOptions.join(' / ')}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Rear Camera Array</span>
                  <span className="text-ink-primary font-bold text-right">{product.smartphoneSpecs.rearCamera}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Front Camera</span>
                  <span className="text-ink-primary font-bold text-right">{product.smartphoneSpecs.frontCamera}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Video Recording</span>
                  <span className="text-ink-primary font-bold text-right">{product.smartphoneSpecs.videoRecording}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-[#00ff88] font-bold">Battery &amp; Wired Charging</span>
                  <span className="text-[#00ff88] font-bold text-right">
                    {product.smartphoneSpecs.batteryNote} • {product.smartphoneSpecs.wiredCharging}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Wireless Charging &amp; Port</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.wirelessCharging} • {product.smartphoneSpecs.connector}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">OS (Launch -&gt; Latest Supported)</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.osAtLaunch} -&gt; {product.smartphoneSpecs.latestSupportedOs}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Dimensions &amp; Weight</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.dimensions}
                    {product.smartphoneSpecs.weightGrams ? ` • ${product.smartphoneSpecs.weightGrams} g` : ' • Weight Not Confirmed'}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Build &amp; IP Resistance</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.ipRating} • {product.smartphoneSpecs.buildMaterials}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Cellular / Wi-Fi / BT / NFC</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.connectivity.cellular} • {product.smartphoneSpecs.connectivity.wifi} • {product.smartphoneSpecs.connectivity.bluetooth} • NFC: {product.smartphoneSpecs.connectivity.nfc}
                  </span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Biometric Security</span>
                  <span className="text-ink-primary font-bold">{product.smartphoneSpecs.biometrics}</span>
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 border-b border-border-subtle">
                  <span className="text-ink-secondary">Launch Price Reference</span>
                  <span className="text-ink-primary font-bold text-right">
                    {product.smartphoneSpecs.launchPriceIndiaINR
                      ? `India ${formatCurrencyINR(product.smartphoneSpecs.launchPriceIndiaINR)} • `
                      : ''}
                    {product.smartphoneSpecs.launchPriceIntl}
                  </span>
                </div>
                <div className="mt-3 p-3.5 rounded-xl liquid-glass border border-purple-500/20 text-[11px] font-sans text-ink-secondary leading-relaxed">
                  <span className="font-mono font-bold text-purple-300 uppercase mr-2">Data Verification Note:</span>
                  {product.smartphoneSpecs.verificationNotes}
                </div>
              </div>
            )}

            {/* Peripheral / Expansion Summary Specs */}
            {!product.cpuSpecs && !product.gpuSpecs && !product.laptopSpecs && !product.smartphoneSpecs && product.specSummaryPairs && product.specSummaryPairs.length > 0 && (
              <div className="space-y-3 text-xs font-mono pt-1">
                {product.specSummaryPairs.map((pair, idx) => (
                  <div key={idx} className="flex flex-wrap items-baseline justify-between gap-1 py-2.5 border-b border-border-subtle">
                    <span className="text-ink-secondary">{pair.label}</span>
                    <span className="text-ink-primary font-bold">{pair.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Beginner-friendly explanation of technical specifications for CPUs */}
          {product.cpuSpecs && (
            <div className="p-5 md:p-6 rounded-2xl liquid-glass-card space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
                <HelpCircle className="w-4 h-4 text-[#38bdf8]" />
                <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-primary">
                  CPU Silicon Fundamentals: Plain English Guide
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-ink-secondary">
                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                    <span>P-Cores Vs E-Cores (Hybrid Architecture)</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    Performance Cores (P-Cores) Handle Demanding Foreground Tasks Like Gaming And Compilation At Maximum Clock Speed. Efficiency Cores (E-Cores) Handle Background Processes And Parallel Render Loops Using Minimal Power.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                    <span>L3 Cache &amp; 3D V-Cache</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    Ultra-Low Latency Memory On The Silicon Die Next To Compute Cores. Large L3 Pools (E.g. 96MB 3D V-Cache) Prevent Cache Misses During Gaming Loops, Smoothing 1% Low Frame Times Dramatically.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>TDP, Base Power &amp; Max Turbo Power (PL2)</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    Base Power (PBP) Is Sustained Thermal Consumption Under Standard Load. Max Turbo Power (MTP) Allows Bursts Up To 253W On Desktop Or 157W On Mobile HX Chips For Rapid Heavy Compute Bursts.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>NPU TOPS (Neural Processing Units)</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    Dedicated Hardware Accelerators For Local AI Workloads (Like Microsoft Copilot+, Background Blur, And Speech Translation). Chips With 40+ TOPS Run Local LLMs And Diffusion Models With Minimal Battery Drain.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Beginner-friendly explanation of technical specifications for GPUs */}
          {product.gpuSpecs && (
            <div className="p-5 md:p-6 rounded-2xl liquid-glass-card space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
                <HelpCircle className="w-4 h-4 text-[#00ff88]" />
                <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-primary">
                  Silicon Fundamentals: Plain English Guide
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-ink-secondary">
                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
                    <span>VRAM (Video Memory)</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    Dedicated Ultra-Fast Memory On The Graphics Card Holding Game Textures, 3D Geometry Buffers, And AI Model Weights. Insufficient VRAM Causes Severe Stuttering When Exceeding Budget At 1440p Or 4K.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#38bdf8]" />
                    <span>Memory Bandwidth (GB/S)</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    The Highway Throughput Speed Between The GPU Processor And VRAM. Calculated From Bus Width And Clock Speed; Wide Buses (256-Bit Or 384-Bit) Prevent Bottlenecks During High-Resolution Ray Tracing.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    <span>TGP (Total Graphics Power)</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    The Exact Electrical Power Allocated To The GPU. On Laptops, OEMs Configure TGP Between 35W And 140W For The Exact Same GPU, Causing Up To 35% Performance Variance In Identical Model Names.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl liquid-glass space-y-1">
                  <div className="font-mono font-bold text-ink-primary text-xs flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                    <span>Compute Cores &amp; RT/Tensor</span>
                  </div>
                  <p className="leading-relaxed text-[11px]">
                    CUDA Cores Or Stream Processors Crunch Parallel 3D Graphics Calculations. Specialized RT Cores Calculate Realistic Light Rays, While Tensor Cores Accelerate AI Upscaling Like DLSS And FSR.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Benchmark Scores */}
          {[
            product.benchmarks.cpuMark,
            product.benchmarks.threadMark,
            product.benchmarks.geekbench6SingleCore,
            product.benchmarks.geekbench6MultiCore,
            product.benchmarks.cinebenchR23SingleCore,
            product.benchmarks.cinebenchR23MultiCore,
            product.benchmarks.timeSpyGraphicsScore,
            product.benchmarks.blenderCyclesScore,
            product.benchmarks.gaming1080pUltraAvgFPS,
            product.benchmarks.gaming1440pUltraAvgFPS,
            product.benchmarks.gaming4kUltraAvgFPS,
          ].some((s) => typeof s === 'number') && (
          <div className="p-5 md:p-6 rounded-2xl liquid-glass-card relative overflow-hidden">
            <HardwareScanLine direction="vertical" color="cyan" duration={5} opacity={0.3} />
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-primary pb-4 border-b border-border-subtle mb-4 flex items-center justify-between relative z-10">
              <span>Verified Benchmark Telemetry</span>
              <span className="text-[10px] font-normal text-ink-muted">Lab Standards</span>
            </h2>
            <div className="space-y-4 relative z-10">
              {[
                { label: 'PassMark CPU Mark (Multi-Core)', score: product.benchmarks.cpuMark, max: 70000, color: 'cyan' as const },
                { label: 'PassMark Single-Thread Mark', score: product.benchmarks.threadMark, max: 5000, color: 'cyan' as const },
                { label: 'Geekbench 6 Single-Core', score: product.benchmarks.geekbench6SingleCore, max: 3500, color: 'green' as const },
                { label: 'Geekbench 6 Multi-Core', score: product.benchmarks.geekbench6MultiCore, max: 25000, color: 'green' as const },
                { label: 'Cinebench R23 Single-Core', score: product.benchmarks.cinebenchR23SingleCore, max: 2500, color: 'cyan' as const },
                { label: 'Cinebench R23 Multi-Core', score: product.benchmarks.cinebenchR23MultiCore, max: 45000, color: 'cyan' as const },
                { label: '3DMark Time Spy Graphics', score: product.benchmarks.timeSpyGraphicsScore, max: 40000, color: 'green' as const },
                { label: 'Blender Cycles Score', score: product.benchmarks.blenderCyclesScore, max: 6000, color: 'amber' as const },
                { label: '1080p Ultra Gaming (Avg fps)', score: product.benchmarks.gaming1080pUltraAvgFPS, max: 260, color: 'green' as const },
                { label: '1440p Ultra Gaming (Avg fps)', score: product.benchmarks.gaming1440pUltraAvgFPS, max: 200, color: 'green' as const },
                { label: '4K Ultra Gaming (Avg fps)', score: product.benchmarks.gaming4kUltraAvgFPS, max: 150, color: 'green' as const },
              ]
                .filter((b): b is { label: string; score: number; max: number; color: 'green' | 'cyan' | 'amber' } => typeof b.score === 'number')
                .map((bench, idx) => (
                  <BenchmarkBar
                    key={bench.label}
                    label={bench.label}
                    score={bench.score}
                    max={bench.max}
                    color={bench.color}
                    delay={idx * 0.06}
                  />
                ))}
              {product.benchmarks.testConfigurationNotes && (
                <div className="text-[10px] font-mono text-ink-muted pt-2 border-t border-border-subtle">
                  Configuration: {product.benchmarks.testConfigurationNotes}
                </div>
              )}
            </div>
          </div>
          )}
        </div>

        {/* Right: Price History Chart & Indian Retailers */}
        <div className="lg:col-span-5 space-y-6">
          {product.priceHistory && product.priceHistory.length > 0 && (
          <div className="p-5 md:p-6 rounded-2xl liquid-glass-card">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-primary pb-4 border-b border-border-subtle mb-4">
              Indian Retail Price History (180-Day)
            </h2>
            <ChartReveal delay={0.06}>
              <PriceChartLazy
                data={product.priceHistory}
                title={`${product.name} — Price History`}
                msrpINR={product.msrpINR}
                estimatedMinINR={product.estimatedPriceMinINR}
                estimatedMaxINR={product.estimatedPriceMaxINR}
              />
            </ChartReveal>
          </div>
          )}

          {/* Verified Retailers Availability */}
          <div className="p-5 md:p-6 rounded-2xl liquid-glass-card space-y-3">
            <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-ink-primary pb-3 border-b border-border-subtle">
              Verified Indian Retailers &amp; Market Reference
            </h2>
            {product.retailerPrices.length === 0 ? (
              <div className="p-3.5 rounded-2xl liquid-glass border border-amber-500/20 text-xs font-sans text-ink-secondary leading-relaxed">
                Indicative India-Market Estimate Band Based On Regional Channel Positioning And Model Configuration. Exact Configuration, Seller, GST Invoice, And Warranty May Vary — Confirm Live SKU Quotes Before Ordering.
              </div>
            ) : (
            <div className="space-y-2.5">
              {product.retailerPrices.map((ret, i) => (
                <a
                  key={i}
                  href={ret.productUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3.5 rounded-2xl liquid-glass hover:border-[#00ff88]/50 flex items-center justify-between group transition-all"
                >
                  <div>
                    <div className="font-mono font-bold text-xs text-ink-primary group-hover:text-[#00ff88] flex items-center gap-1.5 transition-colors">
                      <span>{ret.retailerName}</span>
                      <ExternalLink className="w-3 h-3 text-ink-muted group-hover:text-[#00ff88]" />
                    </div>
                    <div className="text-[10px] font-mono text-ink-muted mt-0.5">
                      {ret.inStock ? (
                        <span className="text-[#00ff88]">● In Stock</span>
                      ) : (
                        <span className="text-red-400">Out Of Stock</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-mono font-bold text-ink-primary">
                      {formatCurrencyINR(ret.priceINR)}
                    </div>
                  </div>
                </a>
              ))}
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Alternative Products In Category */}
      {alternatives.length > 0 && (
        <div className="pt-8 border-t border-border-subtle">
          <h2 className="text-lg font-sans font-bold text-ink-primary mb-6">
            Alternative Silicon &amp; Direct Competitors
          </h2>
          <StaggerContainer staggerDelay={0.06} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {alternatives.map(alt => (
              <StaggerItem key={alt.id}>
                <GlassCard
                  interactiveGlare
                  hoverLift
                  className="p-5 flex flex-col justify-between h-full"
                >
                  <div>
                    <span className="text-[10px] font-mono text-ink-muted uppercase">{alt.category}</span>
                    <Link href={`/product/${alt.slug}`} className="block py-1 min-h-[36px] flex items-center">
                      <h3 className="font-sans font-bold text-sm text-ink-primary hover:text-[#00ff88] transition-colors mt-1">
                        {alt.name}
                      </h3>
                    </Link>
                    <p className="text-xs font-sans text-ink-secondary mt-2 line-clamp-2">
                      {alt.shortSummary}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-border-subtle flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono text-ink-muted uppercase tracking-wider">Estimated Market Price</div>
                      <div className="text-sm font-mono font-bold text-ink-primary tabular-nums truncate">
                        {formatProductPriceRangeINR(alt)}
                      </div>
                    </div>
                    <Link
                      href={`/product/${alt.slug}`}
                      className="px-3 py-1.5 min-h-[36px] rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-xs font-mono text-[#00ff88] flex items-center gap-1.5 transition-all"
                    >
                      <span>View Specs</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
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
