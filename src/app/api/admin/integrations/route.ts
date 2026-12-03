import { NextRequest, NextResponse } from 'next/server';
import { centralizedData } from '@/lib/integrations/CentralizedDataService';
import { jobMonitorService } from '@/lib/integrations/JobMonitorService';
import { newsScheduler } from '@/lib/news/newsScheduler';
import { newsStore } from '@/lib/news/newsStore';
import { hardwareScheduler } from '@/lib/refresh/hardwareScheduler';
import { hardwareChangeStore } from '@/lib/refresh/hardwareChangeStore';
import { RefreshTier } from '@/lib/refresh/types';

export const runtime = 'nodejs';

/**
 * Validates admin authorization from request headers.
 * Accepts 'x-admin-token: hw-admin-2026' or 'Authorization: Bearer hw-admin-2026'.
 */
function verifyAdminAuth(req: NextRequest): boolean {
  const token = req.headers.get('x-admin-token') || 
                req.headers.get('authorization')?.replace('Bearer ', '');
  
  if (token === 'hw-admin-2026') return true;

  // In non-production, allow only if no token was sent from localhost (e.g. dev browser)
  if (process.env.NODE_ENV !== 'production' && !token) {
    const host = req.headers.get('host') || '';
    if (host.includes('localhost') || host.includes('127.0.0.1')) {
      return true;
    }
  }

  return false;
}

export async function GET(req: NextRequest) {
  try {
    const health = await centralizedData.getHealthSummary();
    const operationalCount = health.filter(h => h.status === 'OPERATIONAL').length;
    const degradedCount = health.filter(h => h.status === 'DEGRADED').length;
    const offlineCount = health.filter(h => h.status === 'OFFLINE').length;
    
    // Scheduled background jobs & alert telemetry
    const scheduledJobs = jobMonitorService.getScheduledJobs();
    const activeAlerts = jobMonitorService.getActiveAlerts();
    const recentLogs = jobMonitorService.getApiLogs({ limit: 100 });
    const dataSourceHistory = jobMonitorService.getDataSourceHistory();

    const hardwareSyncState = hardwareChangeStore.getSyncState();
    const changeLogs = hardwareChangeStore.getChangeLogs({ limit: 50 });

    return NextResponse.json({
      summary: {
        totalProviders: health.length,
        operationalCount,
        degradedCount,
        offlineCount,
        allHealthy: operationalCount === health.length,
        activeAlertCount: activeAlerts.length,
        timestamp: Date.now()
      },
      providers: health,
      scheduledJobs,
      activeAlerts,
      recentLogs,
      dataSourceHistory,
      newsSyncState: newsStore.getSyncState(),
      newsScheduler: newsScheduler.getStatus(),
      hardwareSyncState,
      hardwareScheduler: hardwareScheduler.getStatus(),
      hardwareChangeLogs: changeLogs
    }, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({
      error: 'Failed to retrieve provider health metrics and telemetry',
      details: err.message
    }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!verifyAdminAuth(req)) {
      return NextResponse.json({ error: 'Unauthorized: Valid admin operator token required.' }, { status: 401 });
    }

    const body = await req.json();
    const { action } = body;

    // Granular Manual Controls

    if (action === 'refresh_news' || action === 'sync_news') {
      const result = await centralizedData.refreshNews();
      return NextResponse.json({
        success: result.success,
        message: result.message,
        articlesAdded: result.count,
        newsSyncState: newsStore.getSyncState()
      });
    }

    if (action === 'refresh_cpus') {
      const result = await centralizedData.refreshCpuSpecs();
      return NextResponse.json({
        success: result.success,
        message: result.message,
        count: result.count
      });
    }

    if (action === 'refresh_gpus') {
      const result = await centralizedData.refreshGpuSpecs();
      return NextResponse.json({
        success: result.success,
        message: result.message,
        count: result.count
      });
    }

    if (action === 'refresh_laptops') {
      const result = await centralizedData.refreshLaptopSpecs();
      return NextResponse.json({
        success: result.success,
        message: result.message,
        count: result.count
      });
    }

    if (action === 'refresh_prices') {
      const result = await centralizedData.refreshRetailerPrices();
      return NextResponse.json({
        success: result.success,
        message: result.message,
        count: result.count
      });
    }

    if (action === 'refresh_benchmarks') {
      const result = await centralizedData.refreshBenchmarks();
      return NextResponse.json({
        success: result.success,
        message: result.message,
        count: result.count
      });
    }

    if (action === 'retry_failed_jobs') {
      const result = await jobMonitorService.retryFailedJobs();
      return NextResponse.json({
        success: true,
        message: `Recovery initiated: retried ${result.retriedCount} jobs, ${result.successCount} recovered successfully.`,
        details: result
      });
    }

    if (action === 'flush_caches') {
      centralizedData.flushAllCaches();
      return NextResponse.json({
        success: true,
        message: 'All 8 centralized adapter caches have been successfully flushed.'
      });
    }

    if (action === 'clear_logs') {
      jobMonitorService.clearLogs();
      return NextResponse.json({
        success: true,
        message: 'All API monitoring audit logs cleared successfully.'
      });
    }

    // Existing hardware tier sync
    if (action === 'refresh_hardware') {
      const tier = (body.tier || 'ALL').toUpperCase() as RefreshTier;
      const force = Boolean(body.force);
      const result = await hardwareScheduler.runNow(tier, force);
      const syncState = hardwareChangeStore.getSyncState();

      return NextResponse.json({
        success: true,
        message: `Hardware refresh successfully triggered for tier: ${tier}`,
        result,
        hardwareSyncState: syncState,
        recentChanges: hardwareChangeStore.getChangeLogs({ limit: 20 })
      });
    }

    if (action === 'get_change_logs') {
      const { category, changeType, limit } = body;
      const logs = hardwareChangeStore.getChangeLogs({
        category,
        changeType,
        limit: limit ? Number(limit) : 50
      });
      return NextResponse.json({
        success: true,
        logs,
        total: logs.length
      });
    }

    return NextResponse.json({ error: `Unknown action: ${action}` }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({
      error: 'Failed to execute integration admin action',
      details: err.message
    }, { status: 500 });
  }
}
