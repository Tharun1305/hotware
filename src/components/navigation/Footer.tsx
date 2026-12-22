'use client';

import React from 'react';
import Link from 'next/link';
import { Zap } from 'lucide-react';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/animation';

export function Footer() {
  return (
    <footer className="w-full bg-surface/80 backdrop-blur-xl border-t border-border-subtle mt-16 text-xs font-mono text-ink-secondary transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <StaggerContainer staggerDelay={0.06} className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 items-start">
          {/* Brand Info */}
          <StaggerItem className="col-span-2 md:col-span-1 space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full liquid-glass-pill border border-border-glass flex items-center justify-center">
                <Zap className="w-3 h-3 text-[#00ff88]" />
              </div>
              <span className="font-sans font-bold text-sm text-ink-primary">
                HOT<span className="text-[#00ff88] font-mono">WARE</span>
              </span>
            </div>
            <p className="text-xs font-sans text-ink-muted leading-relaxed">
              Independent Hardware Intelligence And Silicon Engineering Laboratory.
            </p>
            <div className="text-[10px] text-ink-muted">
              <span className="text-[#00ff88]">SYS-TELEMETRY: VERIFIED</span>
            </div>
          </StaggerItem>

          {/* Comparisons */}
          <StaggerItem className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-ink-primary font-semibold">
              Comparisons
            </div>
            <ul className="space-y-1 text-[11px] text-ink-secondary">
              <li><Link href="/compare/cpu" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">CPU Architecture</Link></li>
              <li><Link href="/compare/gpu" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">GPU &amp; TGP Matrix</Link></li>
              <li><Link href="/compare/laptop" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Laptop SKUs</Link></li>
              <li><Link href="/compare/smartphone" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Smartphones</Link></li>
              <li><Link href="/builder" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">PC Builder</Link></li>
            </ul>
          </StaggerItem>

          {/* Intelligence */}
          <StaggerItem className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-ink-primary font-semibold">
              Intelligence
            </div>
            <ul className="space-y-1 text-[11px] text-ink-secondary">
              <li><Link href="/explorer" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Silicon Explorer</Link></li>
              <li><Link href="/prices" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Price History</Link></li>
              <li><Link href="/news" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Hardware News</Link></li>
              <li><Link href="/brands" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Brands Directory</Link></li>
            </ul>
          </StaggerItem>

          {/* Tools & Resources */}
          <StaggerItem className="space-y-2">
            <div className="text-[10px] uppercase tracking-wider text-ink-primary font-semibold">
              Resources
            </div>
            <ul className="space-y-1 text-[11px] text-ink-secondary">
              <li><Link href="/watchlist" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Watchlist</Link></li>
              <li><Link href="/glossary" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">Spec Guide</Link></li>
              <li><Link href="/advisor" className="inline-block py-0.5 hover:text-[#00ff88] transition-colors">HW-AI Advisor</Link></li>
              <li className="text-[10px] text-ink-muted pt-1">Zero Hallucinated Specs</li>
            </ul>
          </StaggerItem>
        </StaggerContainer>
        <ScrollReveal delay={0.1} distance={6} className="mt-6 pt-4 border-t border-border-subtle/50 flex flex-wrap items-center justify-between gap-2 text-[10px] text-ink-muted">
          <span>© {new Date().getFullYear()} HOTWARE. All Telemetry Grounded In Verified Lab Sources.</span>
          <span className="text-[#00ff88]/80">APPLE LIQUID GLASS DESIGN SYSTEM</span>
        </ScrollReveal>
      </div>
    </footer>
  );
}
