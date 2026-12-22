'use client';

import React from 'react';
import Link from 'next/link';
import { Badge } from './Badge';
import { ScrollReveal } from '@/components/animation/ScrollReveal';
import { TextReveal } from '@/components/animation/TextReveal';
import { ParagraphReveal } from '@/components/animation/ParagraphReveal';

export interface PageHeaderProps {
  kicker?: string;
  badge?: string;
  badgeVariant?: 'green' | 'cyan' | 'amber' | 'purple' | 'muted';
  textOnlyKicker?: boolean;
  kickerClassName?: string;
  title: string | React.ReactNode;
  description: string | React.ReactNode;
  searchBar?: React.ReactNode;
  actions?: React.ReactNode;
  metaNotice?: React.ReactNode;
  align?: 'left' | 'center';
  className?: string;
}

export function PageHeader({
  kicker,
  badge,
  badgeVariant = 'green',
  textOnlyKicker = false,
  kickerClassName = '',
  title,
  description,
  searchBar,
  actions,
  metaNotice,
  align = 'center',
  className = '',
}: PageHeaderProps) {
  const isCentered = align === 'center';

  return (
    <ScrollReveal
      distance={10}
      duration={0.35}
      className={`mb-6 border-b border-border-subtle pb-6 space-y-3 ${isCentered ? 'flex flex-col items-center text-center' : ''} ${className}`}
    >
      {/* Top Telemetry / Kicker Row */}
      {(kicker || badge || metaNotice) && (
      <div className={`flex flex-wrap items-center gap-3 text-xs font-mono max-w-full overflow-hidden ${isCentered ? 'justify-center' : 'justify-between'}`}>
        <div className={`flex flex-wrap items-center gap-2 max-w-full ${isCentered ? 'justify-center' : ''}`}>
          {textOnlyKicker ? (
            kicker && (
              <span className={kickerClassName || "text-xs font-mono font-medium text-[#00ff88] tracking-wide"}>
                {kicker}
              </span>
            )
          ) : (
            kicker && (
              <Badge variant={badgeVariant} size="sm" pulsingDot className="max-w-full">
                {kicker}
              </Badge>
            )
          )}
          {badge && (
            <Badge variant="muted" size="sm" className="max-w-full">
              {badge}
            </Badge>
          )}
        </div>

        {metaNotice && (
          <div className="text-xs text-ink-muted">
            {metaNotice}
          </div>
        )}
      </div>
      )}

      {/* Main Title & Description */}
      <div className={`space-y-1.5 ${isCentered ? 'w-full max-w-4xl mx-auto flex flex-col items-center text-center' : ''}`}>
        {typeof title === 'string' ? (
          <TextReveal
            text={title}
            as="h1"
            className={`text-2xl sm:text-3xl md:text-4xl font-display font-bold text-ink-primary tracking-tight ${isCentered ? 'text-center' : ''}`}
          />
        ) : (
          <h1 className={`text-2xl sm:text-3xl md:text-4xl font-display font-bold text-ink-primary tracking-tight ${isCentered ? 'text-center' : ''}`}>
            {title}
          </h1>
        )}

        {typeof description === 'string' ? (
          <ParagraphReveal
            text={description}
            className={`text-sm font-sans text-ink-secondary max-w-2xl leading-normal ${isCentered ? 'mx-auto text-center' : ''}`}
            delay={0.04}
          />
        ) : (
          <div className={`text-sm font-sans text-ink-secondary max-w-2xl leading-normal ${isCentered ? 'mx-auto text-center' : ''}`}>
            {description}
          </div>
        )}
      </div>

      {/* Embedded Search Bar Slot */}
      {searchBar && (
        <div className={`pt-2 w-full ${isCentered ? 'max-w-[520px] mx-auto text-left' : 'max-w-[520px]'}`}>
          {searchBar}
        </div>
      )}

      {/* Action Pills / Preset Buttons Slot */}
      {actions && (
        <div className={`pt-1 flex flex-wrap items-center gap-2 ${isCentered ? 'justify-center' : ''}`}>
          {actions}
        </div>
      )}
    </ScrollReveal>
  );
}
