'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, Zap, ShoppingCart, ExternalLink, Activity } from 'lucide-react';
import { AddToCompareButton } from '@/components/compare/AddToCompareButton';
import { ProductComplete } from '@/types/hardware';
import { formatCurrencyINR, formatProductPriceRangeINR } from '@/lib/formatters';

export interface GlassProductPanelProps {
  product: ProductComplete;
  className?: string;
}

export function GlassProductPanel({ product, className = '' }: GlassProductPanelProps) {
  const isGPU = product.category === 'desktop-gpus' || product.category === 'laptop-gpus' || Boolean(product.gpuSpecs);
  const isLaptop = product.category === 'laptops' || Boolean(product.laptopSpecs);

  return (
    <div
      className={`rounded-3xl liquid-glass-elevated border border-border-glass-bright shadow-glass-lg p-6 sm:p-8 space-y-6 relative overflow-hidden ${className}`}
    >
      {/* Specular Edge Top Highlight */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none" />

      {/* Header telemetry and product title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border-subtle">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#00ff88]/15 text-[#00ff88] border border-[#00ff88]/30 font-semibold shadow-[0_0_15px_rgba(0,255,136,0.15)] uppercase">
              {product.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono liquid-glass-pill text-ink-secondary">
              {product.brandId.toUpperCase()}
            </span>
            {isGPU && product.gpuSpecs?.tgpWatts && (
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                TGP: {product.gpuSpecs.tgpWatts.typical}W
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 text-[#00ff88] border border-[#00ff88]/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00ff88]" />
              VERIFIED SPEC
            </span>
          </div>

          <h1 className="font-sans font-extrabold text-2xl sm:text-3xl md:text-4xl text-ink-primary tracking-tight">
            {product.name}
          </h1>

          <div className="text-xs font-mono text-ink-secondary flex items-center gap-2">
            <span>MODEL: {product.modelNumber}</span>
            <span>•</span>
            <span>SLUG: {product.slug}</span>
          </div>
        </div>

        {/* Pricing and quick compare docking */}
        <div className="flex flex-col items-start md:items-end gap-3 shrink-0">
          <div className="text-left md:text-right">
            <div className="text-[10px] font-mono uppercase tracking-wider text-ink-muted">Estimated Market Price</div>
            <div className="font-mono font-bold text-2xl sm:text-3xl text-ink-primary tracking-tight tabular-nums">
              {formatProductPriceRangeINR(product)}
            </div>
            <div className="text-xs font-mono text-[#00ff88]">
              Reference MSRP: {formatCurrencyINR(product.msrpINR)}
              {!product.hasLiveRetailerData ? ' • Market Estimate' : ''}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AddToCompareButton product={product} />
          </div>
        </div>
      </div>

      {/* Architectural Specifications Grid */}
      <div className="space-y-4">
        <h3 className="text-xs font-mono text-ink-muted uppercase tracking-wider flex items-center gap-2">
          <Cpu className="w-4 h-4 text-[#00ff88]" />
          Architectural Core Specifications
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {product.cpuSpecs && (
            <>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">CORES / THREADS</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.cpuSpecs.totalCores}C / {product.cpuSpecs.threads}T
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">BASE / BOOST CLOCK</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.cpuSpecs.baseClockGHz} / {product.cpuSpecs.maxBoostClockGHz} GHz
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">SOCKET / ARCH</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1 truncate">
                  {product.cpuSpecs.socket} ({product.cpuSpecs.architecture})
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">TDP WATTAGE</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.cpuSpecs.basePowerTDPWatts}W
                </div>
              </div>
            </>
          )}

          {product.gpuSpecs && (
            <>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">VRAM CAPACITY</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.gpuSpecs.vramGB} GB {product.gpuSpecs.vramType}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">MEMORY BUS</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.gpuSpecs.memoryBusWidthBits}-Bit
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">COMPUTE CORES</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.gpuSpecs.cudaOrComputeUnits.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">CONFIGURED TGP</div>
                <div className="font-mono font-bold text-lg text-ink-primary mt-1">
                  {product.gpuSpecs.tgpWatts.typical}W
                </div>
              </div>
            </>
          )}

          {product.laptopSpecs && (
            <>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">DISPLAY</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1 truncate">
                  {product.laptopSpecs.displaySizeInches}&quot; {product.laptopSpecs.displayResolution} @{' '}
                  {product.laptopSpecs.displayRefreshHz}Hz
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">MEMORY (RAM)</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1">
                  {product.laptopSpecs.ramGB} GB{' '}
                  {product.laptopSpecs.isRamSoldered ? '(Soldered)' : '(Upgradable)'}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">STORAGE</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1 truncate">
                  {product.laptopSpecs.storageGB} GB SSD
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">BATTERY &amp; WEIGHT</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1">
                  {product.laptopSpecs.batteryWattHours} Wh / {product.laptopSpecs.weightKg} kg
                </div>
              </div>
            </>
          )}

          {product.smartphoneSpecs && (
            <>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">CHIPSET / SOC</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1 truncate">
                  {product.smartphoneSpecs.chipset}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">DISPLAY</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1 truncate">
                  {product.smartphoneSpecs.displaySizeInches ? `${product.smartphoneSpecs.displaySizeInches}" ` : ''}
                  {product.smartphoneSpecs.refreshRateHz ? `${product.smartphoneSpecs.refreshRateHz}Hz` : product.smartphoneSpecs.displayType}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">MEMORY &amp; STORAGE</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1 truncate">
                  {product.smartphoneSpecs.ramOptions.join('/')} • {product.smartphoneSpecs.storageOptions[0]}
                  {product.smartphoneSpecs.storageOptions.length > 1 ? `–${product.smartphoneSpecs.storageOptions[product.smartphoneSpecs.storageOptions.length - 1]}` : ''}
                </div>
              </div>
              <div className="p-3.5 rounded-2xl liquid-glass border border-border-glass">
                <div className="text-[10px] font-mono text-ink-muted">BATTERY &amp; LAUNCH</div>
                <div className="font-mono font-bold text-sm text-ink-primary mt-1 truncate">
                  {product.smartphoneSpecs.batteryMah ? `${product.smartphoneSpecs.batteryMah} mAh` : product.smartphoneSpecs.batteryNote} • {product.smartphoneSpecs.releaseYear}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Benchmark Telemetry */}
      {product.benchmarks && (() => {
        const b = product.benchmarks;
        const entries = [
          b.cinebenchR23SingleCore && { label: 'Cinebench R23 Single', score: b.cinebenchR23SingleCore, max: 2500 },
          b.cinebenchR23MultiCore && { label: 'Cinebench R23 Multi', score: b.cinebenchR23MultiCore, max: 40000 },
          b.geekbench6SingleCore && { label: 'Geekbench 6 Single', score: b.geekbench6SingleCore, max: 3500 },
          b.geekbench6MultiCore && { label: 'Geekbench 6 Multi', score: b.geekbench6MultiCore, max: 25000 },
          b.timeSpyGraphicsScore && { label: '3DMark Time Spy', score: b.timeSpyGraphicsScore, max: 25000 },
          b.gaming1080pUltraAvgFPS && { label: '1080p Ultra Avg fps', score: b.gaming1080pUltraAvgFPS, max: 200 },
          b.gaming1440pUltraAvgFPS && { label: '1440p Ultra Avg fps', score: b.gaming1440pUltraAvgFPS, max: 150 },
          b.gaming4kUltraAvgFPS && { label: '4K Ultra Avg fps', score: b.gaming4kUltraAvgFPS, max: 100 },
        ].filter(Boolean) as { label: string; score: number; max: number }[];
        if (entries.length === 0) return null;
        return (
          <div className="space-y-3 pt-4 border-t border-border-subtle">
            <h3 className="text-xs font-mono text-ink-muted uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#00ff88]" />
              Lab Benchmark Telemetry
            </h3>
            <div className="space-y-2.5">
              {entries.map((entry, idx) => (
                <div key={idx} className="p-3 rounded-2xl liquid-glass border border-border-glass">
                  <div className="flex items-center justify-between text-xs font-mono mb-1.5">
                    <span className="text-ink-secondary">{entry.label}</span>
                    <span className="font-bold text-[#00ff88]">{entry.score.toLocaleString()}</span>
                  </div>
                  <div className="h-1.5 w-full bg-surface/50 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#00ff88]/60 to-[#00ff88] rounded-full"
                      style={{ width: `${Math.min(100, (entry.score / entry.max) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Verified Indian Retailer Offers */}
      {product.retailerPrices && product.retailerPrices.length > 0 && (
        <div className="space-y-3 pt-4 border-t border-border-subtle">
          <h3 className="text-xs font-mono text-ink-muted uppercase tracking-wider flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#00ff88]" />
            Verified Indian Retailer Stock
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {product.retailerPrices.map((offer, idx) => (
              <a
                key={idx}
                href={offer.productUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 rounded-2xl liquid-glass hover:border-[#00ff88]/40 transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-mono font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors flex items-center gap-1.5">
                    <span>{offer.retailerName}</span>
                    <ExternalLink className="w-3 h-3 text-ink-muted group-hover:text-[#00ff88]" />
                  </div>
                  <div className="text-[10px] font-mono text-ink-muted mt-0.5">
                    {offer.inStock ? (
                      <span className="text-[#00ff88]">● In Stock</span>
                    ) : (
                      <span className="text-red-400">Out Of Stock</span>
                    )}
                  </div>
                </div>
                <div className="font-mono font-bold text-sm text-ink-primary">
                  {formatCurrencyINR(offer.priceINR)}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
