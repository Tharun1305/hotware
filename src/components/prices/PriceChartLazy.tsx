'use client';

/**
 * PriceChartLazy — thin Client Component wrapper that lazy-loads PriceChart
 * with ssr: false to avoid SSR hydration errors from Recharts.
 *
 * Import THIS component from Server Components (e.g. product detail page),
 * NOT PriceChart directly with dynamic({ ssr: false }).
 */

import dynamic from 'next/dynamic';
import type { PriceSnapshot } from '@/types/hardware';
import { SkeletonChart } from '@/components/ui/loading/Skeletons';

export interface PriceChartLazyProps {
  data: PriceSnapshot[];
  title?: string;
  msrpINR?: number;
  estimatedMinINR?: number;
  estimatedMaxINR?: number;
  isLoading?: boolean;
}

const PriceChartComponent = dynamic(
  () => import('@/components/prices/PriceChart').then(mod => mod.PriceChart),
  {
    ssr: false,
    loading: () => (
      <div className="space-y-4">
        <div className="h-6 w-48 rounded-full liquid-glass border border-border-glass animate-pulse" />
        <SkeletonChart height={260} />
      </div>
    ),
  }
);

export function PriceChartLazy(props: PriceChartLazyProps) {
  return <PriceChartComponent {...props} />;
}
