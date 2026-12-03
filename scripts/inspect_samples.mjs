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

// Look at some specific models: RTX 3050, RTX 4060, RX 580, RX 6700 XT, GTX 1060
const targets = [
  'GeForce RTX 3050 8 GB',
  'GeForce RTX 3050 Mobile Refresh 4 GB',
  'GeForce RTX 4060',
  'GeForce RTX 4060 Mobile',
  'GeForce GTX 1060 6 GB',
  'Radeon RX 580',
  'Radeon RX 6700 XT',
  'Radeon RX 7900 XTX'
];

targets.forEach(t => {
  const match = rows.find(r => r['Product Name'] === t);
  console.log(`\n=== ${t} ===`);
  console.log(match);
});

