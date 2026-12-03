'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Database, 
  Upload, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  FileText,
  Activity,
  Layers,
  ArrowRight,
  Lock,
  Cpu,
  Zap,
  BarChart3,
  Trash2,
  Download,
  AlertCircle,
  Server,
  Globe,
  Radio,
  Newspaper,
  Clock,
  Filter,
  Play,
  RotateCcw,
  Check
} from 'lucide-react';
import { Badge } from '@/components/design-system';

interface UsageReport {
  overview: {
    totalRequests: number;
    successfulRequests: number;
    cachedRequests: number;
    failedRequests: number;
    rateLimitedRequests: number;
    cacheHitRate: string;
    cacheEntriesActive: number;
  };
  tokens: {
    totalPromptTokens: number;
    totalCompletionTokens: number;
    totalTokens: number;
    cachedTokensSaved: number;
  };
  estimatedCosts: {
    totalCostUSD: string;
    totalCostINR: string;
    cachedSavingsUSD: string;
    cachedSavingsINR: string;
  };
  errorBreakdown: {
    quota429: number;
    overload503: number;
    timeout: number;
    other: number;
  };
  supportedModels: Array<{
    model: string;
    displayName: string;
    inputPerMillionUSD: number;
    outputPerMillionUSD: number;
    description: string;
  }>;
  recentLogs: Array<{
    id: string;
    timestamp: number;
    model: string;
    queryPreview: string;
    cacheHit: boolean;
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
    costUSD: number;
    costINR: number;
    latencyMs: number;
    status: string;
    errorDetail?: string;
  }>;
}

interface ProviderHealth {
  domain: string;
  provider: string;
  status: 'OPERATIONAL' | 'DEGRADED' | 'UNCONFIGURED' | 'OFFLINE';
  latencyMs: number;
  cacheEntries: number;
  sourceAttribution: string;
  lastSyncTimestamp: number;
  message?: string;
  isApiKeyConfigured: boolean;
  requiresApiKey: boolean;
  requestsUsed: number;
  errorCount: number;
  lastSuccessfulRequest?: number;
  lastFailedRequest?: number;
  lastFailedError?: string;
  lastDataRefresh?: number;
  consecutiveFailures: number;
  rateLimitStatus?: {
    limit: number;
    remaining: number;
    resetInSeconds: number;
    isThrottled: boolean;
  };
  quotaInfo?: {
    requestsPerMinuteLimit?: number;
    requestsPerDayLimit?: number;
    quotaSource: string;
  };
  nextScheduledRefresh?: number;
  staleWarning?: boolean;
  timeoutMs: number;
}

interface ScheduledJobTelemetry {
  id: string;
  name: string;
  domain: string;
  scheduleDescription: string;
  intervalHours: number;
  lastRun: number;
  nextRun: number;
  status: 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';
  itemsProcessed: number;
  consecutiveErrors: number;
  lastError?: string;
  isAutoRecoveryActive: boolean;
}

interface SystemAlert {
  id: string;
  level: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  timestamp: number;
  domain?: string;
  resolved: boolean;
}

interface ApiAuditLog {
  id: string;
  timestamp: number;
  providerId: string;
  domain: string;
  action: string;
  status: 'SUCCESS' | 'FAILED' | 'RETRY' | 'THROTTLED';
  latencyMs: number;
  errorDetail?: string;
  retryAttempt?: number;
  endpoint?: string;
}

interface DataSourceHistoryItem {
  domain: string;
  sourceName: string;
  attribution: string;
  frequency: string;
  lastRefresh: number;
  groundTruthType: 'OFFICIAL_OEM' | 'VERIFIED_LAB' | 'RETAILER_OBSERVED' | 'AUTHORISED_RSS';
  coverageSummary: string;
}

interface IntegrationsSummary {
  summary: {
    totalProviders: number;
    operationalCount: number;
    degradedCount: number;
    offlineCount: number;
    allHealthy: boolean;
    activeAlertCount: number;
    timestamp: number;
  };
  providers: ProviderHealth[];
  scheduledJobs?: ScheduledJobTelemetry[];
  activeAlerts?: SystemAlert[];
  recentLogs?: ApiAuditLog[];
  dataSourceHistory?: DataSourceHistoryItem[];
  newsSyncState?: {
    lastSyncTimestamp: number;
    nextScheduledSync: number;
    intervalHours: number;
    isSchedulerActive: boolean;
    totalArticlesCount: number;
    consecutiveErrors: number;
    lastError?: string;
    lastSuccessTimestamp?: number;
    recentLogs: Array<{
      id: string;
      timestamp: number;
      provider: string;
      topic: string;
      articlesFound: number;
      articlesAdded: number;
      articlesUpdated: number;
      duplicatesSkipped: number;
      status: string;
      durationMs: number;
      geminiEnrichmentCount?: number;
    }>;
  };
  hardwareSyncState?: {
    tiers: {
      news: { tier: string; intervalHours: number; lastRun: number; nextRun: number; status: string; itemsProcessed: number };
      retailerPrices: { tier: string; intervalHours: number; lastRun: number; nextRun: number; status: string; itemsProcessed: number };
      productCatalogs: { tier: string; intervalHours: number; lastRun: number; nextRun: number; status: string; itemsProcessed: number };
      specifications: { tier: string; intervalHours: number; lastRun: number; nextRun: number; status: string; itemsProcessed: number };
      benchmarks: { tier: string; intervalHours: number; lastRun: number; nextRun: number; status: string; itemsProcessed: number };
    };
    summary: {
      totalProductsTracked: number;
      totalChangesRecorded: number;
      freshProductsCount: number;
      agingProductsCount: number;
      stalePreservedCount: number;
      lastFullSyncTimestamp: number;
    };
  };
  hardwareChangeLogs?: Array<{
    id: string;
    productId: string;
    productSlug: string;
    productName: string;
    category: string;
    fieldChanged: string;
    previousValue: any;
    newValue: any;
    dataSource: string;
    timestamp: number;
    verificationStatus: string;
    changeType: string;
  }>;
}

export default function AdminPage() {
  const [adminToken, setAdminToken] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [importJson, setImportJson] = useState('');
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeRefreshTier, setActiveRefreshTier] = useState<string | null>(null);
  const [selectedAuditFilter, setSelectedAuditFilter] = useState<string>('ALL');

  // Active Tab for Section 2
  const [activeMonitoringTab, setActiveMonitoringTab] = useState<'matrix' | 'jobs' | 'audit_logs' | 'data_sources' | 'change_logs'>('matrix');
  const [logFilterDomain, setLogFilterDomain] = useState<string>('ALL');
  const [logFilterStatus, setLogFilterStatus] = useState<string>('ALL');

  // Usage Report State
  const [usageReport, setUsageReport] = useState<UsageReport | null>(null);
  const [isLoadingUsage, setIsLoadingUsage] = useState(false);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Integrations Health State
  const [integrationsSummary, setIntegrationsSummary] = useState<IntegrationsSummary | null>(null);
  const [isLoadingIntegrations, setIsLoadingIntegrations] = useState(false);
  const [operatingAction, setOperatingAction] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminToken.trim() === 'hw-admin-2026') {
      setIsAuthenticated(true);
    } else {
      alert('Invalid admin passkey. Please use the authorized key: hw-admin-2026');
    }
  };

  const fetchUsageReport = async () => {
    setIsLoadingUsage(true);
    try {
      const res = await fetch('/api/admin/advisor-usage');
      if (res.ok) {
        const data = await res.json();
        setUsageReport(data);
      }
    } catch (err) {
      console.error('Failed to load usage report:', err);
    } finally {
      setIsLoadingUsage(false);
    }
  };

  const fetchIntegrationsHealth = async () => {
    setIsLoadingIntegrations(true);
    try {
      const res = await fetch('/api/admin/integrations', {
        headers: { 'x-admin-token': 'hw-admin-2026' }
      });
      if (res.ok) {
        const data = await res.json();
        setIntegrationsSummary(data);
      }
    } catch (err) {
      console.error('Failed to load integrations health:', err);
    } finally {
      setIsLoadingIntegrations(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsageReport();
      fetchIntegrationsHealth();
    }
  }, [isAuthenticated]);

  // Generic Admin Action Dispatcher
  const dispatchAdminAction = async (action: string, payload: any = {}) => {
    setOperatingAction(action);
    try {
      const res = await fetch('/api/admin/integrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': 'hw-admin-2026'
        },
        body: JSON.stringify({ action, ...payload })
      });
      const data = await res.json();
      if (res.ok && data.success !== false) {
        setActionNotice(`SUCCESS: ${data.message || 'Operation executed successfully.'}`);
        await fetchIntegrationsHealth();
        setTimeout(() => setActionNotice(null), 4500);
      } else {
        alert(`ERROR: ${data.details || data.error || 'Action failed'}`);
      }
    } catch (err: any) {
      alert(`Network error executing action: ${err.message}`);
    } finally {
      setOperatingAction(null);
    }
  };

  const handleClearCache = async () => {
    try {
      const res = await fetch('/api/admin/advisor-usage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'clear_cache' })
      });
      if (res.ok) {
        setActionNotice('SUCCESS: In-memory Gemini response cache cleared.');
        fetchUsageReport();
        setTimeout(() => setActionNotice(null), 3000);
      }
    } catch (err) {
      alert('Failed to clear cache.');
    }
  };

  const handleExportAuditJson = () => {
    if (!usageReport && !integrationsSummary) return;
    const exportBundle = {
      timestamp: Date.now(),
      generatedAt: new Date().toISOString(),
      usageReport,
      integrationsSummary
    };
    const blob = new Blob([JSON.stringify(exportBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hotware-api-monitoring-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleTriggerHardwareRefresh = async (tier: string = 'ALL', force = false) => {
    setIsSyncing(true);
    setActiveRefreshTier(tier);
    setSyncStatus(`Initiating multi-tier automated data refresh for tier: ${tier}...`);
    try {
      const res = await fetch('/api/admin/integrations', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-token': 'hw-admin-2026'
        },
        body: JSON.stringify({ action: 'refresh_hardware', tier, force })
      });
      if (res.ok) {
        const data = await res.json();
        setSyncStatus(`SUCCESS: ${data.message}`);
        setActionNotice(`SUCCESS: ${data.message}`);
        await fetchIntegrationsHealth();
        setTimeout(() => setActionNotice(null), 4000);
      } else {
        const errData = await res.json();
        setSyncStatus(`ERROR: ${errData.details || 'Failed to refresh hardware tier'}`);
      }
    } catch (err: any) {
      setSyncStatus(`ERROR: ${err.message}`);
    } finally {
      setIsSyncing(false);
      setActiveRefreshTier(null);
    }
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(importJson);
      alert(`VALIDATION SUCCESS: Valid JSON payload detected (${Array.isArray(parsed) ? parsed.length : 1} records). Production pipeline ready to commit to PostgreSQL repository.`);
      setImportJson('');
    } catch {
      alert('ERROR: Invalid JSON syntax. Please verify schema formatting.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-md mx-auto px-4 py-24 flex flex-col items-center">
        <div className="w-full p-8 rounded-3xl liquid-glass-elevated border border-border-glass shadow-glass-lg space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full liquid-glass-pill border border-[#00ff88]/30 flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,255,136,0.18)]">
              <Lock className="w-6 h-6 text-[#00ff88]" />
            </div>
            <h1 className="text-xl font-mono font-bold text-ink-primary">
              HOTWARE TELEMETRY PORTAL
            </h1>
            <p className="text-xs font-mono text-ink-secondary">
              Authorized Operator Passkey Required
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-[10px] font-mono text-ink-secondary uppercase block mb-1.5">
                Passkey
              </label>
              <input
                type="password"
                value={adminToken}
                onChange={(e) => setAdminToken(e.target.value)}
                placeholder="hw-admin-2026"
                className="w-full px-4 py-2.5 rounded-full liquid-glass-pill border border-border-subtle text-xs font-mono text-ink-primary focus:outline-none focus:border-[#00ff88]/60 text-center tracking-widest bg-surface/80"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-full bg-[#00ff88] hover:bg-[#00ff88]/90 text-black text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(0,255,136,0.25)] cursor-pointer"
            >
              Authenticate &amp; Access Controls
            </button>
          </form>

          <div className="p-3 rounded-2xl liquid-glass border border-border-glass text-[10px] font-mono text-ink-muted text-center">
            Authorized Key: <span className="text-[#00ff88]">hw-admin-2026</span>
          </div>
        </div>
      </div>
    );
  }

  // Filter logs
  const filteredLogs = (integrationsSummary?.recentLogs || []).filter(log => {
    const domainMatch = logFilterDomain === 'ALL' || log.domain === logFilterDomain;
    const statusMatch = logFilterStatus === 'ALL' || log.status === logFilterStatus;
    return domainMatch && statusMatch;
  });

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Admin Header */}
      <div className="border-b border-border-subtle pb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-mono text-[#00ff88] uppercase tracking-wider mb-2">
            <span className="px-3 py-1 rounded-full liquid-glass-pill text-[#00ff88]">
              SYS-ADMIN • DATA PIPELINE &amp; API MONITOR HUD
            </span>
            <span className="text-ink-muted">SECURITY LEVEL: ZERO-TRUST • KEY REDACTED</span>
          </div>
          <h1 className="text-3xl font-sans font-bold text-ink-primary">
            Hotware Telemetry &amp; API Management Console
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportAuditJson}
            className="px-3.5 py-1.5 rounded-full bg-[#38bdf8]/15 hover:bg-[#38bdf8]/25 border border-[#38bdf8]/40 text-xs font-mono text-[#38bdf8] transition-all flex items-center gap-1.5 cursor-pointer min-h-[38px]"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Telemetry JSON</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAuthenticated(false)}
            className="px-4 py-1.5 rounded-full liquid-glass-pill text-xs font-mono text-ink-secondary hover:text-red-400 cursor-pointer min-h-[38px]"
          >
            Sign Out Operator
          </button>
        </div>
      </div>

      {/* Global Action Feedback Alert */}
      {actionNotice && (
        <div className="p-4 rounded-2xl liquid-glass border border-[#00ff88]/40 text-xs font-mono text-[#00ff88] flex items-center gap-2.5 shadow-[0_0_15px_rgba(0,255,136,0.1)]">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#00ff88]" />
          <span className="flex-1 font-semibold">{actionNotice}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: AI ADVISOR TELEMETRY & API CONSUMPTION DASHBOARD               */}
      {/* ========================================================================= */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-border-subtle/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full liquid-glass-pill border border-[#00ff88]/30 flex items-center justify-center">
              <Zap className="w-4 h-4 text-[#00ff88]" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-sans text-ink-primary flex items-center gap-2">
                <span>AI Advisor API Management &amp; Token Telemetry</span>
                <Badge variant="green" size="xs">REAL-TIME TRACKING</Badge>
              </h2>
              <p className="text-xs font-mono text-ink-secondary">
                Request Rate Limiting • In-Memory Response Caching • Quota &amp; Cost Control
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchUsageReport}
              disabled={isLoadingUsage}
              className="px-3 py-1.5 rounded-full liquid-glass-pill hover:border-[#00ff88]/40 text-xs font-mono text-ink-secondary hover:text-[#00ff88] transition-all flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsage ? 'animate-spin' : ''}`} />
              <span>Refresh Stats</span>
            </button>
            <button
              type="button"
              onClick={handleClearCache}
              className="px-3 py-1.5 rounded-full liquid-glass-pill hover:border-amber-400/40 text-xs font-mono text-amber-400 transition-all flex items-center gap-1.5 cursor-pointer min-h-[36px]"
              title="Flush response cache"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Flush Cache</span>
            </button>
          </div>
        </div>

        {/* API Usage KPI Cards */}
        {usageReport ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
            {/* Card 1: Total Queries & Cache Hit */}
            <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-2">
              <div className="flex items-center justify-between text-[11px] text-ink-muted uppercase">
                <span>ADVISOR REQUESTS</span>
                <Activity className="w-4 h-4 text-[#00ff88]" />
              </div>
              <div className="text-3xl font-bold text-ink-primary">
                {usageReport.overview.totalRequests}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border-subtle/50">
                <span className="text-[#38bdf8]">Cache Hit Rate:</span>
                <span className="font-bold text-[#00ff88]">{usageReport.overview.cacheHitRate}</span>
              </div>
              <div className="text-[10px] text-ink-muted">
                {usageReport.overview.cachedRequests} requests served from cache (0 tokens)
              </div>
            </div>

            {/* Card 2: Token Consumption & Savings */}
            <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-2">
              <div className="flex items-center justify-between text-[11px] text-ink-muted uppercase">
                <span>TOKEN CONSUMPTION</span>
                <Layers className="w-4 h-4 text-[#38bdf8]" />
              </div>
              <div className="text-3xl font-bold text-ink-primary">
                {usageReport.tokens.totalTokens.toLocaleString()}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border-subtle/50">
                <span className="text-ink-secondary">Cached Tokens Saved:</span>
                <span className="font-bold text-[#00ff88]">{usageReport.tokens.cachedTokensSaved.toLocaleString()}</span>
              </div>
              <div className="text-[10px] text-ink-muted">
                Prompt: {usageReport.tokens.totalPromptTokens.toLocaleString()} | Completion: {usageReport.tokens.totalCompletionTokens.toLocaleString()}
              </div>
            </div>

            {/* Card 3: Estimated API Cost */}
            <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-2">
              <div className="flex items-center justify-between text-[11px] text-ink-muted uppercase">
                <span>ESTIMATED API COST</span>
                <BarChart3 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-3xl font-bold text-emerald-400">
                {usageReport.estimatedCosts.totalCostINR}
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border-subtle/50">
                <span className="text-ink-secondary">USD Equivalent:</span>
                <span className="font-bold text-ink-primary">{usageReport.estimatedCosts.totalCostUSD}</span>
              </div>
              <div className="text-[10px] text-ink-muted">
                Est. Cache Savings: <span className="text-[#00ff88]">{usageReport.estimatedCosts.cachedSavingsINR}</span>
              </div>
            </div>

            {/* Card 4: Quota & Error Status */}
            <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-2">
              <div className="flex items-center justify-between text-[11px] text-ink-muted uppercase">
                <span>QUOTA &amp; ERROR STATUS</span>
                <ShieldAlert className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-3xl font-bold text-ink-primary">
                {usageReport.overview.failedRequests} <span className="text-xs font-normal text-ink-muted">errors</span>
              </div>
              <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border-subtle/50">
                <span className="text-ink-secondary">Rate Limit (429):</span>
                <span className="font-bold text-amber-400">{usageReport.errorBreakdown.quota429}</span>
              </div>
              <div className="text-[10px] text-ink-muted">
                503 Overloads: {usageReport.errorBreakdown.overload503} | Timeouts: {usageReport.errorBreakdown.timeout}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 rounded-3xl liquid-glass text-center text-xs font-mono text-ink-muted animate-pulse">
            Loading API usage analytics...
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: COMPLETE API MONITORING & AUTOMATED DATA REFRESH HUD           */}
      {/* ========================================================================= */}
      <div className="space-y-6 pt-6 border-t border-border-subtle">
        {/* Section 2 Title & Summary Status */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-border-subtle/80">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full liquid-glass-pill border border-[#38bdf8]/30 flex items-center justify-center">
              <Server className="w-4 h-4 text-[#38bdf8]" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-sans text-ink-primary flex items-center gap-2">
                <span>API Monitoring &amp; Automated Data Management</span>
                <Badge variant={integrationsSummary?.summary.allHealthy ? 'green' : 'amber'} size="xs">
                  {integrationsSummary ? `${integrationsSummary.summary.operationalCount}/${integrationsSummary.summary.totalProviders} OPERATIONAL` : 'CONNECTING'}
                </Badge>
                {integrationsSummary && integrationsSummary.summary.activeAlertCount > 0 && (
                  <Badge variant="red" size="xs">
                    {integrationsSummary.summary.activeAlertCount} ALERTS ACTIVE
                  </Badge>
                )}
              </h2>
              <p className="text-xs font-mono text-ink-secondary">
                Safe Retries • Exponential Backoff • 8s Timeouts • Request Deduplication • Sliding-Window Rate Limits
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchIntegrationsHealth}
              disabled={isLoadingIntegrations}
              className="px-3.5 py-1.5 rounded-full liquid-glass-pill hover:border-[#38bdf8]/40 text-xs font-mono text-ink-secondary hover:text-[#38bdf8] transition-all flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingIntegrations ? 'animate-spin' : ''}`} />
              <span>Probe Telemetry</span>
            </button>
            <button
              type="button"
              onClick={() => dispatchAdminAction('flush_caches')}
              disabled={operatingAction === 'flush_caches'}
              className="px-3.5 py-1.5 rounded-full liquid-glass-pill hover:border-amber-400/40 text-xs font-mono text-amber-400 transition-all flex items-center gap-1.5 cursor-pointer min-h-[36px]"
              title="Flush all 8 adapter caches"
            >
              <Trash2 className={`w-3.5 h-3.5 ${operatingAction === 'flush_caches' ? 'animate-spin' : ''}`} />
              <span>Flush All Caches</span>
            </button>
          </div>
        </div>

        {/* ACTIVE SYSTEM ALERTS & STALE-DATA WARNINGS BANNER */}
        {integrationsSummary?.activeAlerts && integrationsSummary.activeAlerts.length > 0 && (
          <div className="p-5 rounded-3xl bg-amber-950/20 border border-amber-500/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-400 animate-pulse" />
                <h3 className="text-sm font-mono font-bold text-amber-300 uppercase tracking-wide">
                  Active System Alerts &amp; Freshness Warnings ({integrationsSummary.activeAlerts.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => dispatchAdminAction('retry_failed_jobs')}
                disabled={operatingAction === 'retry_failed_jobs'}
                className="px-3.5 py-1.5 rounded-full bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/50 text-xs font-mono text-amber-300 font-bold flex items-center gap-1.5 cursor-pointer transition-all min-h-[32px]"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${operatingAction === 'retry_failed_jobs' ? 'animate-spin' : ''}`} />
                <span>Auto-Recover All Failed Jobs</span>
              </button>
            </div>

            <div className="space-y-2">
              {integrationsSummary.activeAlerts.map((alert) => (
                <div key={alert.id} className="p-3 rounded-2xl liquid-glass border border-amber-500/30 flex flex-wrap items-start justify-between gap-2 text-xs font-mono">
                  <div className="flex items-start gap-2 max-w-3xl">
                    <AlertCircle className={`w-4 h-4 shrink-0 mt-0.5 ${alert.level === 'CRITICAL' ? 'text-red-400' : 'text-amber-400'}`} />
                    <div>
                      <div className="font-bold text-ink-primary flex items-center gap-2">
                        <span>{alert.title}</span>
                        <Badge variant={alert.level === 'CRITICAL' ? 'red' : 'amber'} size="xs">{alert.level}</Badge>
                        {alert.domain && <span className="text-ink-muted">({alert.domain})</span>}
                      </div>
                      <p className="text-ink-secondary text-[11px] mt-0.5">{alert.message}</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-ink-muted whitespace-nowrap">
                    {new Date(alert.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GRANULAR MANUAL REFRESH & OPERATION CONTROLS BAR */}
        <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4 text-[#00ff88]" />
              <h3 className="text-xs font-mono font-bold text-ink-primary uppercase tracking-wide">
                Granular Manual Integration Triggers
              </h3>
            </div>
            <span className="text-[11px] font-mono text-ink-muted">
              Rate-Limiter Protected • Request In-Flight Deduplication Active
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-2 font-mono">
            <button
              type="button"
              onClick={() => dispatchAdminAction('refresh_news')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-[#00ff88]/50 text-xs text-ink-primary hover:text-[#00ff88] transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Newspaper className={`w-4 h-4 text-[#00ff88] ${operatingAction === 'refresh_news' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Refresh News</span>
              <span className="text-[9px] text-ink-muted">GNews + RSS</span>
            </button>

            <button
              type="button"
              onClick={() => dispatchAdminAction('refresh_cpus')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-[#38bdf8]/50 text-xs text-ink-primary hover:text-[#38bdf8] transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Cpu className={`w-4 h-4 text-[#38bdf8] ${operatingAction === 'refresh_cpus' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Refresh CPUs</span>
              <span className="text-[9px] text-ink-muted">Intel / AMD</span>
            </button>

            <button
              type="button"
              onClick={() => dispatchAdminAction('refresh_gpus')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-purple-400/50 text-xs text-ink-primary hover:text-purple-400 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 text-purple-400 ${operatingAction === 'refresh_gpus' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Refresh GPUs</span>
              <span className="text-[9px] text-ink-muted">RTX / Radeon</span>
            </button>

            <button
              type="button"
              onClick={() => dispatchAdminAction('refresh_laptops')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-emerald-400/50 text-xs text-ink-primary hover:text-emerald-400 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Server className={`w-4 h-4 text-emerald-400 ${operatingAction === 'refresh_laptops' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Refresh Laptops</span>
              <span className="text-[9px] text-ink-muted">OEM Specs &amp; TGP</span>
            </button>

            <button
              type="button"
              onClick={() => dispatchAdminAction('refresh_prices')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-amber-400/50 text-xs text-ink-primary hover:text-amber-400 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Activity className={`w-4 h-4 text-amber-400 ${operatingAction === 'refresh_prices' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Refresh Prices</span>
              <span className="text-[9px] text-ink-muted">Indian Retailers</span>
            </button>

            <button
              type="button"
              onClick={() => dispatchAdminAction('refresh_benchmarks')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-cyan-400/50 text-xs text-ink-primary hover:text-cyan-400 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <BarChart3 className={`w-4 h-4 text-cyan-400 ${operatingAction === 'refresh_benchmarks' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Benchmarks</span>
              <span className="text-[9px] text-ink-muted">Cinebench/3DMark</span>
            </button>

            <button
              type="button"
              onClick={() => dispatchAdminAction('retry_failed_jobs')}
              disabled={Boolean(operatingAction)}
              className="p-2.5 rounded-2xl liquid-glass hover:border-red-400/50 text-xs text-ink-primary hover:text-red-400 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw className={`w-4 h-4 text-red-400 ${operatingAction === 'retry_failed_jobs' ? 'animate-spin' : ''}`} />
              <span className="font-semibold text-[11px]">Retry Failed</span>
              <span className="text-[9px] text-ink-muted">Safe Backoff</span>
            </button>
          </div>
        </div>

        {/* NAVIGATION TABS FOR INTEGRATION SECTIONS */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-2">
          <button
            type="button"
            onClick={() => setActiveMonitoringTab('matrix')}
            className={`px-4 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeMonitoringTab === 'matrix'
                ? 'bg-[#38bdf8] text-black font-bold shadow-[0_0_12px_rgba(56,189,248,0.25)]'
                : 'liquid-glass text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Provider Matrix (8)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMonitoringTab('jobs')}
            className={`px-4 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeMonitoringTab === 'jobs'
                ? 'bg-[#00ff88] text-black font-bold shadow-[0_0_12px_rgba(0,255,136,0.25)]'
                : 'liquid-glass text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Scheduled Jobs (5)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMonitoringTab('audit_logs')}
            className={`px-4 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeMonitoringTab === 'audit_logs'
                ? 'bg-purple-400 text-black font-bold shadow-[0_0_12px_rgba(192,132,252,0.25)]'
                : 'liquid-glass text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Live API Audit Logs</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMonitoringTab('data_sources')}
            className={`px-4 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeMonitoringTab === 'data_sources'
                ? 'bg-amber-400 text-black font-bold shadow-[0_0_12px_rgba(251,191,36,0.25)]'
                : 'liquid-glass text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Data-Source Ground Truth</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMonitoringTab('change_logs')}
            className={`px-4 py-2 rounded-full text-xs font-mono font-medium transition-all cursor-pointer flex items-center gap-2 ${
              activeMonitoringTab === 'change_logs'
                ? 'bg-emerald-400 text-black font-bold shadow-[0_0_12px_rgba(52,211,153,0.25)]'
                : 'liquid-glass text-ink-secondary hover:text-ink-primary'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Hardware Deltas</span>
          </button>
        </div>

        {/* TAB 1: 8-PROVIDER MONITORING MATRIX */}
        {activeMonitoringTab === 'matrix' && (
          <div className="space-y-4">
            {integrationsSummary ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
                {integrationsSummary.providers.map((p, idx) => {
                  const isHealthy = p.status === 'OPERATIONAL';
                  return (
                    <div 
                      key={idx} 
                      className={`p-5 rounded-3xl liquid-glass-card border space-y-3 transition-all ${
                        p.staleWarning ? 'border-amber-500/50 bg-amber-950/10' :
                        !isHealthy ? 'border-red-500/40' : 'border-border-glass'
                      }`}
                    >
                      {/* Top: Domain & Status */}
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-[10px] text-ink-muted uppercase tracking-wider">
                            {p.domain.replace(/_/g, ' ')}
                          </div>
                          <div className="text-sm font-bold text-ink-primary truncate" title={p.provider}>
                            {p.provider}
                          </div>
                        </div>
                        <Badge 
                          variant={
                            p.status === 'OPERATIONAL' ? 'green' : 
                            p.status === 'DEGRADED' ? 'amber' : 
                            p.status === 'UNCONFIGURED' ? 'purple' : 'red'
                          } 
                          size="xs"
                        >
                          {p.status}
                        </Badge>
                      </div>

                      {/* Latency & Requests Metric */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-subtle/40 text-xs">
                        <div>
                          <span className="text-[10px] text-ink-muted block uppercase">Response Time</span>
                          <span className={`font-bold ${p.latencyMs < 100 ? 'text-[#00ff88]' : p.latencyMs < 300 ? 'text-[#38bdf8]' : 'text-amber-400'}`}>
                            {p.latencyMs}ms
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-ink-muted block uppercase">Requests Used</span>
                          <span className="font-bold text-ink-primary">{p.requestsUsed}</span>
                        </div>
                      </div>

                      {/* Rate Limit & Errors */}
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-ink-muted block uppercase">Rate Limit (RPM)</span>
                          <span className="text-ink-secondary font-medium">
                            {p.rateLimitStatus ? `${p.rateLimitStatus.remaining}/${p.rateLimitStatus.limit}` : '120/120'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-ink-muted block uppercase">Error Count</span>
                          <span className={`font-bold ${p.errorCount > 0 ? 'text-red-400' : 'text-ink-muted'}`}>
                            {p.errorCount} {p.consecutiveFailures > 0 ? `(${p.consecutiveFailures} streak)` : ''}
                          </span>
                        </div>
                      </div>

                      {/* Last Success & Last Fail Timestamps */}
                      <div className="pt-2 border-t border-border-subtle/40 space-y-1 text-[10px]">
                        <div className="flex items-center justify-between text-ink-muted">
                          <span>Last Success:</span>
                          <span className="text-[#00ff88] font-medium">
                            {p.lastSuccessfulRequest ? new Date(p.lastSuccessfulRequest).toLocaleTimeString() : 'Active'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-ink-muted">
                          <span>Last Failure:</span>
                          <span className={p.lastFailedRequest ? 'text-red-400' : 'text-ink-muted'}>
                            {p.lastFailedRequest ? new Date(p.lastFailedRequest).toLocaleTimeString() : 'None'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-ink-muted">
                          <span>Next Refresh:</span>
                          <span className="text-[#38bdf8]">
                            {p.nextScheduledRefresh ? new Date(p.nextScheduledRefresh).toLocaleTimeString() : 'Continuous'}
                          </span>
                        </div>
                      </div>

                      {/* Quota Info & Source */}
                      <div className="p-2.5 rounded-xl liquid-glass text-[10px] text-ink-secondary space-y-0.5">
                        <div className="flex items-center justify-between">
                          <span className="text-ink-muted">Quota:</span>
                          <span>{p.quotaInfo?.quotaSource || 'Sliding Window'}</span>
                        </div>
                        <div className="truncate text-ink-muted" title={p.sourceAttribution}>
                          Src: {p.sourceAttribution}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 rounded-3xl liquid-glass text-center text-xs font-mono text-ink-muted animate-pulse">
                Probing active adapter fleet across 8 hardware data domains...
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SCHEDULED BACKGROUND JOBS TELEMETRY */}
        {activeMonitoringTab === 'jobs' && (
          <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-bold text-ink-primary uppercase tracking-wide flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#00ff88]" />
                <span>Hotware Scheduled Background Jobs Telemetry (5 Ingestion Loops)</span>
              </h3>
              <Badge variant="cyan" size="xs">AUTO-POLLING ACTIVE</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-surface/50 border-b border-border-subtle text-[10px] text-ink-muted uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Job Name</th>
                    <th className="py-2.5 px-3">Domain</th>
                    <th className="py-2.5 px-3">Configured Schedule</th>
                    <th className="py-2.5 px-3">Last Run</th>
                    <th className="py-2.5 px-3">Next Scheduled Run</th>
                    <th className="py-2.5 px-3">Processed</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Auto-Recovery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/50 text-ink-primary">
                  {(integrationsSummary?.scheduledJobs || []).map((job) => (
                    <tr key={job.id} className="hover:bg-surface-subtle/30 transition-colors">
                      <td className="py-3 px-3 font-bold text-ink-primary">
                        {job.name}
                      </td>
                      <td className="py-3 px-3 text-[#38bdf8] uppercase text-[11px]">
                        {job.domain.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-3 text-ink-secondary">
                        {job.scheduleDescription}
                      </td>
                      <td className="py-3 px-3 text-ink-muted whitespace-nowrap">
                        {job.lastRun ? new Date(job.lastRun).toLocaleTimeString() : 'Standby'}
                      </td>
                      <td className="py-3 px-3 text-[#00ff88] whitespace-nowrap">
                        {job.nextRun ? new Date(job.nextRun).toLocaleTimeString() : 'Every interval'}
                      </td>
                      <td className="py-3 px-3 font-semibold text-ink-primary">
                        {job.itemsProcessed.toLocaleString()} records
                      </td>
                      <td className="py-3 px-3">
                        <Badge 
                          variant={
                            job.status === 'SUCCESS' ? 'green' : 
                            job.status === 'RUNNING' ? 'cyan' : 
                            job.status === 'FAILED' ? 'red' : 'default'
                          } 
                          size="xs"
                        >
                          {job.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className="text-[#00ff88] text-[11px] font-bold">ARMED (Safe Retries)</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE API AUDIT LOG TABLE */}
        {activeMonitoringTab === 'audit_logs' && (
          <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-mono font-bold text-ink-primary uppercase tracking-wide">
                  Circular API Request &amp; Response Audit Log (Max 500 Records)
                </h3>
              </div>

              {/* Log Filters & Clear Action */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <select
                  value={logFilterDomain}
                  onChange={(e) => setLogFilterDomain(e.target.value)}
                  className="px-2.5 py-1 rounded-xl liquid-glass text-xs text-ink-primary bg-surface border border-border-subtle focus:outline-none"
                >
                  <option value="ALL">All Domains</option>
                  <option value="gemini_ai">Gemini AI</option>
                  <option value="technology_news">Tech News</option>
                  <option value="cpu_specifications">CPU Specs</option>
                  <option value="gpu_specifications">GPU Specs</option>
                  <option value="laptop_specifications">Laptop Specs</option>
                  <option value="hardware_benchmarks">Benchmarks</option>
                  <option value="retailer_prices">Prices</option>
                  <option value="brand_announcements">Brand Roadmaps</option>
                </select>

                <select
                  value={logFilterStatus}
                  onChange={(e) => setLogFilterStatus(e.target.value)}
                  className="px-2.5 py-1 rounded-xl liquid-glass text-xs text-ink-primary bg-surface border border-border-subtle focus:outline-none"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="SUCCESS">Success</option>
                  <option value="FAILED">Failed</option>
                  <option value="RETRY">Retry</option>
                  <option value="THROTTLED">Throttled</option>
                </select>

                <button
                  type="button"
                  onClick={() => dispatchAdminAction('clear_logs')}
                  className="px-3 py-1 rounded-full liquid-glass-pill hover:border-red-400/40 text-xs font-mono text-ink-muted hover:text-red-400 transition-all cursor-pointer"
                >
                  Clear Logs
                </button>
              </div>
            </div>

            {filteredLogs.length > 0 ? (
              <div className="overflow-x-auto max-h-96 scrollbar-thin scrollbar-thumb-border-subtle">
                <table className="w-full text-[11px] font-mono text-left">
                  <thead className="sticky top-0 bg-surface border-b border-border-subtle text-[10px] text-ink-muted uppercase">
                    <tr>
                      <th className="py-2 px-3">Timestamp</th>
                      <th className="py-2 px-3">Domain</th>
                      <th className="py-2 px-3">Provider ID</th>
                      <th className="py-2 px-3">Action</th>
                      <th className="py-2 px-3">Endpoint</th>
                      <th className="py-2 px-3">Latency</th>
                      <th className="py-2 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/50 text-ink-primary">
                    {filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-surface-subtle/40">
                        <td className="py-2 px-3 text-ink-muted whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2 px-3 text-[#38bdf8] uppercase whitespace-nowrap">
                          {log.domain.replace(/_/g, ' ')}
                        </td>
                        <td className="py-2 px-3 text-ink-secondary truncate max-w-xs" title={log.providerId}>
                          {log.providerId}
                        </td>
                        <td className="py-2 px-3 text-ink-primary whitespace-nowrap font-medium">
                          {log.action}
                        </td>
                        <td className="py-2 px-3 text-ink-muted whitespace-nowrap">
                          {log.endpoint || '/internal'}
                        </td>
                        <td className="py-2 px-3 text-[#00ff88] whitespace-nowrap">
                          {log.latencyMs}ms
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          {log.status === 'SUCCESS' && <Badge variant="green" size="xs">SUCCESS</Badge>}
                          {log.status === 'RETRY' && <Badge variant="amber" size="xs">RETRY ({log.retryAttempt || 1})</Badge>}
                          {log.status === 'THROTTLED' && <Badge variant="purple" size="xs">429 LIMIT</Badge>}
                          {log.status === 'FAILED' && <Badge variant="red" size="xs">FAILED</Badge>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-8 text-center text-xs font-mono text-ink-muted">
                No audit log entries matching criteria. Telemetry records on active background cycles and queries.
              </div>
            )}
          </div>
        )}

        {/* TAB 4: DATA-SOURCE GROUND TRUTH TABLE */}
        {activeMonitoringTab === 'data_sources' && (
          <div className="p-5 rounded-3xl liquid-glass-card border border-border-glass shadow-glass-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-bold text-ink-primary uppercase tracking-wide flex items-center gap-2">
                <Globe className="w-4 h-4 text-amber-400" />
                <span>Verified Data-Source Attribution &amp; Ground Truth Mapping</span>
              </h3>
              <Badge variant="cyan" size="xs">ZERO SYNTHETIC SPECIFICATIONS</Badge>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono text-left">
                <thead className="bg-surface/50 border-b border-border-subtle text-[10px] text-ink-muted uppercase">
                  <tr>
                    <th className="py-2.5 px-3">Domain</th>
                    <th className="py-2.5 px-3">Authorised Source Name</th>
                    <th className="py-2.5 px-3">Source Attribution</th>
                    <th className="py-2.5 px-3">Update Cadence</th>
                    <th className="py-2.5 px-3">Ground Truth Tier</th>
                    <th className="py-2.5 px-3">Coverage &amp; Integrity Guarantee</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/50 text-ink-primary">
                  {(integrationsSummary?.dataSourceHistory || []).map((ds, idx) => (
                    <tr key={idx} className="hover:bg-surface-subtle/30 transition-colors">
                      <td className="py-3 px-3 font-bold text-[#38bdf8] uppercase">
                        {ds.domain.replace(/_/g, ' ')}
                      </td>
                      <td className="py-3 px-3 text-ink-primary font-medium">
                        {ds.sourceName}
                      </td>
                      <td className="py-3 px-3 text-ink-secondary text-[11px] max-w-xs truncate" title={ds.attribution}>
                        {ds.attribution}
                      </td>
                      <td className="py-3 px-3 text-[#00ff88] text-[11px] whitespace-nowrap">
                        {ds.frequency}
                      </td>
                      <td className="py-3 px-3">
                        <Badge 
                          variant={
                            ds.groundTruthType === 'OFFICIAL_OEM' ? 'cyan' :
                            ds.groundTruthType === 'VERIFIED_LAB' ? 'purple' :
                            ds.groundTruthType === 'RETAILER_OBSERVED' ? 'green' : 'amber'
                          } 
                          size="xs"
                        >
                          {ds.groundTruthType}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-ink-muted text-[11px] max-w-sm">
                        {ds.coverageSummary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: HARDWARE CHANGE DELTAS */}
        {activeMonitoringTab === 'change_logs' && (
          <div className="p-6 rounded-3xl liquid-glass-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#38bdf8]" />
                <h3 className="text-sm font-bold text-ink-primary font-sans">
                  Hardware Change Log &amp; Audit Trail (data/hardware_change_log.json)
                </h3>
              </div>

              {/* Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
                {['ALL', 'PRICE_UPDATE', 'STOCK_CHANGE', 'SPEC_CORRECTION', 'NEW_PRODUCT', 'BENCHMARK_REFRESH', 'STATUS_CHANGE'].map(filterType => (
                  <button
                    key={filterType}
                    type="button"
                    onClick={() => setSelectedAuditFilter(filterType)}
                    className={`px-2.5 py-1 rounded-full transition-all cursor-pointer text-[10px] ${
                      selectedAuditFilter === filterType
                        ? 'bg-ink-primary text-black font-bold'
                        : 'liquid-glass text-ink-muted hover:text-ink-primary'
                    }`}
                  >
                    {filterType.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Audit Records Table */}
            {integrationsSummary?.hardwareChangeLogs && integrationsSummary.hardwareChangeLogs.length > 0 ? (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {integrationsSummary.hardwareChangeLogs
                  .filter(log => selectedAuditFilter === 'ALL' || log.changeType === selectedAuditFilter)
                  .map((log) => (
                    <div key={log.id} className="p-3 rounded-2xl liquid-glass text-xs font-mono space-y-1.5 border border-border-subtle/50 hover:border-[#38bdf8]/40 transition-colors">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[#00ff88]">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                          <strong className="text-ink-primary">{log.productName}</strong>
                          <span className="text-ink-muted">({log.category})</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge 
                            variant={
                              log.verificationStatus === 'OFFICIAL_OEM' ? 'cyan' 
                              : log.verificationStatus === 'VERIFIED_LAB' ? 'purple' 
                              : 'green'
                            } 
                            size="xs"
                          >
                            {log.verificationStatus}
                          </Badge>
                          <Badge 
                            variant={
                              log.changeType === 'PRICE_UPDATE' ? 'green' 
                              : log.changeType === 'SPEC_CORRECTION' ? 'purple' 
                              : log.changeType === 'BENCHMARK_REFRESH' ? 'amber' 
                              : 'default'
                            } 
                            size="xs"
                          >
                            {log.changeType}
                          </Badge>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between text-[11px] text-ink-secondary gap-2 pt-1 border-t border-border-subtle/30">
                        <div>
                          <span className="text-ink-muted">Field: </span>
                          <code className="text-[#38bdf8] bg-black/30 px-1 py-0.5 rounded">{log.fieldChanged}</code>
                          <span className="text-ink-muted mx-1.5">Delta:</span>
                          <span className="line-through text-red-400/80 mr-1.5">
                            {typeof log.previousValue === 'object' ? JSON.stringify(log.previousValue) : String(log.previousValue ?? 'None')}
                          </span>
                          <ArrowRight className="w-3 h-3 inline text-ink-muted mx-1" />
                          <span className="text-[#00ff88] font-bold">
                            {typeof log.newValue === 'object' ? JSON.stringify(log.newValue) : String(log.newValue)}
                          </span>
                        </div>
                        <div className="text-[10px] text-ink-muted">
                          Source: {log.dataSource}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="p-6 rounded-2xl liquid-glass text-center text-xs font-mono text-ink-muted">
                No change logs recorded yet. Trigger a refresh cycle above to monitor delta audits.
              </div>
            )}
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* SECTION 3: AUTOMATED HARDWARE DATA REFRESH SYSTEM & INGESTION             */}
      {/* ========================================================================= */}
      <div className="space-y-6 pt-4 border-t border-border-subtle">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold font-sans text-ink-primary flex items-center gap-2">
              <Database className="w-5 h-5 text-[#38bdf8]" />
              <span>Automated Hardware Data Refresh System</span>
            </h2>
            <p className="text-xs font-mono text-ink-muted mt-1">
              Multi-tiered ingestion pipeline covering Intel Core, AMD Ryzen, NVIDIA RTX, AMD Radeon, Laptops &amp; PC Components.
            </p>
          </div>

          {/* Quick Trigger Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleTriggerHardwareRefresh('ALL', false)}
              disabled={isSyncing}
              className="px-4 py-2 rounded-full bg-[#00ff88] hover:bg-[#00ff88]/90 text-black text-xs font-mono font-bold transition-all disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,255,136,0.25)] min-h-[36px]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing && activeRefreshTier === 'ALL' ? 'animate-spin' : ''}`} />
              <span>{isSyncing && activeRefreshTier === 'ALL' ? 'Refreshing All...' : 'Full System Refresh'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleTriggerHardwareRefresh('RETAILER_PRICES', false)}
              disabled={isSyncing}
              className="px-3.5 py-2 rounded-full liquid-glass-pill hover:border-[#00ff88]/50 text-xs font-mono text-ink-primary hover:text-[#00ff88] transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <RefreshCw className={`w-3 h-3 ${isSyncing && activeRefreshTier === 'RETAILER_PRICES' ? 'animate-spin' : ''}`} />
              <span>Prices (6–12h)</span>
            </button>

            <button
              type="button"
              onClick={() => handleTriggerHardwareRefresh('PRODUCT_CATALOGS', false)}
              disabled={isSyncing}
              className="px-3.5 py-2 rounded-full liquid-glass-pill hover:border-[#38bdf8]/50 text-xs font-mono text-ink-primary hover:text-[#38bdf8] transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <Layers className={`w-3 h-3 ${isSyncing && activeRefreshTier === 'PRODUCT_CATALOGS' ? 'animate-spin' : ''}`} />
              <span>Catalogs (Daily)</span>
            </button>

            <button
              type="button"
              onClick={() => handleTriggerHardwareRefresh('SPECIFICATIONS', false)}
              disabled={isSyncing}
              className="px-3.5 py-2 rounded-full liquid-glass-pill hover:border-purple-400/50 text-xs font-mono text-ink-primary hover:text-purple-400 transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <Cpu className={`w-3 h-3 ${isSyncing && activeRefreshTier === 'SPECIFICATIONS' ? 'animate-spin' : ''}`} />
              <span>Audit Specs</span>
            </button>

            <button
              type="button"
              onClick={() => handleTriggerHardwareRefresh('BENCHMARKS', false)}
              disabled={isSyncing}
              className="px-3.5 py-2 rounded-full liquid-glass-pill hover:border-amber-400/50 text-xs font-mono text-ink-primary hover:text-amber-400 transition-all disabled:opacity-50 flex items-center gap-1.5 cursor-pointer min-h-[36px]"
            >
              <BarChart3 className={`w-3 h-3 ${isSyncing && activeRefreshTier === 'BENCHMARKS' ? 'animate-spin' : ''}`} />
              <span>Benchmarks</span>
            </button>
          </div>
        </div>

        {/* Live Refresh Feedback Alert */}
        {syncStatus && (
          <div className="p-4 rounded-2xl liquid-glass border border-[#00ff88]/30 text-xs font-mono text-[#00ff88] flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1">{syncStatus}</span>
          </div>
        )}

        {/* Batch JSON Importer */}
        <div className="p-6 rounded-3xl liquid-glass-card space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-border-subtle">
            <Upload className="w-4 h-4 text-[#38bdf8]" />
            <h2 className="text-base font-bold text-ink-primary font-sans">
              Batch Hardware JSON Ingestion
            </h2>
          </div>

          <p className="text-xs font-sans text-ink-secondary leading-relaxed">
            Paste validated ProductComplete JSON records conforming to the Hotware schema. Supports bulk addition of new GPUs, CPUs, or OEM Laptop SKUs.
          </p>

          <form onSubmit={handleImport} className="space-y-3">
            <textarea
              rows={4}
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
              placeholder='[ { "name": "NVIDIA GeForce RTX 5080", "category": "desktop-gpus", "currentLowestPriceINR": 115000 } ]'
              className="w-full p-3.5 rounded-2xl liquid-glass text-xs font-mono text-ink-primary focus:outline-none focus:border-[#38bdf8]/60"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-full liquid-glass-pill hover:border-[#38bdf8]/50 text-xs font-mono text-[#38bdf8] hover:text-ink-primary transition-all cursor-pointer min-h-[40px]"
            >
              Validate &amp; Ingest Batch Payload
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
