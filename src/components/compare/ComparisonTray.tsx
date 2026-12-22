'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useComparison } from '@/context/ComparisonContext';
import { formatProductPriceRangeINR } from '@/lib/formatters';
import { 
  X, 
  ArrowRight, 
  Layers, 
  Trash2, 
  ChevronUp, 
  ChevronDown,
  Cpu, 
  CircuitBoard, 
  Laptop, 
  Smartphone,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

export function ComparisonTray() {
  const { 
    selectedProducts, 
    removeProduct, 
    clearAll, 
    isTrayMinimized, 
    setIsTrayMinimized 
  } = useComparison();
  const router = useRouter();
  const trayRef = React.useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!trayRef.current) return;
    const rect = trayRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    trayRef.current.style.setProperty('--tray-glare-x', `${x.toFixed(2)}%`);
    trayRef.current.style.setProperty('--tray-glare-y', `${y.toFixed(2)}%`);
    trayRef.current.style.setProperty('--tray-glare-opacity', '1');
  };

  const handleMouseLeave = () => {
    if (trayRef.current) {
      trayRef.current.style.setProperty('--tray-glare-opacity', '0');
    }
  };

  if (selectedProducts.length === 0) {
    return null;
  }

  // Check if mixed GPU or CPU types are present
  const hasLaptopGpu = selectedProducts.some(p => p.gpuSpecs?.isLaptopGPU || p.category === 'laptop-gpus');
  const hasDesktopGpu = selectedProducts.some(p => (p.gpuSpecs && !p.gpuSpecs.isLaptopGPU) || p.category === 'desktop-gpus');
  const isMixedGpuWarning = hasLaptopGpu && hasDesktopGpu;

  const hasLaptopCpu = selectedProducts.some(p => p.cpuSpecs?.isLaptopCPU || p.category === 'laptop-cpus');
  const hasDesktopCpu = selectedProducts.some(p => (p.cpuSpecs && !p.cpuSpecs.isLaptopCPU) || p.category === 'desktop-cpus');
  const isMixedCpuWarning = hasLaptopCpu && hasDesktopCpu;
  const isMixedWarning = isMixedGpuWarning || isMixedCpuWarning;

  // Determine comparison destination URL
  const determineCompareUrl = () => {
    const slugs = selectedProducts.map(p => p.slug);
    const firstCat = selectedProducts[0].category;

    if (firstCat === 'cpus' || firstCat === 'desktop-cpus' || firstCat === 'laptop-cpus') {
      const p = new URLSearchParams();
      if (slugs[0]) p.set('left', slugs[0]);
      if (slugs[1]) p.set('right', slugs[1]);
      if (slugs[2]) p.set('third', slugs[2]);
      if (slugs[3]) p.set('fourth', slugs[3]);
      return `/compare/cpu?${p.toString()}`;
    }

    if (firstCat === 'gpus' || firstCat === 'desktop-gpus' || firstCat === 'laptop-gpus') {
      const p = new URLSearchParams();
      if (slugs[0]) p.set('left', slugs[0]);
      if (slugs[1]) p.set('right', slugs[1]);
      if (slugs[2]) p.set('third', slugs[2]);
      if (slugs[3]) p.set('fourth', slugs[3]);
      return `/compare/gpu?${p.toString()}`;
    }

    if (firstCat === 'laptops') {
      const p = new URLSearchParams();
      if (slugs[0]) p.set('left', slugs[0]);
      if (slugs[1]) p.set('right', slugs[1]);
      if (slugs[2]) p.set('third', slugs[2]);
      if (slugs[3]) p.set('fourth', slugs[3]);
      return `/compare/laptop?${p.toString()}`;
    }

    if (firstCat === 'smartphones') {
      const p = new URLSearchParams();
      if (slugs[0]) p.set('left', slugs[0]);
      if (slugs[1]) p.set('right', slugs[1]);
      if (slugs[2]) p.set('third', slugs[2]);
      if (slugs[3]) p.set('fourth', slugs[3]);
      return `/compare/smartphone?${p.toString()}`;
    }

    return `/compare/cpu?left=${slugs[0] || ''}&right=${slugs[1] || ''}`;
  };

  const getCategoryIcon = (category: string) => {
    if (category.includes('cpu')) return <Cpu className="w-3.5 h-3.5 text-[#38bdf8]" />;
    if (category.includes('gpu')) return <CircuitBoard className="w-3.5 h-3.5 text-[#00ff88]" />;
    if (category.includes('laptop')) return <Laptop className="w-3.5 h-3.5 text-[#f59e0b]" />;
    if (category === 'smartphones') return <Smartphone className="w-3.5 h-3.5 text-[#a855f7]" />;
    return <Layers className="w-3.5 h-3.5 text-[#9a9aa2]" />;
  };

  return (
    <div
      className="fixed inset-x-0 z-50 px-3 sm:px-6 flex justify-center pointer-events-none"
      style={{
        bottom: 'max(0.75rem, env(safe-area-inset-bottom, 0px))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left, 0px))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right, 0px))',
        transform: 'translate3d(0, 0, 0)',
        WebkitTransform: 'translate3d(0, 0, 0)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className="w-full max-w-5xl pointer-events-auto"
      >
      <div 
        ref={trayRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative overflow-hidden rounded-2xl md:rounded-full liquid-glass-elevated border border-border-glass-bright shadow-glass-lg px-3 py-2.5 md:px-4 md:py-2.5 transition-all"
        style={{
          ['--tray-glare-x' as string]: '50%',
          ['--tray-glare-y' as string]: '50%',
          ['--tray-glare-opacity' as string]: '0',
        }}
      >
        {/* Top Specular Rim */}
        <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none rounded-2xl md:rounded-full z-10" />

        {/* Minimized Pill Bar */}
        {isTrayMinimized ? (
          <div className="flex items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <span className="font-bold text-ink-primary flex items-center gap-1">
                COMPARISON DOCK 
                <motion.span
                  key={selectedProducts.length}
                  initial={{ scale: 1.35, color: '#00ff88' }}
                  animate={{ scale: 1, color: 'var(--text-primary)' }}
                  transition={{ duration: 0.3 }}
                >
                  ({selectedProducts.length}/4)
                </motion.span>
              </span>
              <span className="text-ink-muted hidden sm:inline">•</span>
              <span className="text-ink-secondary hidden sm:inline">
                {selectedProducts.map(p => p.name.split(' ').slice(0, 3).join(' ')).join(' vs ')}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => router.push(determineCompareUrl())}
                className="px-4 py-1.5 rounded-full bg-[#00ff88] hover:bg-[#00ff88]/90 text-black text-xs font-mono font-bold flex items-center gap-1.5 shadow-glass-glow-green transition-all"
              >
                <span>Launch</span>
                <ArrowRight className="w-3 h-3" />
              </button>
              <button
                onClick={() => setIsTrayMinimized(false)}
                className="p-1.5 rounded-full liquid-glass-pill text-ink-muted hover:text-ink-primary transition-colors"
                title="Expand Dock"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          /* Expanded Full Liquid Glass Dock */
          <div className="space-y-2">
            {/* Warning if comparing desktop directly with mobile laptop variants */}
            {isMixedWarning && (
              <div className="flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[11px] font-mono text-amber-500 dark:text-amber-400">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Notice: Selection Mixes Desktop And Mobile Laptop Variants. Power Limits (TDP/TGP) And Thermal Envelopes Differ.</span>
              </div>
            )}

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-2.5 md:gap-3 w-full">
              {/* Product Pills Strip with AnimatePresence */}
              <div className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                <AnimatePresence mode="popLayout">
                  {selectedProducts.map(product => {
                    const isLaptop = product.gpuSpecs?.isLaptopGPU || product.category === 'laptop-gpus';
                    return (
                      <motion.div
                        key={product.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.16 }}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full liquid-glass-pill hover:border-border-active text-xs font-mono shrink-0 max-w-[195px] sm:max-w-[235px] group transition-all"
                      >
                        <span className="shrink-0">{getCategoryIcon(product.category)}</span>
                        <div className="flex flex-col min-w-0 flex-1">
                          <span className="text-ink-primary font-medium truncate leading-tight">
                            {product.name}
                          </span>
                          <div className="flex items-center gap-1.5 text-[10px] leading-tight mt-0.5">
                            {isLaptop && (
                              <span className="px-1.5 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 font-bold shrink-0">
                                {product.gpuSpecs?.tgpWatts.typical || 75}W
                              </span>
                            )}
                            <span className="text-[#00ff88] font-bold truncate tabular-nums" title="Estimated Market Price">
                              {formatProductPriceRangeINR(product)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeProduct(product.id)}
                          className="w-5 h-5 rounded-full flex items-center justify-center text-ink-muted hover:text-red-400 hover:bg-black/10 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                          title="Remove From Comparison"
                          aria-label={`Remove ${product.name} from comparison`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {/* Hint only when 1 item is docked */}
                {selectedProducts.length === 1 && (
                  <div className="hidden md:flex items-center px-3 py-1.5 rounded-full border border-dashed border-border-subtle text-[11px] font-mono text-ink-muted shrink-0 whitespace-nowrap">
                    <span>+ Select 1 More To Compare</span>
                  </div>
                )}
              </div>

              {/* Actions Band */}
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 w-full md:w-auto justify-between md:justify-end pt-2 md:pt-0 md:pl-3 border-t md:border-t-0 md:border-l border-border-subtle">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={clearAll}
                    className="px-2.5 py-1.5 rounded-full text-xs font-mono text-ink-muted hover:text-red-400 hover:bg-black/5 dark:hover:bg-white/5 transition-colors flex items-center gap-1 min-h-[34px] cursor-pointer whitespace-nowrap"
                    title="Clear All Selected"
                  >
                    <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    <span>Clear</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsTrayMinimized(true)}
                    className="w-8 h-8 rounded-full liquid-glass-pill flex items-center justify-center text-ink-muted hover:text-ink-primary transition-colors cursor-pointer shrink-0"
                    title="Minimize Dock"
                    aria-label="Minimize Comparison Dock"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </button>
                </div>

                <Link
                  href={determineCompareUrl()}
                  className="px-4 py-1.5 rounded-full bg-[#00ff88] hover:bg-[#00ff88]/90 text-black text-xs font-mono font-bold flex items-center gap-1.5 shadow-glass-glow-green transition-all min-h-[36px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="w-3.5 h-3.5 text-black shrink-0" />
                  <span>Compare ({selectedProducts.length})</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
      </motion.div>
    </div>
  );
}
