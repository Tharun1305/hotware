'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Newspaper,
  ExternalLink,
  Clock,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { NewsArticle } from '@/types/hardware';
import { GlassCard } from '@/components/glass';
import { toTitleCase } from '@/lib/formatters';
import { SkeletonCard } from '@/components/ui/loading/Skeletons';
import { PageHeader, Select, EmptyState } from '@/components/design-system';

type TimeframeOption = 'latest' | 'today' | 'this-week' | 'this-month';

interface NewsApiResponse {
  success: boolean;
  source: string;
  isLiveGNews: boolean;
  totalArticles: number;
  articles: NewsArticle[];
  keyConfigured: boolean;
  missingEnvVar?: string;
  limitationNotice?: string;
  error?: string;
  timeframe?: TimeframeOption;
  syncState?: {
    lastSyncTimestamp: number;
    nextScheduledSync: number;
    intervalHours: number;
    isSchedulerActive: boolean;
  };
}

const CATEGORIES = [
  { id: 'all', label: 'All Wire Dispatches' },
  { id: 'cpu', label: 'CPUs & Processors' },
  { id: 'gpu', label: 'GPUs & Graphics Silicon' },
  { id: 'laptop', label: 'Laptop Launches' },
  { id: 'ai-hardware', label: 'AI Hardware & NPU' },
  { id: 'memory-storage', label: 'RAM & SSD Storage' },
  { id: 'gaming-hardware', label: 'Gaming Hardware' },
  { id: 'semiconductor', label: 'Semiconductor & TSMC' },
  { id: 'pc-industry', label: 'PC Industry & Standards' }
];

const BRANDS = [
  { id: 'all', label: 'All Manufacturers' },
  { id: 'nvidia', label: 'NVIDIA (GeForce RTX)' },
  { id: 'amd', label: 'AMD (Ryzen / Radeon)' },
  { id: 'intel', label: 'Intel (Core Ultra)' },
  { id: 'samsung', label: 'Samsung (Memory & Storage)' },
  { id: 'apple', label: 'Apple (Silicon M-Series)' },
  { id: 'lenovo', label: 'Lenovo (Legion / ThinkPad)' },
  { id: 'asus', label: 'ASUS (ROG / TUF)' }
];

const TIMEFRAMES: { id: TimeframeOption; label: string }[] = [
  { id: 'latest', label: 'Latest Wire' },
  { id: 'today', label: "Today's News" },
  { id: 'this-week', label: 'This Week' },
  { id: 'this-month', label: 'This Month' }
];

function formatTimeAgo(isoString: string): string {
  try {
    const pubDate = new Date(isoString);
    if (isNaN(pubDate.getTime())) return 'Recently Published';

    const now = new Date();
    const diffMs = now.getTime() - pubDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMinutes < 1) return 'Just now';
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return pubDate.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return 'Recently';
  }
}

export default function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [timeframe, setTimeframe] = useState<TimeframeOption>('latest');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [metaInfo, setMetaInfo] = useState<{
    isLive: boolean;
    keyConfigured: boolean;
    limitationNotice?: string;
    lastSyncTimestamp?: number;
    nextScheduledSync?: number;
    intervalHours?: number;
  }>({ isLive: false, keyConfigured: false });

  const [visibleCount, setVisibleCount] = useState<number>(6);
  const abortControllerRef = useRef<AbortController | null>(null);
  const autoRefreshedStaleRef = useRef<boolean>(false);

  const fetchNews = useCallback(async (forceRefresh: boolean = false) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    if (forceRefresh) {
      setIsSyncing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    const params = new URLSearchParams();
    if (selectedCategory !== 'all') params.set('category', selectedCategory);
    if (selectedBrand !== 'all') params.set('brand', selectedBrand);
    if (timeframe !== 'latest') params.set('timeframe', timeframe);
    params.set('limit', '30');
    if (forceRefresh) params.set('refresh', 'true');

    const url = `/api/news?${params.toString()}`;
    let lastErr: any = null;

    try {
      // Resilient retry up to 3 attempts so transient network blips never fail-fast
      for (let attempt = 0; attempt < 3; attempt++) {
        if (controller.signal.aborted) return;
        try {
          const res = await fetch(url, {
            cache: 'no-store',
            signal: controller.signal
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}: Failed to reach news telemetry`);
          }

          const data: NewsApiResponse = await res.json();
          if (controller.signal.aborted) return;

          const sorted = (data.articles || []).sort((a, b) =>
            new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
          );

          setArticles(sorted);
          setMetaInfo({
            isLive: Boolean(data.isLiveGNews),
            keyConfigured: Boolean(data.keyConfigured),
            limitationNotice: data.limitationNotice,
            lastSyncTimestamp: data.syncState?.lastSyncTimestamp,
            nextScheduledSync: data.syncState?.nextScheduledSync,
            intervalHours: data.syncState?.intervalHours
          });
          setVisibleCount(6);

          // If persisted archive is older than 3h on first load, trigger a smooth background live RSS sync once
          const lastSync = data.syncState?.lastSyncTimestamp || 0;
          if (!forceRefresh && !autoRefreshedStaleRef.current && Date.now() - lastSync > 3 * 3600 * 1000) {
            autoRefreshedStaleRef.current = true;
            setTimeout(() => {
              void fetchNews(true);
            }, 50);
          }
          return;
        } catch (err: any) {
          if (err?.name === 'AbortError' || controller.signal.aborted) return;
          lastErr = err;
          if (attempt < 2) {
            await new Promise(resolve => setTimeout(resolve, attempt === 0 ? 350 : 900));
          }
        }
      }

      if (lastErr) {
        console.error('Failed to load hardware news:', lastErr);
        setError(lastErr.message || 'Unable to retrieve news dispatches');
      }
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
        setIsSyncing(false);
      }
    }
  }, [selectedCategory, selectedBrand, timeframe]);

  useEffect(() => {
    fetchNews(false);
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchNews]);

  const handleResetFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setTimeframe('latest');
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Editorial Header */}
      <PageHeader
        kicker="HARDWARE INTELLIGENCE WIRE"
        badge="LIVE DISPATCHES"
        badgeVariant="green"
        title="Hardware Intelligence & Architectural Wire"
        description="Real-Time Intelligence On NVIDIA Blackwell, AMD Zen 5, Intel Arrow Lake, And Semiconductor Fabrication."
      />

      {/* Compact Single-Row Filter Bar */}
      <div className="mb-6 p-3.5 sm:p-4 rounded-2xl liquid-glass border border-border-glass flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          {TIMEFRAMES.map(tf => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setTimeframe(tf.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-sans font-medium transition-all cursor-pointer border ${timeframe === tf.id
                ? 'bg-[#00ff88]/10 border-[#00ff88]/30 text-[#00ff88] font-semibold'
                : 'border-transparent text-ink-secondary hover:border-[#00ff88]/40 hover:bg-[#00ff88]/10 hover:text-[#00ff88]'
                }`}
            >
              {tf.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <Select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-44 text-xs"
            options={CATEGORIES.map(c => ({ value: c.id, label: c.label }))}
          />
          <Select
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="w-full sm:w-44 text-xs"
            options={BRANDS.map(b => ({ value: b.id, label: b.label }))}
          />
          <button
            type="button"
            onClick={() => fetchNews(true)}
            disabled={isSyncing}
            className="px-3 py-1.5 rounded-full border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_12px_rgba(0,255,136,0.18)] text-xs font-sans font-medium text-ink-secondary hover:text-[#00ff88] flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shrink-0"
            title="Sync Live Hardware Dispatches Now"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-[#00ff88]' : ''}`} />
            <span>{isSyncing ? 'Syncing...' : 'Sync'}</span>
          </button>
          {(selectedCategory !== 'all' || selectedBrand !== 'all' || timeframe !== 'latest') && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-2.5 py-1.5 rounded-full text-xs font-sans text-ink-muted hover:text-[#00ff88] transition-colors cursor-pointer shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Error State with Retry Button */}
      {error && (
        <div className="mb-6 p-5 rounded-2xl liquid-glass border border-red-500/40 text-xs font-mono text-red-300 flex items-center justify-between gap-4 shadow-glass-md">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <div>
              <div className="font-bold text-red-400">TELEMETRY RETRIEVAL ERROR</div>
              <p className="text-ink-secondary mt-0.5">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchNews(true)}
            className="px-4 py-2 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30 transition-all cursor-pointer font-bold shrink-0"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Loading Skeleton State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : articles.length > 0 ? (
        <div className="space-y-6">
          {/* Brief, Scannable News Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {articles.slice(0, visibleCount).map((article) => (
              <GlassCard
                key={article.id}
                hoverLift
                className="p-4 rounded-2xl flex flex-col justify-between group h-full transition-all border border-border-glass hover:border-[#00ff88]/40"
              >
                <div className="space-y-2">
                  {/* Compact Header Meta */}
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-[#00ff88] uppercase truncate">
                        {toTitleCase(article.category)}
                      </span>
                      {article.relatedBrandId && article.relatedBrandId !== 'general' && (
                        <span className="font-mono text-ink-secondary uppercase truncate">
                          • {article.relatedBrandId}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>{toTitleCase(formatTimeAgo(article.publishedAt))}</span>
                    </div>
                  </div>

                  {/* Headline */}
                  <h2 className="text-base font-display font-semibold text-ink-primary group-hover:text-[#00ff88] transition-colors leading-snug line-clamp-2">
                    {toTitleCase(article.headline)}
                  </h2>

                  {/* Brief Summary */}
                  <p className="text-xs sm:text-sm font-sans text-ink-secondary leading-relaxed line-clamp-2">
                    {toTitleCase(article.summary)}
                  </p>
                </div>

                {/* Compact Footer */}
                <div className="mt-3 pt-2.5 border-t border-border-subtle flex items-center justify-between gap-2 text-xs">
                  <span className="text-ink-muted font-mono truncate max-w-[160px]">
                    {article.publisher || (article as any).sourceName || 'Hotware Wire'}
                  </span>
                  <a
                    href={article.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#00ff88] hover:underline flex items-center gap-1 font-sans font-medium shrink-0"
                  >
                    <span>Read</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </GlassCard>
            ))}
          </div>

          {/* Load More Pagination */}
          {visibleCount < articles.length && (
            <div className="text-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount(prev => prev + 6)}
                className="px-5 py-2.5 rounded-full bg-white/[0.04] border border-transparent hover:border-[#00ff88]/45 hover:bg-[#00ff88]/10 hover:shadow-[0_0_14px_rgba(0,255,136,0.18)] text-xs font-sans font-medium text-ink-primary hover:text-[#00ff88] transition-all cursor-pointer"
              >
                Load 6 More ({Math.min(visibleCount, articles.length)} Of {articles.length})
              </button>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<Newspaper className="w-6 h-6 text-ink-muted" />}
          title="No Matching Dispatches Found"
          description="No Engineering News Articles Matched The Current Facet Filter Or Keyword Query."
          action={
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 rounded-full bg-[#00ff88]/15 border border-[#00ff88]/40 text-[#00ff88] text-xs font-mono hover:bg-[#00ff88]/25 transition-all cursor-pointer"
            >
              Reset All News Filters
            </button>
          }
        />
      )}
    </div>
  );
}
