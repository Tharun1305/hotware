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
  '/product/intel-core-i9-14900k',
  '/product/amd-ryzen-7-7800x3d',
  '/product/nvidia-geforce-rtx-4090-desktop',
  '/api/news',
  '/api/search?q=rtx'
];

async function check() {
  let allOk = true;
  for (const r of routes) {
    try {
      const res = await fetch('http://localhost:3000' + r);
      if (res.ok) {
        console.log(`✅ ${r} -> ${res.status}`);
      } else {
        console.log(`❌ ${r} -> ${res.status}`);
        allOk = false;
      }
    } catch (err) {
      console.log(`❌ ${r} -> ERROR: ${err.message}`);
      allOk = false;
    }
  }
  console.log('\n--- VERIFICATION RESULT ---');
  console.log('All tested routes OK:', allOk);
}

check();
