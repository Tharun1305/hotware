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

// Let's inspect Radeon families:
const radeonNames = rows.filter(r => r['Product Name'].includes('Radeon')).map(r => r['Product Name']);
console.log('Sample Radeon Names:');
console.log(radeonNames.slice(0, 20));

// Check Radeon RX series:
const rxNames = radeonNames.filter(n => n.includes('Radeon RX') || n.includes('RX '));
console.log('Total Radeon RX count in CSV:', rxNames.length);

// Check if there are R9, R7, HD, etc.
const r9Names = radeonNames.filter(n => n.includes('R9'));
const r7Names = radeonNames.filter(n => n.includes('R7'));
const hdNames = radeonNames.filter(n => n.includes('HD '));
console.log({
  rxCount: rxNames.length,
  r9Count: r9Names.length,
  r7Count: r7Names.length,
  hdCount: hdNames.length
});

// Check RTX models in CSV:
const rtxNames = rows.filter(r => r['Product Name'].includes('RTX')).map(r => r['Product Name']);
console.log('RTX models in CSV (first 25):', rtxNames.slice(0, 25));

// Check newest RTX models in CSV:
console.log('RTX 40 series in CSV:', rtxNames.filter(n => n.includes('40')));
console.log('RTX 50 series in CSV:', rtxNames.filter(n => n.includes('50')));
console.log('Radeon 7000 series in CSV:', rxNames.filter(n => n.includes('7900') || n.includes('7800') || n.includes('7700') || n.includes('7600')));
console.log('Radeon 9000 series in CSV:', rxNames.filter(n => n.includes('90')));

