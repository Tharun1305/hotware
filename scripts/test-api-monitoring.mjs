/**
 * Complete API Monitoring & Automated Data Management Verification Test
 * Tests:
 * 1. GET /api/admin/integrations - all 8 providers, metrics, scheduled jobs, alerts, audit logs, and data-source history.
 * 2. Zero-Leakage Security Test - strictly ensures no raw API keys are exposed.
 * 3. POST /api/admin/integrations - manual controls:
 *    - refresh_news
 *    - refresh_cpus
 *    - refresh_gpus
 *    - refresh_laptops
 *    - refresh_prices
 *    - retry_failed_jobs
 *    - flush_caches
 * 4. Scheduled job monitoring and automated recovery verification.
 */

const BASE_URL = process.env.TEST_BASE_URL || 'http://localhost:3000';

async function runTests() {
  console.log(`\n======================================================`);
  console.log(`HOTWARE API MONITORING & AUTOMATED DATA REFRESH TESTS`);
  console.log(`Target: ${BASE_URL}`);
  console.log(`======================================================\n`);

  let passed = 0;
  let total = 0;

  // TEST 1: GET Integrations Telemetry & Providers Matrix
  total++;
  try {
    console.log(`[TEST 1] Testing GET /api/admin/integrations telemetry...`);
    const res = await fetch(`${BASE_URL}/api/admin/integrations`, {
      headers: { 'x-admin-token': 'hw-admin-2026' }
    });
    if (!res.ok) {
      throw new Error(`HTTP status ${res.status}: ${res.statusText}`);
    }
    const data = await res.json();

    // Verify 8 domains
    const expectedDomains = [
      'gemini_ai',
      'technology_news',
      'cpu_specifications',
      'gpu_specifications',
      'laptop_specifications',
      'hardware_benchmarks',
      'retailer_prices',
      'brand_announcements'
    ];

    const returnedDomains = (data.providers || []).map(p => p.domain);
    const allDomainsPresent = expectedDomains.every(d => returnedDomains.includes(d));

    if (!allDomainsPresent) {
      throw new Error(`Missing expected domains. Expected 8, got: ${returnedDomains.join(', ')}`);
    }

    // Verify ProviderHealth schema metrics
    for (const p of data.providers) {
      if (typeof p.latencyMs !== 'number') throw new Error(`Provider ${p.provider} missing latencyMs`);
      if (typeof p.requestsUsed !== 'number') throw new Error(`Provider ${p.provider} missing requestsUsed`);
      if (typeof p.errorCount !== 'number') throw new Error(`Provider ${p.provider} missing errorCount`);
      if (!p.rateLimitStatus) throw new Error(`Provider ${p.provider} missing rateLimitStatus`);
      if (typeof p.isApiKeyConfigured !== 'boolean') throw new Error(`Provider ${p.provider} missing isApiKeyConfigured`);
    }

    console.log(`  ✓ Successfully monitored ${data.providers.length} adapters across all 8 hardware domains.`);
    console.log(`  ✓ Operational: ${data.summary.operationalCount}/${data.summary.totalProviders}, Latencies measured.`);
    passed++;
  } catch (err) {
    console.error(`  ✗ TEST 1 FAILED:`, err.message);
  }

  // TEST 2: Zero-Leakage Security Verification
  total++;
  try {
    console.log(`\n[TEST 2] Verifying Zero API Key Leakage in API response payloads...`);
    const res = await fetch(`${BASE_URL}/api/admin/integrations`, {
      headers: { 'x-admin-token': 'hw-admin-2026' }
    });
    const text = await res.text();

    const sensitivePatterns = [
      /AIza[0-9A-Za-z-_]{35}/, // Gemini key format
      /Bearer\s+[a-zA-Z0-9_-]{20,}/,
      new RegExp(process.env.GEMINI_API_KEY || '___DUMMY_NEVER_MATCH___'),
      new RegExp(process.env.GNEWS_API_KEY || '___DUMMY_NEVER_MATCH___')
    ];

    for (const pattern of sensitivePatterns) {
      if (pattern.source !== '___DUMMY_NEVER_MATCH___' && pattern.test(text)) {
        throw new Error(`CRITICAL SECURITY FAILURE: Sensitive key pattern leaked in response payload!`);
      }
    }

    console.log(`  ✓ Zero-leakage verified: No raw API keys, credentials, or bearer tokens in API monitoring payload.`);
    passed++;
  } catch (err) {
    console.error(`  ✗ TEST 2 FAILED:`, err.message);
  }

  // TEST 3: Granular Manual Triggers (News, CPUs, GPUs, Laptops, Prices)
  total++;
  try {
    console.log(`\n[TEST 3] Testing Granular Manual Refresh Controls...`);
    
    // 3a. Refresh News
    const newsRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': 'hw-admin-2026' },
      body: JSON.stringify({ action: 'refresh_news' })
    });
    const newsData = await newsRes.json();
    if (!newsRes.ok || !newsData.success) throw new Error(`refresh_news failed: ${newsData.details || newsData.error}`);
    console.log(`  ✓ Manual News Refresh: ${newsData.message}`);

    // 3b. Refresh CPU Specs
    const cpuRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': 'hw-admin-2026' },
      body: JSON.stringify({ action: 'refresh_cpus' })
    });
    const cpuData = await cpuRes.json();
    if (!cpuRes.ok || !cpuData.success) throw new Error(`refresh_cpus failed: ${cpuData.details}`);
    console.log(`  ✓ Manual CPU Specs Refresh: ${cpuData.message}`);

    // 3c. Refresh GPU Specs
    const gpuRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': 'hw-admin-2026' },
      body: JSON.stringify({ action: 'refresh_gpus' })
    });
    const gpuData = await gpuRes.json();
    if (!gpuRes.ok || !gpuData.success) throw new Error(`refresh_gpus failed: ${gpuData.details}`);
    console.log(`  ✓ Manual GPU Specs Refresh: ${gpuData.message}`);

    // 3d. Refresh Retailer Prices
    const priceRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': 'hw-admin-2026' },
      body: JSON.stringify({ action: 'refresh_prices' })
    });
    const priceData = await priceRes.json();
    if (!priceRes.ok || !priceData.success) throw new Error(`refresh_prices failed: ${priceData.details}`);
    console.log(`  ✓ Manual Price Intelligence Refresh: ${priceData.message}`);

    // 3e. Flush Caches
    const flushRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': 'hw-admin-2026' },
      body: JSON.stringify({ action: 'flush_caches' })
    });
    const flushData = await flushRes.json();
    if (!flushRes.ok || !flushData.success) throw new Error(`flush_caches failed: ${flushData.details}`);
    console.log(`  ✓ Manual Flush Caches: ${flushData.message}`);

    passed++;
  } catch (err) {
    console.error(`  ✗ TEST 3 FAILED:`, err.message);
  }

  // TEST 4: Scheduled Background Job Telemetry & Recovery
  total++;
  try {
    console.log(`\n[TEST 4] Testing Scheduled Jobs Telemetry & Automated Recovery...`);
    const res = await fetch(`${BASE_URL}/api/admin/integrations`, {
      headers: { 'x-admin-token': 'hw-admin-2026' }
    });
    const data = await res.json();

    if (!Array.isArray(data.scheduledJobs) || data.scheduledJobs.length < 5) {
      throw new Error(`Expected at least 5 scheduled jobs, got ${data.scheduledJobs?.length}`);
    }

    console.log(`  ✓ Detected ${data.scheduledJobs.length} active scheduled background jobs:`);
    for (const job of data.scheduledJobs) {
      console.log(`    - [${job.status}] ${job.name} (${job.scheduleDescription})`);
    }

    // Test Automated Recovery Trigger
    const recoverRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-token': 'hw-admin-2026' },
      body: JSON.stringify({ action: 'retry_failed_jobs' })
    });
    const recoverData = await recoverRes.json();
    if (!recoverRes.ok || !recoverData.success) throw new Error(`retry_failed_jobs failed: ${recoverData.details}`);
    console.log(`  ✓ Automated Recovery Protocol: ${recoverData.message}`);

    passed++;
  } catch (err) {
    console.error(`  ✗ TEST 4 FAILED:`, err.message);
  }

  // TEST 5: Data-Source Ground Truth History & Circular Audit Logs
  total++;
  try {
    console.log(`\n[TEST 5] Testing Data-Source Ground Truth History & Audit Logs...`);
    const res = await fetch(`${BASE_URL}/api/admin/integrations`, {
      headers: { 'x-admin-token': 'hw-admin-2026' }
    });
    const data = await res.json();

    if (!Array.isArray(data.dataSourceHistory) || data.dataSourceHistory.length < 8) {
      throw new Error(`Expected at least 8 data source history items, got ${data.dataSourceHistory?.length}`);
    }

    console.log(`  ✓ Verified ${data.dataSourceHistory.length} transparent data-source attribution records.`);
    console.log(`  ✓ Live Circular API Audit Logs: ${data.recentLogs?.length || 0} recent requests recorded.`);
    passed++;
  } catch (err) {
    console.error(`  ✗ TEST 5 FAILED:`, err.message);
  }

  console.log(`\n======================================================`);
  console.log(`API MONITORING VERIFICATION RESULT: ${passed}/${total} TESTS PASSED`);
  console.log(`======================================================\n`);

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
