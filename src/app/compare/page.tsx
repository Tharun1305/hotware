import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Cpu,
  CircuitBoard,
  Laptop,
  ArrowRight,
  Smartphone,
} from 'lucide-react';
import { HardwareRepository } from '@/lib/repository';
import { PageHeader, GlassCard } from '@/components/design-system';

export const metadata: Metadata = {
  title: 'Comparator | HOTWARE',
  description: 'Compare CPUs, GPUs, Laptops, And Smartphones Side By Side.',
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
    catalogCount: `${cpuCount.toLocaleString()} CPUs`,
    description: 'Cores, Clocks, Cache, And Benchmarks.',
  },
  {
    title: 'GPU Comparator',
    badge: 'NVIDIA • AMD',
    accent: '#00ff88',
    icon: CircuitBoard,
    href: '/compare/gpu',
    catalogCount: `${gpuCount.toLocaleString()} GPUs`,
    description: 'VRAM, TGP, And Graphics Scores.',
  },
  {
    title: 'Laptop Comparator',
    badge: 'Gaming • Creator',
    accent: '#f59e0b',
    icon: Laptop,
    href: '/compare/laptop',
    catalogCount: `${laptopCount.toLocaleString()} Laptops`,
    description: 'CPU, GPU TGP, Display, And Battery.',
  },
  {
    title: 'Mobile Phone Comparator',
    badge: 'iPhone • Android',
    accent: '#a855f7',
    icon: Smartphone,
    href: '/compare/smartphone',
    catalogCount: `${smartphoneCount.toLocaleString()} Phones`,
    description: 'Chipset, Display, Cameras, And Battery.',
  },
];

export default function CompareHubPage() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8">
      <PageHeader
        title="Comparator"
        description="Compare CPUs, GPUs, Laptops, And Phones Side By Side."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {COMPARATOR_DOMAINS.map((t) => {
          const Icon = t.icon;
          return (
            <GlassCard
              key={t.href}
              elevated
              className="rounded-2xl border border-border-glass-bright p-5 sm:p-6 flex flex-col justify-between group hover:border-[#00ff88]/40 transition-colors shadow-glass-sm h-full"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="w-11 h-11 rounded-2xl liquid-glass-pill flex items-center justify-center border border-border-glass"
                    style={{ color: t.accent }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="px-3 py-1 rounded-full liquid-glass-pill text-[10px] font-mono text-ink-secondary border border-border-glass whitespace-nowrap">
                    {t.badge}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-sans font-bold text-ink-primary group-hover:text-signal-green transition-colors">
                    {t.title}
                  </h2>
                  <p className="text-xs sm:text-sm font-sans text-ink-secondary mt-1">
                    {t.description}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-5 border-t border-border-subtle flex items-center justify-between gap-3">
                <span className="text-xs font-mono text-ink-muted tabular-nums">
                  {t.catalogCount}
                </span>

                <Link
                  href={t.href}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#00ff88]/10 hover:bg-[#00ff88]/20 border border-[#00ff88]/30 text-xs font-sans font-semibold text-signal-green transition-colors cursor-pointer group/btn whitespace-nowrap shrink-0"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
