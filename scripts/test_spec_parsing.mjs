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
const rawRows = parsed.slice(1).map(r => {
  const obj = {};
  headers.forEach((h, idx) => {
    obj[h] = (r[idx] || '').trim();
  });
  return obj;
});

const candidateRows = rawRows.filter(r => {
  const name = r['Product Name'];
  const released = r['Released'];

  if (released === 'Never Released') return false;
  if (name.includes('Engineering Sample')) return false;

  if (name.startsWith('Intel') || name.includes('Arc ') || name.includes('Iris ') || name.includes('UHD Graphics')) return false;
  if (name.startsWith('Quadro') || name.startsWith('RTX A') || name.startsWith('Tesla') || name.startsWith('GRID')) return false;
  if (name.startsWith('FirePro') || name.startsWith('FireStream') || name.startsWith('Radeon Pro') || name.startsWith('Instinct')) return false;
  if (name.includes('Apple') || name.includes('Playstation') || name.includes('Xbox')) return false;
  if (name.includes('Matrox') || name.includes('3dfx') || name.includes('S3') || name.includes('SiS') || name.includes('XGI')) return false;

  if (name.startsWith('GeForce RTX') || name.startsWith('GeForce GTX')) return true;

  if (name.includes('Radeon')) {
    if (name.startsWith('Radeon HD') || name.startsWith('Radeon R') || name.startsWith('Radeon RX') || name.startsWith('Radeon VII') || name.startsWith('Radeon Vega')) return true;
    if (name.startsWith('Mobility Radeon') || name.startsWith('All-In-Wonder') || name.match(/^Radeon \d/)) return true;
  }
  return false;
});

// Let's test parsing Memory field
let memoryParseErrors = 0;
let shaderParseErrors = 0;

candidateRows.forEach(r => {
  const mem = r['Memory'] || '';
  // e.g. "8 GB, GDDR6, 128 bit" or "512 MB, GDDR3, 128 bit"
  const memParts = mem.split(',').map(s => s.trim());
  const capStr = memParts[0] || '';
  const typeStr = memParts[1] || '';
  const busStr = memParts[2] || '';

  // parse capacity
  let vramGB = 0;
  if (capStr.includes('GB')) {
    vramGB = parseFloat(capStr.replace('GB', '').trim());
  } else if (capStr.includes('MB')) {
    vramGB = parseFloat((parseFloat(capStr.replace('MB', '').trim()) / 1024).toFixed(3));
  } else {
    memoryParseErrors++;
  }

  // parse shaders / tmus / rops
  const str = r['Shaders / TMUs / ROPs'] || '';
  const sParts = str.split('/').map(s => parseInt(s.trim(), 10));
  if (sParts.length < 3 || isNaN(sParts[0])) {
    shaderParseErrors++;
  }
});

console.log({
  totalCandidates: candidateRows.length,
  memoryParseErrors,
  shaderParseErrors
});

