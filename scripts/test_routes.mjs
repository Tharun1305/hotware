async function check(url) {
  try {
    const res = await fetch(url);
    console.log(`[HTTP ${res.status}] ${url}`);
    if (res.status !== 200) {
      const txt = await res.text();
      console.error(txt.slice(0, 300));
    }
  } catch (err) {
    console.error(`FAILED: ${url}`, err.message);
  }
}

async function main() {
  await check('http://localhost:3000/api/search?q=RTX%203050');
  await check('http://localhost:3000/compare/gpu');
  await check('http://localhost:3000/compare/gpu?left=nvidia-geforce-rtx-4060-desktop&right=nvidia-geforce-rtx-4060-laptop-140w');
  await check('http://localhost:3000/product/nvidia-geforce-rtx-5090-desktop');
  await check('http://localhost:3000/product/amd-radeon-rx-9070-xt-desktop');
  await check('http://localhost:3000/product/nvidia-geforce-rtx-3050-8gb-desktop');
  await check('http://localhost:3000/product/amd-radeon-rx-7800-xt');
  await check('http://localhost:3000/explorer');
}

main();

