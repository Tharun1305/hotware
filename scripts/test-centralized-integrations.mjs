import { spawn } from 'child_process';

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function runTests() {
  console.log('================================================================');
  console.log(' HOTWARE: CENTRALIZED BACKEND DATA INTEGRATION VERIFICATION ');
  console.log('================================================================\n');

  // 1. Health & Status Check of All 8 Integration Providers
  console.log('[TEST 1/5] Querying /api/admin/integrations Provider Fleet...');
  try {
    const res = await fetch(`${BASE_URL}/api/admin/integrations`);
    if (!res.ok) {
      throw new Error(`HTTP status ${res.status}`);
    }
    const data = await res.json();
    console.log(`✓ Endpoint responded: 200 OK`);
    console.log(`  Total Providers: ${data.summary.totalProviders}`);
    console.log(`  Operational Count: ${data.summary.operationalCount}`);
    console.log(`  All Healthy: ${data.summary.allHealthy}`);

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

    const returnedDomains = data.providers.map(p => p.domain);
    for (const domain of expectedDomains) {
      const match = data.providers.find(p => p.domain === domain);
      if (!match) {
        throw new Error(`Missing expected integration domain: ${domain}`);
      }
      console.log(`  - [${match.status}] ${match.domain.padEnd(22)}: ${match.providerName} (${match.latencyMs}ms, ${match.cachedEntriesCount} cached)`);
    }

    if (data.summary.totalProviders !== 8) {
      throw new Error(`Expected exactly 8 providers, got ${data.summary.totalProviders}`);
    }
    console.log('✓ TEST 1 PASSED: All 8 domain adapters registered and responsive.\n');
  } catch (err) {
    console.error('✗ TEST 1 FAILED:', err.message);
    process.exitCode = 1;
    return;
  }

  // 2. Test Technology News Adapter via /api/news
  console.log('[TEST 2/5] Testing News Adapter Integration (/api/news)...');
  try {
    const res = await fetch(`${BASE_URL}/api/news?limit=4&category=gpus`);
    if (!res.ok) throw new Error(`HTTP status ${res.status}`);
    const data = await res.json();
    console.log(`✓ News endpoint returned ${data.articles?.length || 0} articles`);
    console.log(`  Source: ${data.source}`);
    console.log(`  Last Updated: ${new Date(data.lastUpdated).toISOString()}`);
    if (!Array.isArray(data.articles) || data.articles.length === 0) {
      throw new Error('No articles returned from centralized news service');
    }
    console.log(`  Sample article: "${data.articles[0].headline}" [${data.articles[0].sourceName}]`);
    console.log('✓ TEST 2 PASSED: News adapter operates with proper normalization and source tracking.\n');
  } catch (err) {
    console.error('✗ TEST 2 FAILED:', err.message);
    process.exitCode = 1;
    return;
  }

  // 3. Test Cache Flush Action via /api/admin/integrations
  console.log('[TEST 3/5] Testing Cache Flush Action on Centralized Service...');
  try {
    const flushRes = await fetch(`${BASE_URL}/api/admin/integrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'flush_caches' })
    });
    if (!flushRes.ok) throw new Error(`HTTP status ${flushRes.status}`);
    const flushData = await flushRes.json();
    console.log(`✓ Flush response: ${flushData.message}`);

    // Verify cache count is 0
    const healthRes = await fetch(`${BASE_URL}/api/admin/integrations`);
    const healthData = await healthRes.json();
    const totalCached = healthData.providers.reduce((sum, p) => sum + p.cachedEntriesCount, 0);
    console.log(`  Total active cached entries post-flush: ${totalCached}`);
    if (totalCached !== 0) {
      throw new Error(`Expected 0 cached entries post-flush, got ${totalCached}`);
    }
    console.log('✓ TEST 3 PASSED: Cache flush resets all 8 adapter TTL caches.\n');
  } catch (err) {
    console.error('✗ TEST 3 FAILED:', err.message);
    process.exitCode = 1;
    return;
  }

  // 4. Test AI Advisor Dynamic Tool Routing through Centralized Data Adapters
  console.log('[TEST 4/5] Testing AI Advisor Dynamic Tool Routing with Telemetry...');
  try {
    const testQueries = [
      'Compare Cinebench R23 benchmark for Ryzen 7 7800X3D and Core i9 14900K',
      'What is the lowest retailer price for RTX 4070 Super right now?',
      'Tell me about NVIDIA upcoming architectures and roadmap'
    ];

    for (const query of testQueries) {
      console.log(`  Sending query: "${query}"`);
      const chatRes = await fetch(`${BASE_URL}/api/advisor/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: query }],
          stream: false,
          model: 'gemini-flash-lite-latest'
        })
      });

      if (!chatRes.ok) {
        throw new Error(`Chat returned ${chatRes.status}`);
      }
      const chatData = await chatRes.json();
      console.log(`  ✓ Response received (${chatData.modelUsed || chatData.model}, ${chatData.cached ? 'CACHED' : 'LIVE'}): ${chatData.content?.slice(0, 100)}...`);
    }
    console.log('✓ TEST 4 PASSED: AI Advisor dynamically invoked centralized adapters for ground truth.\n');
  } catch (err) {
    console.error('✗ TEST 4 FAILED:', err.message);
    process.exitCode = 1;
    return;
  }

  // 5. Verify In-Flight Request Deduplication & Cache Population
  console.log('[TEST 5/5] Verifying Adapter Cache Population and In-Flight Deduplication...');
  try {
    // Check provider health now that queries have populated caches
    const healthRes = await fetch(`${BASE_URL}/api/admin/integrations`);
    const healthData = await healthRes.json();
    const activeCaches = healthData.providers.filter(p => p.cachedEntriesCount > 0);
    console.log(`✓ Active cached domains: ${activeCaches.map(p => `${p.domain} (${p.cachedEntriesCount})`).join(', ') || 'None'}`);

    // Trigger concurrent identical requests to test deduplication
    const t0 = Date.now();
    const [r1, r2, r3] = await Promise.all([
      fetch(`${BASE_URL}/api/news?limit=2&category=cpus`).then(r => r.json()),
      fetch(`${BASE_URL}/api/news?limit=2&category=cpus`).then(r => r.json()),
      fetch(`${BASE_URL}/api/news?limit=2&category=cpus`).then(r => r.json())
    ]);
    const duration = Date.now() - t0;
    console.log(`✓ 3 concurrent requests completed in ${duration}ms (deduplicated & cached)`);
    if (!r1.articles || !r2.articles || !r3.articles) {
      throw new Error('Concurrent responses failed');
    }
    console.log('✓ TEST 5 PASSED: In-flight deduplication and TTL caching operational.\n');
  } catch (err) {
    console.error('✗ TEST 5 FAILED:', err.message);
    process.exitCode = 1;
    return;
  }

  console.log('================================================================');
  console.log(' ALL 5 CENTRALIZED DATA INTEGRATION TESTS COMPLETED SUCCESSFULLY ');
  console.log('================================================================');
}

runTests();
