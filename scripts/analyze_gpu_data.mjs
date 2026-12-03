import fs from 'fs';
import path from 'path';

const csvPath = 'd:/hotware.in/data/gpu_data.csv';
const content = fs.readFileSync(csvPath, 'utf8');

// Basic CSV parse handling quotes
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
console.log('Total rows:', parsed.length);
const headers = parsed[0];
console.log('Headers:', headers);

const rows = parsed.slice(1).map(r => {
  const obj = {};
  headers.forEach((h, idx) => {
    obj[h] = r[idx] || '';
  });
  return obj;
});

// Let's check distribution by product name keywords
let nvidiaCount = 0;
let amdCount = 0;
let intelCount = 0;
let otherCount = 0;

let rtxCount = 0;
let gtxCount = 0;
let radeonCount = 0;

rows.forEach(r => {
  const name = r['Product Name'] || '';
  if (name.includes('GeForce RTX')) rtxCount++;
  else if (name.includes('GeForce GTX')) gtxCount++;
  else if (name.includes('Radeon')) radeonCount++;
  else if (name.includes('Intel')) intelCount++;
  else otherCount++;
});

console.log({
  totalRows: rows.length,
  rtxCount,
  gtxCount,
  radeonCount,
  intelCount,
  otherCount
});

// Sample some RTX, GTX, and Radeon entries
console.log('\nSample RTX:');
console.log(rows.filter(r => r['Product Name'].includes('GeForce RTX')).slice(0, 3));

console.log('\nSample GTX:');
console.log(rows.filter(r => r['Product Name'].includes('GeForce GTX')).slice(0, 3));

console.log('\nSample Radeon:');
console.log(rows.filter(r => r['Product Name'].includes('Radeon RX')).slice(0, 3));

