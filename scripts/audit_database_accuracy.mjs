import fs from 'fs';
import path from 'path';

async function auditDatabase() {
  console.log('================================================================');
  console.log('HOTWARE DATABASE & DATA ACCURACY AUDIT');
  console.log('================================================================\n');

  console.log('Inspecting data/ directory...');
  const dataDir = path.join(process.cwd(), 'data');
  const files = fs.readdirSync(dataDir);
  console.log('Found files in data/:', files);

  // Fetch all products with high limit
  const res = await fetch('http://localhost:3000/api/search?q=&limit=2000');
  const searchData = await res.json();
  const products = searchData.results?.map(r => r.product) || [];

  console.log(`Auditing ${products.length} products retrieved via search index (total count: ${searchData.totalCount})...`);

  let errors = [];
  let warnings = [];

  const seenIds = new Set();
  const seenSlugs = new Set();
  const seenModelNumbers = new Map();

  let cpuCount = 0;
  let gpuCount = 0;
  let laptopCount = 0;
  let otherDesktopCount = 0;
  let rtxCount = 0;
  let gtxCount = 0;
  let radeonCount = 0;
  let intelCount = 0;
  let amdRyzenCount = 0;

  for (const p of products) {
    // 1. ID & Slug Uniqueness
    if (!p.id) {
      errors.push(`Product missing ID: ${p.name}`);
    } else if (seenIds.has(p.id)) {
      errors.push(`Duplicate product ID detected: ${p.id}`);
    } else {
      seenIds.add(p.id);
    }

    if (!p.slug) {
      errors.push(`Product missing slug: ${p.name}`);
    } else if (seenSlugs.has(p.slug)) {
      errors.push(`Duplicate product slug detected: ${p.slug}`);
    } else {
      seenSlugs.add(p.slug);
    }

    // Model number check
    if (p.modelNumber) {
      if (seenModelNumbers.has(p.modelNumber)) {
        warnings.push(`Potential duplicate modelNumber: ${p.modelNumber} for "${p.name}" (first seen with "${seenModelNumbers.get(p.modelNumber)}")`);
      } else {
        seenModelNumbers.set(p.modelNumber, p.name);
      }
    }

    // 2. Pricing Validation
    if (typeof p.currentLowestPriceINR !== 'number' || p.currentLowestPriceINR <= 0) {
      errors.push(`Invalid price for product ${p.name} (id: ${p.id}): ${p.currentLowestPriceINR}`);
    }
    if (p.priceHistory && Array.isArray(p.priceHistory)) {
      for (const ph of p.priceHistory) {
        if (!ph.date || typeof ph.priceINR !== 'number' || ph.priceINR <= 0) {
          errors.push(`Invalid price history entry for ${p.name}: ${JSON.stringify(ph)}`);
        }
      }
    }

    // 3. Category & Classification Checks
    const cat = p.category;
    if (cat === 'cpus' || cat === 'desktop-cpus' || cat === 'laptop-cpus') {
      cpuCount++;
      if (!p.cpuSpecs) {
        errors.push(`CPU product ${p.name} missing cpuSpecs!`);
      } else {
        if (!p.cpuSpecs.socket && cat === 'desktop-cpus') {
          warnings.push(`Desktop CPU ${p.name} missing socket`);
        }
        if (typeof p.cpuSpecs.totalCores !== 'number' || typeof p.cpuSpecs.threads !== 'number') {
          errors.push(`CPU ${p.name} missing totalCores or threads`);
        }
      }

      // Check family classification
      if (/intel/i.test(p.name)) intelCount++;
      if (/ryzen/i.test(p.name)) amdRyzenCount++;
    } else if (cat === 'gpus' || cat === 'desktop-gpus' || cat === 'laptop-gpus') {
      gpuCount++;
      if (!p.gpuSpecs) {
        errors.push(`GPU product ${p.name} missing gpuSpecs!`);
      } else {
        if (!p.gpuSpecs.vramGB || p.gpuSpecs.vramGB <= 0) {
          errors.push(`GPU ${p.name} invalid VRAM: ${p.gpuSpecs.vramGB}`);
        }
      }

      // Check GPU family classification
      if (/rtx/i.test(p.name)) rtxCount++;
      if (/gtx/i.test(p.name)) gtxCount++;
      if (/radeon/i.test(p.name)) radeonCount++;
    } else if (cat === 'laptops') {
      laptopCount++;
      if (!p.laptopSpecs) {
        errors.push(`Laptop product ${p.name} missing laptopSpecs!`);
      } else {
        if (!p.laptopSpecs.screenSizeInches || !p.laptopSpecs.resolution) {
          warnings.push(`Laptop ${p.name} missing display specs`);
        }
      }
    } else {
      otherDesktopCount++;
    }

    // 4. Benchmarks Validation
    if (p.benchmarks) {
      for (const [suite, score] of Object.entries(p.benchmarks)) {
        if (suite === 'testConfigurationNotes' || suite === 'benchmarkedDate') {
          if (typeof score !== 'string' || !score.trim()) {
            errors.push(`Invalid benchmark annotation for ${p.name} in suite ${suite}`);
          }
        } else {
          if (typeof score !== 'number' || isNaN(score) || score < 0) {
            errors.push(`Invalid benchmark score for ${p.name} in suite ${suite}: ${score}`);
          }
        }
      }
    }
  }

  // 5. News Articles Audit
  console.log('\nAuditing News Articles (/api/news)...');
  const newsRes = await fetch('http://localhost:3000/api/news');
  const newsData = await newsRes.json();
  const articles = newsData.articles || [];
  console.log(`Auditing ${articles.length} news articles...`);

  const seenArticleUrls = new Set();
  const seenArticleIds = new Set();
  let newsDateErrors = 0;
  let lastPublishedAt = Infinity;
  let isSortedDescending = true;

  for (const art of articles) {
    if (!art.id) errors.push(`News article missing id: ${art.title}`);
    if (seenArticleIds.has(art.id)) errors.push(`Duplicate article ID: ${art.id}`);
    seenArticleIds.add(art.id);

    if (art.url) {
      if (seenArticleUrls.has(art.url)) {
        errors.push(`Duplicate news article URL: ${art.url}`);
      }
      seenArticleUrls.add(art.url);
    }

    const pubTime = new Date(art.publishedAt).getTime();
    if (isNaN(pubTime)) {
      errors.push(`Invalid publishedAt date in article: ${art.title} (${art.publishedAt})`);
      newsDateErrors++;
    } else {
      if (pubTime > lastPublishedAt) {
        isSortedDescending = false;
      }
      lastPublishedAt = pubTime;
    }
  }

  console.log('\n--- AUDIT SUMMARY ---');
  console.log(`Total Products in Index: ${products.length}`);
  console.log(`  - CPUs: ${cpuCount} (Intel: ${intelCount}, AMD Ryzen: ${amdRyzenCount})`);
  console.log(`  - GPUs: ${gpuCount} (RTX: ${rtxCount}, GTX: ${gtxCount}, Radeon: ${radeonCount})`);
  console.log(`  - Laptops: ${laptopCount}`);
  console.log(`  - Other PC Components: ${otherDesktopCount}`);
  console.log(`News Articles: ${articles.length} (Sorted chronologically descending: ${isSortedDescending})`);
  console.log(`Total Errors: ${errors.length}`);
  console.log(`Total Warnings: ${warnings.length}`);

  if (errors.length > 0) {
    console.log('\nERRORS FOUND:');
    errors.forEach(e => console.log('  ❌', e));
    process.exit(1);
  } else {
    console.log('\n✅ ALL DATABASE AND DATA ACCURACY CHECKS PASSED PERFECTLY!');
  }
}

auditDatabase().catch(err => {
  console.error('Audit exception:', err);
  process.exit(1);
});
