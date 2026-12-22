import React from 'react';
import Link from 'next/link';
import { 
  Cpu, 
  CircuitBoard, 
  Laptop, 
  Smartphone,
  ArrowRight, 
  Sparkles, 
  Zap, 
  Layers, 
  Activity, 
  ShieldCheck, 
  Gauge, 
  Flame,
  SlidersHorizontal
} from 'lucide-react';
import { PageHeader } from '@/components/design-system';
import { GlassCard } from '@/components/glass';
import { StaggerContainer, StaggerItem } from '@/components/animation';
import { HardwareRepository } from '@/lib/repository';

export const metadata = {
  title: 'Hardware Comparator Hub | HOTWARE',
  description: 'Side-By-Side Architectural And Benchmark Comparison For CPUs, Discrete GPUs, Laptops, And Smartphones.'
};

const cpuCount = HardwareRepository.getCPUs().length;
const gpuCount = HardwareRepository.getGPUs().length;
const laptopCount = HardwareRepository.getLaptops().length;
const smartphoneCount = HardwareRepository.getSmartphones().length;

const COMPARATOR_DOMAINS = [
  {
    title: 'CPU Comparator',
    badge: 'Intel • AMD',
    accent: '#38bdf8',
    icon: Cpu,
    href: '/compare/cpu',
    catalogCount: `${cpuCount.toLocaleString()} Verified Processors`,
    description: 'Side-By-Side Architectural Telemetry Covering Intel Core (i3/i5/i7/i9, Core Ultra) And AMD Ryzen (3/5/7/9, X3D).',
    metrics: [
      { name: 'P/E Core Topology', icon: Layers },
      { name: '3D V-Cache Hierarchy', icon: Zap },
      { name: 'Single & Multi IPC', icon: Activity },
      { name: '45+ TOPS NPU Acceleration', icon: Sparkles },
      { name: 'PassMark & Cinebench R23', icon: Gauge },
    ]
  },
  {
    title: 'GPU Comparator',
    badge: 'NVIDIA RTX • AMD Radeon',
    accent: '#00ff88',
    icon: CircuitBoard,
    href: '/compare/gpu',
    catalogCount: `${gpuCount.toLocaleString()} Discrete & Mobile GPUs`,
    description: 'Discrete Desktop PCIe Add-In Cards Vs Mobile Laptop GPUs Across NVIDIA GeForce RTX/GTX And AMD Radeon RX.',
    metrics: [
      { name: 'VRAM Buffer & Bus Width', icon: Layers },
      { name: 'Configured TGP Limits', icon: Zap },
      { name: 'CUDA & Stream Processors', icon: Activity },
      { name: 'Ray Tracing & Tensor Cores', icon: Flame },
      { name: 'DLSS 3.7 vs FSR 3.1 Scaling', icon: Gauge },
    ]
  },
  {
    title: 'Laptop Comparator',
    badge: 'Gaming & Creator Laptops',
    accent: '#f59e0b',
    icon: Laptop,
    href: '/compare/laptop',
    catalogCount: `${laptopCount.toLocaleString()} Verified Configurations`,
    description: 'Complete Mobile Systems Compared Across True Configured OEM TGP Limits, Calibrated OLED/IPS Displays, And Vapor Chamber Thermals.',
    metrics: [
      { name: 'Chassis TGP Limits (35W–140W)', icon: Zap },
      { name: 'Display Color Gamut & Hz', icon: Activity },
      { name: 'Vapor Chamber Thermals', icon: Flame },
      { name: 'Battery Whr & Portability', icon: Layers },
      { name: 'RAM & NVMe Upgradability', icon: ShieldCheck },
    ]
  },
  {
    title: 'Mobile Phone Comparator',
    badge: 'iPhone • Android',
    accent: '#a855f7',
    icon: Smartphone,
    href: '/compare/smartphone',
    catalogCount: `${smartphoneCount.toLocaleString()} Verified Smartphones`,
    description: 'Complete Apple iPhone Generation History (2007–2026) And India Android Flagships Across SoCs, Displays, Cameras, Charging, And IP Ratings.',
    popular: [
      { label: 'iPhone 18 Pro Vs Galaxy S26 Ultra', href: '/compare/smartphone?left=apple-iphone-18-pro&right=samsung-galaxy-s26-ultra-5g', meta: 'A20 Pro Vs SD 8 Elite Gen 5' },
      { label: 'OnePlus 13 5G Vs iQOO 13 5G', href: '/compare/smartphone?left=oneplus-13-5g&right=iqoo-13-5g', meta: 'Snapdragon 8 Elite India Battle' }
    ],
    metrics: [
      { name: 'SoC Architecture, CPU & GPU', icon: Cpu },
      { name: 'OLED/LTPO Size, PPI & Hz', icon: Activity },
      { name: 'Camera Array & Video Caps', icon: ShieldCheck },
      { name: 'Battery mAh, Wired & MagSafe', icon: Zap },
      { name: 'India Launch & Market Est.', icon: Gauge },
    ]
  }
];

export default function CompareHubPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-8 sm:space-y-12">
      {/* Header */}
      <PageHeader
        kicker="PRECISION HARDWARE COMPARATOR HUB"
        badge="4 COMPARATOR DOMAINS"
        badgeVariant="green"
        title="Precision Silicon & System Comparison"
        description="Select A Domain To Launch Side-By-Side Matrices Across Architectures, Power Envelopes, And Laboratory Benchmarks."
      />

      {/* Domain Cards Grid with Rich Telemetry Content */}
      <StaggerContainer staggerDelay={0.06} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {COMPARATOR_DOMAINS.map((t) => {
          const Icon = t.icon;
          return (
            <StaggerItem key={t.href}>
              <GlassCard
                elevated
                className="rounded-3xl border border-border-glass-bright p-6 flex flex-col justify-between group hover:border-[#00ff88]/40 transition-all shadow-glass-md h-full"
              >
                <div className="space-y-4">
                  {/* Top Bar: Icon + Badge */}
                  <div className="flex items-center justify-between">
                    <div 
                      className="w-12 h-12 rounded-2xl liquid-glass-pill flex items-center justify-center border border-white/15 group-hover:scale-105 transition-transform"
                      style={{ color: t.accent }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="px-3 py-1 rounded-full liquid-glass-pill text-[10px] font-mono uppercase text-ink-secondary border border-border-glass">
                      {t.badge}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <div>
                    <h2 className="text-xl font-sans font-bold text-ink-primary group-hover:text-[#00ff88] transition-colors">
                      {t.title}
                    </h2>
                    <p className="text-xs font-sans text-ink-secondary leading-relaxed mt-1.5">
                      {t.description}
                    </p>
                  </div>

                  {/* Evaluated Metric Matrix Pills */}
                  <div className="pt-2">
                    <div className="text-[10px] font-mono text-ink-muted uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3 h-3 text-[#00ff88]" />
                      <span>Evaluated Parameters</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {t.metrics.map((m, idx) => {
                        const MetricIcon = m.icon;
                        return (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg liquid-glass-pill text-[10px] font-mono text-ink-secondary border border-border-glass"
                          >
                            <MetricIcon className="w-3 h-3 text-[#00ff88] shrink-0" />
                            <span className="truncate">{m.name}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-4 mt-5 border-t border-border-subtle flex items-center justify-between">
                  <span className="text-xs font-mono text-ink-muted">
                    {t.catalogCount}
                  </span>

                  <Link
                    href={t.href}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-transparent hover:border-[#00ff88]/45 hover:shadow-[0_0_16px_rgba(0,255,136,0.24)] text-xs font-sans font-semibold text-[#00ff88] transition-all cursor-pointer group/btn whitespace-nowrap shrink-0"
                  >
                    <span>Launch Domain</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </GlassCard>
            </StaggerItem>
          );
        })}
      </StaggerContainer>
    </div>
  );
}
