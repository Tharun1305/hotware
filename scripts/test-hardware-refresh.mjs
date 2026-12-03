/**
 * Test Suite: Automated Hardware Data Refresh System
 * Verifies multi-tier schedules, delta tracking, content hashing, audit logging, and fault-tolerance.
 */

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 HOTWARE AUTOMATED HARDWARE REFRESH SYSTEM TEST SUITE');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  // TEST 1: Refresh Retailer Prices Tier (6–12h Schedule)
  try {
    console.log('Test 1: Triggering Retailer Prices Refresh Tier (/api/cron/refresh-hardware?tier=RETAILER_PRICES)...');
    const res = await fetch(`${BASE_URL}/api/cron/refresh-hardware?tier=RETAILER_PRICES`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    if (data.success && data.tier === 'RETAILER_PRICES' && data.result.productsChecked > 0) {
      console.log(`✅ Passed: Checked ${data.result.productsChecked} products, recorded ${data.result.changesRecorded} deltas, skipped ${data.result.unchangedSkipped} unchanged.`);
      passed++;
    } else {
      throw new Error(`Unexpected response: ${JSON.stringify(data)}`);
    }
  } catch (err) {
    console.error(`❌ Test 1 Failed: ${err.message}`);
    failed++;
  }

  // TEST 2: Content Hashing & Skipping Unchanged Data
  try {
    console.log('\nTest 2: Verifying Delta Detection & Unchanged Content Hashing Skipping...');
    // Re-run immediately without force
    const res = await fetch(`${BASE_URL}/api/cron/refresh-hardware?tier=RETAILER_PRICES`);
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
    const data = await res.json();

    if (data.success && data.result.unchangedSkipped > 0) {
      console.log(`✅ Passed: Content hashing verified! ${data.result.unchangedSkipped}/${data.result.productsChecked} unchanged products skipped without false audit spam.`);
      passed++;
    } else {
      throw new Error(`Expected unchanged products to be skipped, got: ${JSON.stringify(data.result)}`);
    }
  } catch (err) {
    console.error(`❌ Test 2 Failed: ${err.message}`);
    failed++;
  }

  // TEST 3: Product Catalogs & Specification Verification Tiers
  try {
    console.log('\nTest 3: Triggering Catalog Discovery & Specification Audit Tiers...');
    const catRes = await fetch(`${BASE_URL}/api/cron/refresh-hardware?tier=PRODUCT_CATALOGS`);
    const catData = await catRes.json();

    const specRes = await fetch(`${BASE_URL}/api/cron/refresh-hardware?tier=SPECIFICATIONS&force=true`);
    const specData = await specRes.json();

    if (catData.success && specData.success) {
      console.log(`✅ Passed: Catalogs checked (${catData.result.productsChecked} checked, +${catData.result.newProductsAdded} new SKUs). Specs audited (${specData.result.productsChecked} audited, ${specData.result.changesRecorded} verified deltas recorded).`);
      passed++;
    } else {
      throw new Error(`Failed to refresh catalog or specs`);
    }
  } catch (err) {
    console.error(`❌ Test 3 Failed: ${err.message}`);
    failed++;
  }

  // TEST 4: Verified Laboratory Benchmarks Refresh Tier
  try {
    console.log('\nTest 4: Triggering Benchmark Telemetry Refresh Tier (Cinebench R23, 3DMark Time Spy)...');
    const benchRes = await fetch(`${BASE_URL}/api/cron/refresh-hardware?tier=BENCHMARKS&force=true`);
    const benchData = await benchRes.json();

    if (benchData.success && benchData.result.changesRecorded > 0) {
      console.log(`✅ Passed: Benchmarks refreshed with lab suites: ${benchData.result.details.join(', ')}`);
      passed++;
    } else {
      throw new Error(`Benchmark refresh failed: ${JSON.stringify(benchData)}`);
    }
  } catch (err) {
    console.error(`❌ Test 4 Failed: ${err.message}`);
    failed++;
  }

  // TEST 5: Admin Integrations API Telemetry & Audit Trail Verification
  try {
    console.log('\nTest 5: Validating Admin Integrations Telemetry (/api/admin/integrations)...');
    const adminRes = await fetch(`${BASE_URL}/api/admin/integrations`);
    const adminData = await adminRes.json();

    const syncState = adminData.hardwareSyncState;
    const logs = adminData.hardwareChangeLogs;

    if (
      syncState &&
      syncState.summary.totalProductsTracked > 0 &&
      syncState.summary.totalChangesRecorded > 0 &&
      Array.isArray(logs) &&
      logs.length > 0 &&
      logs[0].fieldChanged &&
      logs[0].verificationStatus
    ) {
      console.log(`✅ Passed: Admin HUD received full telemetry:`);
      console.log(`   - Tracked SKUs: ${syncState.summary.totalProductsTracked}`);
      console.log(`   - Fresh Products: ${syncState.summary.freshProductsCount}`);
      console.log(`   - Audited Deltas: ${syncState.summary.totalChangesRecorded}`);
      console.log(`   - Latest Audit: [${logs[0].changeType}] ${logs[0].productName} (${logs[0].fieldChanged}: ${JSON.stringify(logs[0].previousValue)} -> ${JSON.stringify(logs[0].newValue)})`);
      console.log(`   - Verification Source: ${logs[0].dataSource} [${logs[0].verificationStatus}]`);
      passed++;
    } else {
      throw new Error(`Invalid admin telemetry payload: ${JSON.stringify(adminData)}`);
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
