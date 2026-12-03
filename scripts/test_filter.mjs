import fs from 'fs';

const csvPath = 'd:/hotware.in/data/gpu_data.csv';
const content = fs.readFileSync(csvPath, 'utf8');

function parseCSV(text) {
  const lines = [];
  let row = [];
  let inQuotes = false;
  let current = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(current.trim());
      if (row.some(field => field.length > 0)) {
        lines.push(row);
      }
      row = [];
      current = '';
    } else {
      current += char;
    }
  }
  if (current.length > 0 || row.length > 0) {
    row.push(current.trim());
    lines.push(row);
  }
  return lines;
}

const parsed = parseCSV(content);
const headers = parsed[0];
const rows = parsed.slice(1).map(r => {
  const obj = {};
  headers.forEach((h, idx) => {
    obj[h] = r[idx] || '';
  });
  return obj;
});

// Let's test filtering:
// 1. GeForce RTX
const geforceRtx = rows.filter(r => {
  const n = r['Product Name'];
  return n.startsWith('GeForce RTX') && !n.includes('Engineering Sample');
});

// 2. GeForce GTX
const geforceGtx = rows.filter(r => {
  const n = r['Product Name'];
  return n.startsWith('GeForce GTX') && !n.includes('Engineering Sample');
});

// 3. AMD Radeon
// Consumer Radeon families requested:
// - Radeon RX 500 series
// - Radeon RX 5000 series
// - Radeon RX 6000 series
// - Radeon RX 7000 series
// - Older consumer Radeon generations available in the data (Radeon RX 400, Radeon R9, R7, HD, etc.)
// Exclude FirePro, FireStream, Apple, console, or non-Radeon
const amdRadeon = rows.filter(r => {
  const n = r['Product Name'];
  if (!n.includes('Radeon')) return false;
  // Exclude FirePro, Radeon Pro (workstation), Instinct, Sky, Embedded (unless standard RX), Apple
  if (n.includes('FirePro') || n.includes('FireStream') || n.includes('Instinct') || n.includes('Sky ') || n.includes('Apple')) return false;
  if (n.startsWith('Radeon Pro ')) return false;
  // Exclude Console APUs or Never Released prototypes if unwanted
  if (r['Released'] === 'Never Released') return false;
  return true;
});

console.log('GeForce RTX count:', geforceRtx.length);
console.log('GeForce GTX count:', geforceGtx.length);
console.log('AMD Radeon count (all consumer):', amdRadeon.length);

// Specifically Radeon RX:
const amdRadeonRx = amdRadeon.filter(r => r['Product Name'].includes('RX') || r['Product Name'].includes('Vega') || r['Product Name'].includes('VII'));
console.log('AMD Radeon RX / Vega / VII count:', amdRadeonRx.length);

// Let's see some laptop detection criteria
function isLaptop(r) {
  const name = r['Product Name'];
  const bus = r['Bus'];
  return (
    name.includes('Mobile') ||
    name.includes('Max-Q') ||
    name.includes('Laptop') ||
    bus.includes('MXM') ||
    name.endsWith('M') ||
    name.endsWith('S') ||
    name.includes('M XT')
  );
}

const rtxLaptop = geforceRtx.filter(isLaptop);
const rtxDesktop = geforceRtx.filter(r => !isLaptop(r));
console.log(`RTX Desktop: ${rtxDesktop.length}, RTX Laptop: ${rtxLaptop.length}`);

const gtxLaptop = geforceGtx.filter(isLaptop);
const gtxDesktop = geforceGtx.filter(r => !isLaptop(r));
console.log(`GTX Desktop: ${gtxDesktop.length}, GTX Laptop: ${gtxLaptop.length}`);

