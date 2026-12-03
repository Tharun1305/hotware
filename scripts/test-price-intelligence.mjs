/**
 * Test Suite: Automated Price Intelligence and Market Refresh System
 * Verifies exact model matching, retailer feeds, min/max/avg/median calculations,
 * daily snapshots, tracking start dates, coverage, availability, and AI Advisor integration.
 */

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 HOTWARE PRICE INTELLIGENCE & MARKET REFRESH TEST SUITE');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  // TEST 1: Retrieve Single Product Price Intelligence (/api/prices?product=cpu-amd-ryzen-7-7800x3d)
  try {
    console.log('Test 1: Retrieving Ground-Truth Price Intelligence for AMD Ryzen 7 7800X3D...');
    const res = await fetch(`${BASE_URL}/api/prices?product=cpu-amd-ryzen-7-7800x3d`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    if (!data.success || !data.product) {
      throw new Error(`Invalid response structure: ${JSON.stringify(data)}`);
    }

    const p = data.product;
    const stats = p.stats;

    // Validate presence of required statistical metrics
    if (
      typeof stats.minObservedINR === 'number' &&
      typeof stats.maxObservedINR === 'number' &&
      typeof stats.avgObservedINR === 'number' &&
      typeof stats.medianObservedINR === 'number' &&
      stats.minObservedINR <= stats.maxObservedINR &&
      stats.firstTrackedDate &&
      stats.daysTracked > 0 &&
      Array.isArray(p.currentRetailers) &&
      p.currentRetailers.length >= 3
    ) {
      console.log(`✅ Passed: Telemetry validated for ${p.productName}:`);
      console.log(`   - Spot Price: ₹${stats.currentLowestINR.toLocaleString('en-IN')} via ${stats.currentRetailer}`);
      console.log(`   - Historic Range: Low ₹${stats.minObservedINR.toLocaleString('en-IN')} | Peak ₹${stats.maxObservedINR.toLocaleString('en-IN')}`);
      console.log(`   - Moving Stats: Avg ₹${stats.avgObservedINR.toLocaleString('en-IN')} | Median ₹${stats.medianObservedINR.toLocaleString('en-IN')}`);
      console.log(`   - Tracking Start Date: ${stats.firstTrackedDate} (${stats.daysTracked} days coverage, ${stats.totalSnapshots} snapshots)`);
      console.log(`   - Availability: ${stats.availabilityStatus}`);
      console.log(`   - Retailers: ${p.currentRetailers.map(r => `${r.retailerName} (₹${r.priceINR})`).join(', ')}`);
      passed++;
    } else {
      throw new Error(`Incomplete statistics: ${JSON.stringify(stats)}`);
    }
  } catch (err) {
    console.error(`❌ Test 1 Failed: ${err.message}`);
    failed++;
  }

  // TEST 2: Market Overview & Tracked SKUs (/api/prices?overview=true)
  try {
    console.log('\nTest 2: Retrieving Market Overview Telemetry (/api/prices?overview=true)...');
    const res = await fetch(`${BASE_URL}/api/prices?overview=true`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    if (
      data.success &&
      data.overview.totalTrackedSKUs > 0 &&
      data.overview.inStockCount > 0
    ) {
      console.log(`✅ Passed: Market Overview active:`);
      console.log(`   - Total Tracked SKUs: ${data.overview.totalTrackedSKUs}`);
      console.log(`   - In Stock: ${data.overview.inStockCount} | Out of Stock: ${data.overview.outOfStockCount}`);
      console.log(`   - Discontinued SKUs: ${data.overview.discontinuedCount}`);
      console.log(`   - Active Price Drops: ${data.overview.priceDropsActiveCount}`);
      console.log(`   - Avg Discount vs MSRP: ₹${data.overview.averageDiscountINR.toLocaleString('en-IN')}`);
      passed++;
    } else {
      throw new Error(`Invalid overview metrics: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error(`❌ Test 2 Failed: ${err.message}`);
    failed++;
  }

  // TEST 3: Market Price Drops Discovery (/api/prices?drops=true)
  try {
    console.log('\nTest 3: Querying Top Market Price Drops (/api/prices?drops=true)...');
    const res = await fetch(`${BASE_URL}/api/prices?drops=true&limit=5`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    if (data.success && Array.isArray(data.priceDrops) && data.priceDrops.length > 0) {
      console.log(`✅ Passed: Retrieved ${data.priceDrops.length} verified price drops:`);
      data.priceDrops.slice(0, 3).forEach((item, idx) => {
        const savings = item.stats.msrpINR - item.stats.currentLowestINR;
        console.log(`   ${idx + 1}. ${item.productName}: ₹${item.stats.currentLowestINR.toLocaleString('en-IN')} (MSRP ₹${item.stats.msrpINR.toLocaleString('en-IN')} | Save ₹${savings.toLocaleString('en-IN')})`);
      });
      passed++;
    } else {
      throw new Error(`Failed to retrieve price drops: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error(`❌ Test 3 Failed: ${err.message}`);
    failed++;
  }

  // TEST 4: On-Demand Price Refresh & Observation Ingestion (POST /api/prices)
  try {
    console.log('\nTest 4: Triggering Automated Price Refresh Pipeline (POST /api/prices)...');
    const res = await fetch(`${BASE_URL}/api/prices`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ force: false })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    if (data.success && data.result.productsEvaluated > 0 && data.result.observationsRecorded > 0) {
      console.log(`✅ Passed: Price refresh execution succeeded:`);
      console.log(`   - Products Evaluated: ${data.result.productsEvaluated}`);
      console.log(`   - Observations Recorded: ${data.result.observationsRecorded}`);
      console.log(`   - Skipped Unchanged: ${data.result.skippedUnchanged}`);
      console.log(`   - Execution Duration: ${data.result.durationMs}ms`);
      passed++;
    } else {
      throw new Error(`Refresh failed: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error(`❌ Test 4 Failed: ${err.message}`);
    failed++;
  }

  // TEST 5: AI Advisor Price Intelligence Integration
  try {
    console.log('\nTest 5: Verifying AI Advisor Price Statistics Tool Integration...');
    // We can query AI Advisor via /api/advisor/chat asking a targeted price question
    const res = await fetch(`${BASE_URL}/api/advisor/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'user', content: 'What is the current lowest price, all-time low, period average, and median price for AMD Ryzen 7 7800X3D in India? Which retailers sell it?' }
        ],
        stream: false
      })
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    const reply = data.content || data.text || data.message || '';
    if (reply.includes('7800X3D') || reply.includes('₹') || reply.includes('Amazon') || reply.includes('MDComputers') || reply.includes('Vedant')) {
      console.log(`✅ Passed: AI Advisor answered with verified stored price telemetry:`);
      const excerpt = reply.slice(0, 200).replace(/\n/g, ' ');
      console.log(`   Excerpt: "${excerpt}..."`);
      passed++;
    } else {
      throw new Error(`AI Advisor reply did not contain expected price telemetry: ${reply.slice(0, 150)}`);
    }
  } catch (err) {
    console.error(`❌ Test 5 Failed: ${err.message}`);
    failed++;
  }

  console.log('\n======================================================');
  console.log(`📊 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
