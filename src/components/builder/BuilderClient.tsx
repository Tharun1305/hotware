'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Cpu,
  CircuitBoard,
  HardDrive,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Zap,
  Plus,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ProductComplete } from '@/types/hardware';
import { formatPriceRangeINR, formatProductPriceRangeINR } from '@/lib/formatters';
import { resolveProductPriceBounds } from '@/lib/priceRange';
import { UniversalSearchBar } from '@/components/search/UniversalSearchBar';
import { useComparison } from '@/context/ComparisonContext';
import { ProgressBar } from '@/components/ui/loading/ProgressBar';
import { toast } from '@/components/ui/loading/Toast';
import { SearchableProductSelect, SearchableProductItem } from '@/components/ui/SearchableProductSelect';
import { PageHeader } from '@/components/design-system';
import { ScrollReveal, StaggerContainer, StaggerItem, AnimatedCounter } from '@/components/animation';

export function BuilderClient({
  initialCpus,
  initialGpus,
  rams,
  ssds,
}: {
  initialCpus: ProductComplete[];
  initialGpus: ProductComplete[];
  rams: ProductComplete[];
  ssds: ProductComplete[];
}) {
  const [cpuPool, setCpuPool] = useState<ProductComplete[]>(initialCpus);
  const [gpuPool, setGpuPool] = useState<ProductComplete[]>(initialGpus);
  const { addProduct } = useComparison();

  const [selectedCpuId, setSelectedCpuId] = useState<string>(initialCpus[0]?.id || '');
  const [selectedGpuId, setSelectedGpuId] = useState<string>(initialGpus[0]?.id || '');
  const [selectedRamId, setSelectedRamId] = useState<string>(rams[0]?.id || '');
  const [selectedSsdId, setSelectedSsdId] = useState<string>(ssds[0]?.id || '');
  const [psuWattage, setPsuWattage] = useState<number>(750);

  const selectedCpu = useMemo(() => cpuPool.find((p) => p.id === selectedCpuId), [cpuPool, selectedCpuId]);
  const selectedGpu = useMemo(() => gpuPool.find((p) => p.id === selectedGpuId), [gpuPool, selectedGpuId]);
  const selectedRam = useMemo(() => rams.find((p) => p.id === selectedRamId), [rams, selectedRamId]);
  const selectedSsd = useMemo(() => ssds.find((p) => p.id === selectedSsdId), [ssds, selectedSsdId]);

  const toCpuOption = (c: ProductComplete): SearchableProductItem => ({
    id: c.id,
    name: c.name,
    category: c.category,
    modelNumber: c.modelNumber,
    currentLowestPriceINR: c.currentLowestPriceINR,
    estimatedPriceMinINR: c.estimatedPriceMinINR,
    estimatedPriceMaxINR: c.estimatedPriceMaxINR,
    specsHighlight: c.cpuSpecs
      ? `${c.cpuSpecs.socket || 'LGA'} • ${c.cpuSpecs.basePowerTDPWatts}W TDP (${c.cpuSpecs.totalCores}C/${c.cpuSpecs.threads}T)`
      : undefined,
    tags: c.tags,
    generation: c.cpuSpecs?.productFamily || c.cpuSpecs?.architecture,
    brand: c.brandId,
  });

  const toGpuOption = (g: ProductComplete): SearchableProductItem => ({
    id: g.id,
    name: g.name,
    category: g.category,
    modelNumber: g.modelNumber,
    currentLowestPriceINR: g.currentLowestPriceINR,
    estimatedPriceMinINR: g.estimatedPriceMinINR,
    estimatedPriceMaxINR: g.estimatedPriceMaxINR,
    specsHighlight: g.gpuSpecs
      ? `${g.gpuSpecs.vramGB}GB ${g.gpuSpecs.vramType} • ${g.gpuSpecs.tgpWatts.typical}W TGP`
      : undefined,
    tags: g.tags,
    generation: g.gpuSpecs?.architecture,
    brand: g.brandId,
  });

  const searchRemoteCpus = useCallback(async (q: string) => {
    const res = await fetch(
      `/api/products?category=desktop-cpus&q=${encodeURIComponent(q)}&sort=benchmark-cpu&limit=30`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const list = (data.products || []) as ProductComplete[];
    if (list.length > 0) {
      setCpuPool((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        const additions = list.filter((x) => !seen.has(x.id));
        return additions.length ? [...prev, ...additions] : prev;
      });
    }
    return list.map(toCpuOption);
  }, []);

  const searchRemoteGpus = useCallback(async (q: string) => {
    const res = await fetch(
      `/api/products?category=desktop-gpus&q=${encodeURIComponent(q)}&sort=price-desc&limit=30`
    );
    if (!res.ok) return [];
    const data = await res.json();
    const list = (data.products || []) as ProductComplete[];
    if (list.length > 0) {
      setGpuPool((prev) => {
        const seen = new Set(prev.map((x) => x.id));
        const additions = list.filter((x) => !seen.has(x.id));
        return additions.length ? [...prev, ...additions] : prev;
      });
    }
    return list.map(toGpuOption);
  }, []);

  const analysis = useMemo(() => {
    const warnings: string[] = [];
    const notes: string[] = [];

    const cpuWatts = selectedCpu?.cpuSpecs?.maxTurboPowerWatts || selectedCpu?.cpuSpecs?.basePowerTDPWatts || 100;
    const gpuWatts = selectedGpu?.gpuSpecs?.tgpWatts.typical || 200;
    const motherboardAndFansWatts = 65;
    const ramAndStorageWatts = 25;
    const totalEstimatedDrawWatts = cpuWatts + gpuWatts + motherboardAndFansWatts + ramAndStorageWatts;
    const recommendedPsuWatts = Math.ceil((totalEstimatedDrawWatts * 1.35) / 50) * 50;

    if (psuWattage < totalEstimatedDrawWatts) {
      warnings.push(`CRITICAL POWER DEFICIT: Configured PSU (${psuWattage}W) is lower than peak system draw (~${totalEstimatedDrawWatts}W). Instant shutdowns under load will occur.`);
    } else if (psuWattage < recommendedPsuWatts) {
      warnings.push(`INSUFFICIENT POWER HEADROOM: Estimated peak load is ${totalEstimatedDrawWatts}W. We recommend at least a ${recommendedPsuWatts}W PSU for 35% electrical transient spike protection.`);
    } else {
      notes.push(`PSU HEADROOM OPTIMAL: Selected ${psuWattage}W PSU provides sufficient headroom over the ~${totalEstimatedDrawWatts}W peak transient envelope.`);
    }

    if (cpuWatts > 200) {
      warnings.push(`HIGH THERMAL DISSIPATION: ${selectedCpu?.name} reaches ${cpuWatts}W peak power. Requires at least a 280mm or 360mm AIO liquid cooler or flagship dual-tower air cooler.`);
    }

    if (selectedCpu?.cpuSpecs?.socket === 'AM5' && selectedRam?.name.includes('DDR4')) {
      warnings.push(`INCOMPATIBLE MEMORY: AMD AM5 processors require DDR5 memory exclusively. DDR4 will not physically fit or work.`);
    } else if (selectedCpu?.cpuSpecs?.socket === 'AM5') {
      notes.push(`SOCKET & MEMORY COMPATIBLE: AM5 processor paired with DDR5 memory support.`);
    }

    const parts = [selectedCpu, selectedGpu, selectedRam, selectedSsd].filter(Boolean) as ProductComplete[];
    const totalMinPrice = parts.reduce((sum, part) => sum + resolveProductPriceBounds(part).min, 0);
    const totalMaxPrice = parts.reduce((sum, part) => sum + resolveProductPriceBounds(part).max, 0);
    const totalPrice = parts.reduce((sum, part) => sum + (part.currentLowestPriceINR || 0), 0);

    return {
      totalEstimatedDrawWatts,
      recommendedPsuWatts,
      warnings,
      notes,
      totalPrice,
      totalMinPrice,
      totalMaxPrice,
    };
  }, [selectedCpu, selectedGpu, selectedRam, selectedSsd, psuWattage]);

  const handleDockParts = () => {
    let addedCount = 0;
    if (selectedCpu && addProduct(selectedCpu)) addedCount++;
    if (selectedGpu && addProduct(selectedGpu)) addedCount++;
    if (addedCount > 0) {
      toast.success('Components docked', `Added ${addedCount} part(s) to comparison dock.`);
    } else {
      toast.info('Already in comparison dock', 'Selected parts are already docked.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      <PageHeader
        kicker="RIG COMPATIBILITY & POWER ENVELOPE"
        badge="REAL-TIME TELEMETRY"
        badgeVariant="green"
        title="Custom PC Builder & Power Auditor"
        description="Verify Component Compatibility, Electrical Headroom Against GPU Transient Spikes, And Total Build Cost."
        searchBar={<UniversalSearchBar placeholder="Search Parts For Your Custom Configuration..." />}
      />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
        <div className="lg:col-span-7 min-w-0">
          <StaggerContainer staggerDelay={0.06} className="space-y-4">
            <StaggerItem>
              <div className="p-5 rounded-2xl liquid-glass border border-border-glass space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-ink-primary font-bold">
                    <Cpu className="w-4 h-4 text-[#38bdf8]" />
                    CENTRAL PROCESSOR (CPU)
                  </span>
                  <span className="text-[#00ff88] font-bold tabular-nums" title="Estimated Market Price">
                    {selectedCpu ? formatProductPriceRangeINR(selectedCpu) : '₹0'}
                  </span>
                </div>
                <SearchableProductSelect
                  value={selectedCpuId}
                  onChange={(id) => setSelectedCpuId(id)}
                  options={cpuPool.map(toCpuOption)}
                  onRemoteSearch={searchRemoteCpus}
                  placeholder="Search Or Pick CPU..."
                  accentColor="cyan"
                  maxInitialOptions={6}
                />
                {selectedCpu && (
                  <div className="flex items-center gap-3 text-[11px] font-mono text-ink-secondary">
                    <span>Socket: {selectedCpu.cpuSpecs?.socket}</span>
                    <span>•</span>
                    <span>
                      TDP: {selectedCpu.cpuSpecs?.basePowerTDPWatts}W (Peak:{' '}
                      {selectedCpu.cpuSpecs?.maxTurboPowerWatts || selectedCpu.cpuSpecs?.basePowerTDPWatts}W)
                    </span>
                  </div>
                )}
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="p-5 rounded-2xl liquid-glass border border-border-glass space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-ink-primary font-bold">
                    <CircuitBoard className="w-4 h-4 text-[#00ff88]" />
                    GRAPHICS SILICON (GPU)
                  </span>
                  <span className="text-[#00ff88] font-bold tabular-nums" title="Estimated Market Price">
                    {selectedGpu ? formatProductPriceRangeINR(selectedGpu) : '₹0'}
                  </span>
                </div>
                <SearchableProductSelect
                  value={selectedGpuId}
                  onChange={(id) => setSelectedGpuId(id)}
                  options={gpuPool.map(toGpuOption)}
                  onRemoteSearch={searchRemoteGpus}
                  placeholder="Search Or Pick GPU..."
                  accentColor="green"
                  maxInitialOptions={6}
                />
                {selectedGpu && (
                  <div className="flex items-center gap-3 text-[11px] font-mono text-ink-secondary">
                    <span>Power: {selectedGpu.gpuSpecs?.tgpWatts.typical}W TGP</span>
                    <span>•</span>
                    <span>VRAM: {selectedGpu.gpuSpecs?.vramGB}GB</span>
                  </div>
                )}
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="p-5 rounded-2xl liquid-glass border border-border-glass space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-ink-primary font-bold">
                    <Layers className="w-4 h-4 text-[#f59e0b]" />
                    SYSTEM MEMORY (RAM)
                  </span>
                  <span className="text-[#00ff88] font-bold tabular-nums" title="Estimated Market Price">
                    {selectedRam ? formatProductPriceRangeINR(selectedRam) : '₹0'}
                  </span>
                </div>
                <SearchableProductSelect
                  value={selectedRamId}
                  onChange={(id) => setSelectedRamId(id)}
                  options={rams.map((r) => ({
                    id: r.id,
                    name: r.name,
                    category: r.category,
                    modelNumber: r.modelNumber,
                    currentLowestPriceINR: r.currentLowestPriceINR,
                    estimatedPriceMinINR: r.estimatedPriceMinINR,
                    estimatedPriceMaxINR: r.estimatedPriceMaxINR,
                    specsHighlight: r.shortSummary,
                  }))}
                  placeholder="Search Or Pick RAM..."
                  accentColor="amber"
                  maxInitialOptions={6}
                />
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="p-5 rounded-2xl liquid-glass border border-border-glass space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-ink-primary font-bold">
                    <HardDrive className="w-4 h-4 text-[#38bdf8]" />
                    SOLID STATE STORAGE (NVMe SSD)
                  </span>
                  <span className="text-[#00ff88] font-bold tabular-nums" title="Estimated Market Price">
                    {selectedSsd ? formatProductPriceRangeINR(selectedSsd) : '₹0'}
                  </span>
                </div>
                <SearchableProductSelect
                  value={selectedSsdId}
                  onChange={(id) => setSelectedSsdId(id)}
                  options={ssds.map((s) => ({
                    id: s.id,
                    name: s.name,
                    category: s.category,
                    modelNumber: s.modelNumber,
                    currentLowestPriceINR: s.currentLowestPriceINR,
                    estimatedPriceMinINR: s.estimatedPriceMinINR,
                    estimatedPriceMaxINR: s.estimatedPriceMaxINR,
                    specsHighlight: s.shortSummary,
                  }))}
                  placeholder="Search Or Pick SSD..."
                  accentColor="cyan"
                  maxInitialOptions={6}
                />
              </div>
            </StaggerItem>

            <StaggerItem>
              <div className="p-5 rounded-2xl liquid-glass border border-border-glass space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="flex items-center gap-2 text-ink-primary font-bold">
                    <Zap className="w-4 h-4 text-amber-400" />
                    POWER SUPPLY UNIT CAPACITY (PSU)
                  </span>
                  <span className="text-[#00ff88] font-bold">{psuWattage}W 80-PLUS</span>
                </div>
                <div className="py-1">
                  <input
                    type="range"
                    min="450"
                    max="1300"
                    step="50"
                    value={psuWattage}
                    onChange={(e) => setPsuWattage(Number(e.target.value))}
                    className="w-full accent-[#00ff88] bg-surface/50 h-3 py-2 cursor-pointer touch-pan-x"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-ink-muted">
                  <span>450W</span>
                  <span>650W</span>
                  <span>750W (Standard)</span>
                  <span>850W</span>
                  <span>1000W+</span>
                </div>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </div>

        <div className="lg:col-span-5 min-w-0">
          <ScrollReveal direction="right" distance={16} className="space-y-4">
            <div className="relative overflow-hidden p-5 sm:p-6 rounded-2xl liquid-glass-elevated border border-border-glass-bright shadow-glass-sm space-y-5 min-w-0">
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none z-10" />

              <div className="flex items-center justify-between pb-3 border-b border-border-subtle text-xs font-mono">
                <span className="text-[#00ff88] font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  COMPATIBILITY VERDICT
                </span>
                <span className="text-ink-muted">REAL-TIME</span>
              </div>

              <div>
                <div className="text-[10px] font-mono text-ink-secondary uppercase">
                  Estimated Market Price • Core Rig Outlay
                </div>
                <div className="text-2xl sm:text-3xl font-mono font-bold text-[#00ff88] mt-1 tabular-nums">
                  {formatPriceRangeINR(analysis.totalMinPrice, analysis.totalMaxPrice)}
                </div>
                <div className="text-[11px] font-mono text-ink-muted mt-1">
                  Aggregated Estimated Indian Market Ranges (Incl. GST)
                </div>
              </div>

              <div className="p-4 rounded-2xl liquid-glass border border-border-glass space-y-3 text-xs font-mono">
                <div className="flex justify-between text-ink-secondary">
                  <span>Peak Estimated Load:</span>
                  <span className="text-ink-primary font-bold">
                    ~<AnimatedCounter value={analysis.totalEstimatedDrawWatts} /> Watts
                  </span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Recommended PSU Rating:</span>
                  <span className="text-[#00ff88] font-bold">
                    <AnimatedCounter value={analysis.recommendedPsuWatts} /> Watts
                  </span>
                </div>
                <div className="flex justify-between text-ink-secondary">
                  <span>Selected PSU Buffer:</span>
                  <span
                    className={
                      psuWattage >= analysis.recommendedPsuWatts ? 'text-[#00ff88] font-bold' : 'text-amber-400 font-bold'
                    }
                  >
                    {psuWattage - analysis.totalEstimatedDrawWatts > 0
                      ? `+${psuWattage - analysis.totalEstimatedDrawWatts}W`
                      : `${psuWattage - analysis.totalEstimatedDrawWatts}W`}
                  </span>
                </div>

                <div className="pt-2 border-t border-border-subtle">
                  <ProgressBar
                    value={(analysis.totalEstimatedDrawWatts / psuWattage) * 100}
                    label={`PSU Capacity Utilization (${Math.round((analysis.totalEstimatedDrawWatts / psuWattage) * 100)}%)`}
                    color={
                      analysis.totalEstimatedDrawWatts / psuWattage > 0.9
                        ? 'amber'
                        : analysis.totalEstimatedDrawWatts / psuWattage > 0.75
                        ? 'blue'
                        : 'green'
                    }
                    size="md"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {analysis.warnings.map((warn, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-mono flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{warn}</span>
                  </div>
                ))}

                {analysis.notes.map((note, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[#00ff88]/10 border border-[#00ff88]/30 text-[#00ff88] text-xs font-mono flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{note}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={handleDockParts}
                  className="w-full py-2.5 px-4 rounded-full liquid-glass-pill hover:border-[#00ff88]/50 text-xs font-mono text-ink-primary flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#00ff88]" />
                  <span>Dock CPU &amp; GPU To Comparison Tray</span>
                </button>

                <Link
                  href={`/advisor?q=${encodeURIComponent(`Review my custom PC build configuration: CPU: ${selectedCpu?.name}, GPU: ${selectedGpu?.name}, RAM: ${selectedRam?.name}, Storage: ${selectedSsd?.name}, PSU: ${psuWattage}W. Estimated total outlay: ${formatPriceRangeINR(analysis.totalMinPrice, analysis.totalMaxPrice)}. Is this balanced for high-performance computing?`)}`}
                  className="w-full py-2.5 px-4 bg-[#00ff88]/15 hover:bg-[#00ff88]/25 border border-[#00ff88]/40 text-xs font-mono text-[#00ff88] rounded-full flex items-center justify-center gap-2 transition-all font-semibold shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Ask Advisor Full Rig Audit</span>
                </Link>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
