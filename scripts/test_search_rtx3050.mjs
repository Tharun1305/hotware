import { ProviderRegistry } from '../src/lib/providers/ProviderRegistry.js';

async function test() {
  const res = await ProviderRegistry.search('RTX 3050');
  console.log(`Found ${res.results.length} results for "RTX 3050":`);
  res.results.forEach(r => {
    const p = r.product;
    console.log(`- ${p.name} [${p.category}] (ID: ${p.id}, Slug: ${p.slug})`);
  });
}

test();

