'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen, Search, Tag, ArrowRight, Layers } from 'lucide-react';
import { GLOSSARY_TERMS } from '@/data/glossaryData';
import { PageHeader, GlassCard, Badge } from '@/components/design-system';
import { StaggerContainer, StaggerItem } from '@/components/animation';

export default function GlossaryPage() {
  const filteredTerms = GLOSSARY_TERMS;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Editorial Header */}
      <PageHeader
        title="Guide"
        description="Quick Explanations For Common Hardware Terms."
      />

      {/* Glossary Terms Stream with Liquid Glass & Stagger Reveal */}
      <StaggerContainer staggerDelay={0.04} className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTerms.map(term => (
          <StaggerItem key={term.slug}>
            <GlassCard
              id={term.slug}
              hoverLift
              className="p-5 sm:p-6 rounded-2xl space-y-3.5 h-full"
            >
            <div className="flex flex-col-reverse items-center text-center gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:text-left sm:gap-4 pb-3 border-b border-border-subtle">
              <h2 className="text-base font-mono font-bold text-signal-green leading-snug">
                {term.term}
              </h2>
              <span className="inline-flex items-center justify-center whitespace-nowrap shrink-0 text-[10px] font-mono text-ink-secondary uppercase px-3 py-1 rounded-full liquid-glass-pill">
                {term.category}
              </span>
            </div>

            <div>
              <span className="text-[10px] font-mono text-ink-muted uppercase block mb-1">
                Definition
              </span>
              <p className="text-xs font-sans text-ink-primary leading-relaxed font-medium">
                {term.shortDef}
              </p>
            </div>

            <div className="p-4 rounded-2xl liquid-glass border border-border-glass space-y-1">
              <span className="text-[10px] font-mono text-[#38bdf8] uppercase font-bold block">
                Why It Matters To Buyers &amp; Engineers
              </span>
              <p className="text-xs font-sans text-ink-secondary leading-relaxed">
                {term.whyItMatters}
              </p>
            </div>

            <div>
              <span className="text-[10px] font-mono text-ink-muted uppercase block mb-1">
                Real-World Context
              </span>
              <p className="text-xs font-sans text-ink-secondary leading-relaxed">
                {term.realWorldExample}
              </p>
            </div>

            {term.relatedTerms.length > 0 && (
              <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-[10px] font-mono text-ink-muted">
                <span>RELATED:</span>
                {term.relatedTerms.map((rt, i) => (
                  <span key={i} className="px-2.5 py-0.5 liquid-glass-pill text-ink-secondary whitespace-nowrap">
                    {rt}
                  </span>
                ))}
              </div>
            )}
          </GlassCard>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </div>
  );
}
