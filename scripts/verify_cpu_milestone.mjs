import http from 'http';
import fs from 'fs';

function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, data }));
    }).on('error', reject);
  });
}

async function verify() {
  console.log('🧪 Starting Comprehensive CPU Milestone Verification...\n');

  // 1. Verify cpuDatabase.json statistics
  const cpus = JSON.parse(fs.readFileSync('src/data/cpuDatabase.json', 'utf8'));
  console.log(`📊 Total Ingested CPUs: ${cpus.length}`);

  const intel = cpus.filter(c => c.cpuSpecs?.manufacturer === 'Intel');
  const amd = cpus.filter(c => c.cpuSpecs?.manufacturer === 'AMD');

  const desktop = cpus.filter(c => c.category === 'desktop-cpus');
  const laptop = cpus.filter(c => c.category === 'laptop-cpus');

  console.log(`- Intel Core CPUs: ${intel.length}`);
  console.log(`- AMD Ryzen CPUs: ${amd.length}`);
  console.log(`- Desktop CPUs: ${desktop.length}`);
  console.log(`- Laptop CPUs: ${laptop.length}\n`);

  // 2. Strict exclusions audit
  const disallowed = cpus.filter(c => 
    /Xeon|Pentium|Celeron|Atom|Itanium|Core Ultra/i.test(c.name) ||
    /Threadripper|EPYC|Athlon|Sempron|Opteron|Phenom/i.test(c.name)
  );
  console.log(`🔒 Disallowed Hardware Audit: ${disallowed.length === 0 ? 'PASSED (0 illegal processors)' : 'FAILED: ' + disallowed.length}`);

  // 3. Test HTTP Routes on localhost:3000
  const routesToTest = [
    '/compare/cpu',
    '/compare',
    '/explorer?category=desktop-cpus',
    '/explorer?category=laptop-cpus',
    '/product/intel-core-i9-14900k',
    '/product/amd-ryzen-7-7800x3d',
    '/product/intel-core-i5-12450h',
    '/product/amd-ryzen-7-7840hs',
    '/api/search?q=14900K',
    '/api/search?q=7800X3D',
    '/api/search?category=laptop-cpus'
  ];

  console.log('\n🌐 Testing Live HTTP Routes:');
  for (const r of routesToTest) {
    try {
      const res = await fetchUrl(`http://localhost:3000${r}`);
      console.log(`  [HTTP ${res.status}] ${r}`);
      if (res.status !== 200) {
        console.error(`  ❌ Error on route: ${r}`);
      }
    } catch (e) {
      console.error(`  ❌ Network error on route: ${r}`, e.message);
    }
  }

  // 4. Test Search API with required user queries
  const requiredQueries = [
    'Intel Core i5-12450H',
    'Intel Core i5-13420H',
    'Intel Core i7-14650HX',
    'Intel Core i9-14900K',
    'AMD Ryzen 5 5600H',
    'AMD Ryzen 7 7840HS',
    'AMD Ryzen 9 7945HX',
    'AMD Ryzen 5 9600X'
  ];

  console.log('\n🔍 Testing Universal Search Endpoint for Required Models:');
  for (const q of requiredQueries) {
    const res = await fetchUrl(`http://localhost:3000/api/search?q=${encodeURIComponent(q)}`);
    const json = JSON.parse(res.data);
    const topResult = json.results?.[0]?.product;
    if (topResult) {
      console.log(`  ✓ "${q}" -> Found: ${topResult.name} [${topResult.category}]`);
    } else {
      console.log(`  ✗ "${q}" -> NOT FOUND`);
    }
  }

  console.log('\n🏁 Verification Run Complete!');
}

verify().catch(console.error);

