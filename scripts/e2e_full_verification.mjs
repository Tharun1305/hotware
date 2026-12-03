/**
 * Hotware End-to-End System Integration & Audit Verification Script
 */

const BASE_URL = 'http://localhost:3000';

async function runTestSuite() {
  console.log('🚀 Starting Hotware Comprehensive E2E Test Suite...\n');
  let passCount = 0;
  let failCount = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`  ✅ PASS: ${testName} ${details ? '(' + details + ')' : ''}`);
      passCount++;
    } else {
      console.error(`  ❌ FAIL: ${testName} ${details ? '(' + details + ')' : ''}`);
      failCount++;
    }
  }

  // 1. ROUTE INTEGRITY AUDIT
  console.log('📍 1. Testing Core Navigation Routes:');
  const routes = [
    '/',
    '/advisor',
    '/compare',
    '/compare/cpu',
    '/compare/gpu',
    '/compare/laptop',
    '/builder',
    '/explorer',
    '/prices',
    '/watchlist',
    '/news',
    '/brands',
    '/brands/nvidia',
    '/brands/amd',
    '/brands/intel',
    '/glossary',
    '/product/intel-core-i9-14900k',
    '/product/amd-ryzen-7-7800x3d',
    '/product/nvidia-geforce-rtx-4090-desktop',
    '/product/hp-victus-15-fa2303tx',
    '/admin'
  ];

  for (const route of routes) {
    try {
      const res = await fetch(`${BASE_URL}${route}`);
      assert(res.status === 200, `Route HTTP 200: ${route}`, `Status: ${res.status}`);
    } catch (e) {
      assert(false, `Route HTTP 200: ${route}`, e.message);
    }
  }

  // 2. NEWS MODULE API & DISPATCH AUDIT
  console.log('\n📰 2. Testing News Wire API (/api/news):');
  try {
    const res = await fetch(`${BASE_URL}/api/news`);
    assert(res.status === 200, 'News API Endpoint Available', `Status ${res.status}`);
    const data = await res.json();
    assert(data.success === true, 'News API Success Flag');
    assert(data.articles && data.articles.length > 0, 'News Articles Returned', `Count: ${data.articles?.length}`);
    assert(Boolean(data.articles[0].headline), 'Article Has Real Headline', `"${data.articles[0].headline.slice(0, 40)}..."`);
    assert(Boolean(data.articles[0].publisher), 'Article Has Real Publisher', data.articles[0].publisher);
    assert(Boolean(data.articles[0].sourceUrl), 'Article Has Original Source Link');
    assert(Boolean(data.articles[0].publishedAt), 'Article Has Publication Date');
    assert(Boolean(data.articles[0].classification), 'Article Has Classification Badge', data.articles[0].classification);

    // Test filtered news
    const cpuNewsRes = await fetch(`${BASE_URL}/api/news?category=cpu&timeframe=this-month`);
    const cpuNews = await cpuNewsRes.json();
    assert(cpuNews.success === true, 'Category & Timeframe Filtered News API', `Found ${cpuNews.articles?.length} articles`);
  } catch (e) {
    assert(false, 'News API Telemetry', e.message);
  }

  // 3. UNIVERSAL SEARCH REPOSITORY AUDIT
  console.log('\n🔍 3. Testing Universal Search Engine (/api/search):');
  const searchQueries = [
    { q: '14900K', expectedCategory: 'desktop-cpus' },
    { q: '7800X3D', expectedCategory: 'desktop-cpus' },
    { q: 'i5-12450H', expectedCategory: 'laptop-cpus' },
    { q: 'RTX 4090', expectedCategory: 'desktop-gpus' },
    { q: 'RTX 4060 Laptop', expectedCategory: 'laptop-gpus' },
    { q: 'RX 7800 XT', expectedCategory: 'desktop-gpus' },
    { q: 'GTX 1060', expectedCategory: 'desktop-gpus' },
    { q: 'Victus 15', expectedCategory: 'laptops' },
    { q: '990 PRO', expectedCategory: 'ssds' }
  ];

  for (const item of searchQueries) {
    try {
      const res = await fetch(`${BASE_URL}/api/search?q=${encodeURIComponent(item.q)}`);
      assert(res.status === 200, `Search Status for "${item.q}"`);
      const data = await res.json();
      const topMatch = data.results?.[0]?.product;
      assert(
        Boolean(topMatch),
        `Search result found for "${item.q}"`,
        topMatch ? `${topMatch.name} [${topMatch.category}]` : 'None'
      );
    } catch (e) {
      assert(false, `Search query "${item.q}"`, e.message);
    }
  }

  // 4. AI HARDWARE ADVISOR ENDPOINT AUDIT
  console.log('\n🤖 4. Testing AI Hardware Advisor (/api/advisor/chat):');
  try {
    const res = await fetch(`${BASE_URL}/api/advisor/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: 'Recommend a laptop around ₹70,000 for programming, ROS 2 and machine learning with NVIDIA graphics.' }
        ]
      })
    });
    assert(res.status === 200, 'Advisor Chat API HTTP 200');
    const data = await res.json();
    assert(Boolean(data.content), 'Advisor Returned Grounded Content');
    assert(data.content.includes('₹') || data.content.includes('TGP') || data.content.includes('Victus'), 'Advisor Grounded in Verified DB Specs');
    console.log(`     Advisor Snippet: "${data.content.slice(0, 100).replace(/\n/g, ' ')}..."`);
  } catch (e) {
    assert(false, 'Advisor Chat API', e.message);
  }

  // 5. PRICE HISTORICAL TELEMETRY AUDIT
  console.log('\n📈 5. Testing Price Tracking & Retailer Integration:');
  try {
    const res = await fetch(`${BASE_URL}/product/intel-core-i9-14900k`);
    const html = await res.text();
    assert(html.includes('₹') && html.includes('Retail Price History'), 'Product Page Renders Retail Price Telemetry');
    assert(html.includes('Laboratory Benchmarks') || html.includes('Benchmark'), 'Product Page Renders Benchmark Scores');
    assert(html.includes('Retailers In Stock') || html.includes('Verified'), 'Product Page Renders Verified Retailers');
  } catch (e) {
    assert(false, 'Product Page Telemetry', e.message);
  }

  // 6. REFRESH RATE CLEANUP AUDIT
  console.log('\n🧹 6. Testing Refresh-Rate Cleanup:');
  try {
    const res = await fetch(`${BASE_URL}/`);
    const html = await res.text();
    assert(!html.includes('SYNCING DISPLAY...'), 'Display Refresh Rate sync monitor removed from Header');
    assert(!html.includes('TARGET FPS: 120'), 'Forced FPS Target labels removed');
  } catch (e) {
    assert(false, 'Refresh Rate Cleanup', e.message);
  }

  console.log(`\n🏁 Test Suite Finished: ${passCount} Passed, ${failCount} Failed.`);
  process.exit(failCount > 0 ? 1 : 0);
}

runTestSuite();


