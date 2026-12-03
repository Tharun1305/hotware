'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { ScrollReveal } from '@/components/animation/ScrollReveal';
import { TextReveal } from '@/components/animation/TextReveal';
import { ParagraphReveal } from '@/components/animation/ParagraphReveal';

export interface SectionHeaderProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  actionText?: string;
  actionHref?: string;
  onActionClick?: () => void;
  actionNode?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  kicker,
  title,
  subtitle,
  actionText,
  actionHref,
  onActionClick,
  actionNode,
  className = '',
}: SectionHeaderProps) {
  return (
    <ScrollReveal distance={10} duration={0.35} className={`flex flex-wrap items-end justify-between gap-4 mb-4 ${className}`}>
      <div className="space-y-1">
        {kicker && (
          <div className="text-xs font-mono font-medium text-[#00ff88] tracking-wide">
            {kicker}
          </div>
        )}
        <TextReveal
          text={title}
          as="h2"
          className="text-xl sm:text-2xl font-display font-bold text-ink-primary tracking-tight"
        />
        {subtitle && (
          <ParagraphReveal
            text={subtitle}
            className="text-sm font-sans text-ink-secondary leading-normal max-w-xl"
            delay={0.04}
          />
        )}
      </div>

      {actionNode ? (
        <div>{actionNode}</div>
      ) : actionHref ? (
        <Link
          href={actionHref}
          className="text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] inline-flex items-center gap-1.5 py-1.5 px-2 min-h-[36px] transition-colors cursor-pointer group"
        >
          <span>{actionText}</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </Link>
      ) : actionText && onActionClick ? (
        <button
          type="button"
          onClick={onActionClick}
          className="text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] inline-flex items-center gap-1.5 py-1.5 px-2 min-h-[36px] transition-colors cursor-pointer group"
        >
          <span>{actionText}</span>
          <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      ) : null}
    </ScrollReveal>
  );
}
