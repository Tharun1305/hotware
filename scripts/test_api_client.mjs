async function query(term) {
  const res = await fetch(`http://localhost:3000/api/search?q=${encodeURIComponent(term)}`);
  const data = await res.json();
  console.log(`\n=== SEARCH: "${term}" (${data.results.length} results) ===`);
  data.results.forEach(r => {
    const p = r.product;
    const isLap = p.gpuSpecs?.isLaptopGPU || p.category === 'laptop-gpus';
    const tag = isLap ? 'LAPTOP GPU' : 'DESKTOP GPU';
    console.log(`[${tag}] ${p.name} | ${p.gpuSpecs?.vramGB}GB | TGP: ${p.gpuSpecs?.tgpWatts?.typical}W | ${p.currentLowestPriceINR} INR`);
  });
}

async function main() {
  await query('RTX 3050');
  await query('RTX 4060');
  await query('RX 7600');
  await query('RTX 5090');
  await query('RX 9070');
}

main();

