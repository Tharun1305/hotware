'use client';

// Central Hotware Unified Design System Barrel
export * from './PageHeader';
export * from './SectionHeader';
export * from './Badge';
export * from './Button';
export * from './Input';
export * from './Select';
export * from './MetricBox';

// Re-export common surface & modal components
export { GlassCard, type GlassCardProps } from '@/components/glass/GlassCard';
export { GlassDropdown, type GlassDropdownProps, type GlassDropdownItem } from '@/components/glass/GlassDropdown';
export { GlassModal } from '@/components/glass/GlassModal';
export { GlassTabs } from '@/components/glass/GlassTabs';
export { GlassTooltip } from '@/components/glass/GlassTooltip';

// Re-export unified loading & state components
export { EmptyState } from '@/components/ui/loading/EmptyState';
export { ErrorState } from '@/components/ui/loading/ErrorState';
export { PageLoader } from '@/components/ui/loading/PageLoader';
export { ProgressBar } from '@/components/ui/loading/ProgressBar';
export { toast } from '@/components/ui/loading/Toast';
export {
  SkeletonCard,
  SkeletonProductCard,
  SkeletonChart,
  SkeletonTable,
  SkeletonSearchResult,
  SkeletonAdvisorMessage
} from '@/components/ui/loading/Skeletons';

// Re-export searchable product select
export { SearchableProductSelect, type SearchableProductItem } from '@/components/ui/SearchableProductSelect';

// Re-export advanced scroll-triggered animation system
export * from '@/components/animation';

