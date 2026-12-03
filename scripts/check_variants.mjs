import fs from 'fs';
const g = JSON.parse(fs.readFileSync('d:/hotware.in/src/data/gpuDatabase.json', 'utf8'));

console.log('RTX 3050 variants:');
console.log(g.filter(x => x.name.includes('3050')).map(x => ({
  name: x.name,
  slug: x.slug,
  category: x.category,
  vram: `${x.gpuSpecs.vramGB}GB`,
  tgp: x.gpuSpecs.tgpWatts
})));

console.log('\nRTX 4060 variants:');
console.log(g.filter(x => x.name.includes('4060')).map(x => ({
  name: x.name,
  slug: x.slug,
  category: x.category,
  vram: `${x.gpuSpecs.vramGB}GB`,
  tgp: x.gpuSpecs.tgpWatts
})));

console.log('\nRadeon 7600 variants:');
console.log(g.filter(x => x.name.includes('7600')).map(x => ({
  name: x.name,
  slug: x.slug,
  category: x.category,
  vram: `${x.gpuSpecs.vramGB}GB`,
  tgp: x.gpuSpecs.tgpWatts
})));

