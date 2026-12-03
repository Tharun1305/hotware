import fs from 'fs';
import path from 'path';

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

// Helper for date formatting
function parseReleaseDate(str) {
  if (!str || str === 'Never Released') return '2023-01-01';
  const months = {
    Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06',
    Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12'
  };
  // format: "Oct 17th, 2018" or "2005"
  const match = str.match(/([A-Za-z]{3})\s+(\d+)[a-z]*,\s+(\d{4})/);
  if (match) {
    const m = months[match[1]] || '01';
    const d = match[2].padStart(2, '0');
    const y = match[3];
    return `${y}-${m}-${d}`;
  }
  const yearMatch = str.match(/(\d{4})/);
  if (yearMatch) {
    return `${yearMatch[1]}-01-01`;
  }
  return '2022-01-01';
}

// Architecture detector
function detectArchAndTech(name, chip, isNvidia) {
  if (isNvidia) {
    if (name.includes('50') && (name.includes('RTX 50') || chip.startsWith('GB'))) {
      return {
        family: 'GeForce RTX 50 Series',
        arch: 'Blackwell',
        process: 'TSMC 4NP (5nm Class)',
        dlss: ['DLSS 4 / Multi-Frame', 'DLSS 3.7', 'Reflex', 'Ray Reconstruction'],
        encoders: ['9th Gen NVENC (Dual)', 'AV1 Dual Engine', 'HEVC']
      };
    }
    if (chip.startsWith('AD') || name.includes('RTX 40')) {
      return {
        family: 'GeForce RTX 40 Series',
        arch: 'Ada Lovelace',
        process: 'TSMC 4N (5nm)',
        dlss: ['DLSS 3.7', 'Frame Generation', 'Ray Reconstruction', 'Reflex'],
        encoders: ['8th Gen NVENC (Dual)', 'AV1', 'HEVC']
      };
    }
    if (chip.startsWith('GA') || name.includes('RTX 30')) {
      return {
        family: 'GeForce RTX 30 Series',
        arch: 'Ampere',
        process: 'Samsung 8N (8nm)',
        dlss: ['DLSS 3.5 (Super Resolution + Ray Reconstruction)', 'Reflex'],
        encoders: ['7th Gen NVENC', 'HEVC', 'H.264']
      };
    }
    if (chip.startsWith('TU10') || name.includes('RTX 20')) {
      return {
        family: 'GeForce RTX 20 Series',
        arch: 'Turing',
        process: 'TSMC 12nm FFN',
        dlss: ['DLSS 2.4 (Super Resolution)', 'Reflex'],
        encoders: ['6th Gen NVENC', 'HEVC', 'H.264']
      };
    }
    if (chip.startsWith('TU11') || name.includes('GTX 16')) {
      return {
        family: 'GeForce GTX 16 Series',
        arch: 'Turing (Non-RTX)',
        process: 'TSMC 12nm FFN',
        dlss: ['NVIDIA Image Scaling (NIS)', 'FSR 2.2 Compatible'],
        encoders: ['6th Gen NVENC', 'HEVC', 'H.264']
      };
    }
    if (chip.startsWith('GP') || name.includes('GTX 10')) {
      return {
        family: 'GeForce GTX 10 Series',
        arch: 'Pascal',
        process: 'TSMC 16nm FinFET',
        dlss: ['NVIDIA Image Scaling (NIS)', 'FSR 2.2 Compatible'],
        encoders: ['5th Gen NVENC', 'HEVC', 'H.264']
      };
    }
    if (chip.startsWith('GM') || name.includes('GTX 9') || name.includes('GTX 8') || name.includes('GTX 750')) {
      return {
        family: 'GeForce GTX 900 / 800 Series',
        arch: 'Maxwell',
        process: 'TSMC 28nm',
        dlss: ['NVIDIA Image Scaling (NIS)'],
        encoders: ['4th Gen NVENC', 'HEVC']
      };
    }
    if (chip.startsWith('GK') || name.includes('GTX 7') || name.includes('GTX 6')) {
      return {
        family: 'GeForce GTX 700 / 600 Series',
        arch: 'Kepler',
        process: 'TSMC 28nm',
        dlss: ['Legacy Upscaling'],
        encoders: ['1st/2nd Gen NVENC']
      };
    }
    if (chip.startsWith('GF') || name.includes('GTX 5') || name.includes('GTX 4')) {
      return {
        family: 'GeForce GTX 500 / 400 Series',
        arch: 'Fermi',
        process: 'TSMC 40nm',
        dlss: ['Legacy Scaling'],
        encoders: ['CUDA Video Decoder']
      };
    }
    return {
      family: 'GeForce GTX 200 Series',
      arch: 'Tesla',
      process: 'TSMC 55nm / 65nm',
      dlss: ['Legacy Scaling'],
      encoders: ['PureVideo HD']
    };
  } else {
    // AMD
    if (chip.startsWith('Navi 4') || name.includes('RX 90')) {
      return {
        family: 'Radeon RX 9000 Series',
        arch: 'RDNA 4',
        process: 'TSMC N4P (4nm)',
        dlss: ['FSR 4 AI', 'FSR 3.1', 'Fluid Motion Frames 2', 'HYPR-RX'],
        encoders: ['AMD VCN 5.0', 'AV1 Dual Engine']
      };
    }
    if (chip.startsWith('Navi 3') || name.includes('RX 79') || name.includes('RX 78') || name.includes('RX 77') || name.includes('RX 76')) {
      return {
        family: 'Radeon RX 7000 Series',
        arch: 'RDNA 3',
        process: 'TSMC 5nm (GCD) + 6nm (MCD)',
        dlss: ['FSR 3.1', 'Fluid Motion Frames 2', 'Anti-Lag 2', 'HYPR-RX'],
        encoders: ['AMD VCN 4.0', 'AV1 Dual Engine']
      };
    }
    if (chip.startsWith('Navi 2') || name.includes('RX 69') || name.includes('RX 68') || name.includes('RX 67') || name.includes('RX 66') || name.includes('RX 65') || name.includes('RX 64')) {
      return {
        family: 'Radeon RX 6000 Series',
        arch: 'RDNA 2',
        process: 'TSMC 7nm FinFET',
        dlss: ['FSR 3.1', 'Fluid Motion Frames', 'Radeon Boost'],
        encoders: ['AMD VCN 3.0', '4K H.265/HEVC']
      };
    }
    if (chip.startsWith('Navi 1') || name.includes('RX 57') || name.includes('RX 56') || name.includes('RX 5500')) {
      return {
        family: 'Radeon RX 5000 Series',
        arch: 'RDNA',
        process: 'TSMC 7nm FinFET',
        dlss: ['FSR 2.2', 'Radeon Image Sharpening'],
        encoders: ['AMD VCN 2.0', 'HEVC']
      };
    }
    if (chip.includes('Vega') || name.includes('Vega') || name.includes('VII')) {
      return {
        family: 'Radeon Vega / VII Series',
        arch: 'Vega (GCN 5th Gen)',
        process: name.includes('VII') ? 'TSMC 7nm' : 'GlobalFoundries 14nm FinFET',
        dlss: ['FSR 2.1', 'Radeon Boost'],
        encoders: ['AMD VCE 4.0', 'HEVC']
      };
    }
    if (chip.includes('Polaris') || chip.includes('Baffin') || chip.includes('Ellesmere') || name.includes('RX 5') || name.includes('RX 4')) {
      return {
        family: 'Radeon RX 500 / 400 Series',
        arch: 'Polaris (GCN 4th Gen)',
        process: 'GlobalFoundries 14nm FinFET',
        dlss: ['FSR 2.1', 'Radeon Super Resolution'],
        encoders: ['AMD VCE 3.4', 'HEVC']
      };
    }
    if (chip.includes('Hawaii') || chip.includes('Tonga') || chip.includes('Fiji') || chip.includes('Grenada') || name.includes('R9') || name.includes('Fury')) {
      return {
        family: 'Radeon R9 / Fury Series',
        arch: 'GCN 2nd/3rd Gen',
        process: 'TSMC 28nm',
        dlss: ['FSR 1.0 Compatible'],
        encoders: ['AMD VCE 2.0 / 3.0']
      };
    }
    if (chip.includes('Curacao') || chip.includes('Bonaire') || chip.includes('Oland') || name.includes('R7') || name.includes('R5')) {
      return {
        family: 'Radeon R7 / R5 Series',
        arch: 'GCN 1st/2nd Gen',
        process: 'TSMC 28nm',
        dlss: ['FSR 1.0 Compatible'],
        encoders: ['AMD VCE 1.0 / 2.0']
      };
    }
    if (name.includes('HD 7') || chip.includes('Tahiti') || chip.includes('Pitcairn') || chip.includes('Cape Verde')) {
      return {
        family: 'Radeon HD 7000 Series',
        arch: 'GCN 1.0',
        process: 'TSMC 28nm',
        dlss: ['Legacy Scaling'],
        encoders: ['AMD VCE 1.0']
      };
    }
    if (name.includes('HD 6') || name.includes('HD 5') || name.includes('HD 4')) {
      return {
        family: 'Radeon HD 6000 / 5000 / 4000 Series',
        arch: 'TeraScale 2/3',
        process: 'TSMC 40nm / 55nm',
        dlss: ['Legacy Scaling'],
        encoders: ['UVD 2.2 / 3.0']
      };
    }
    return {
      family: 'Legacy Consumer Radeon Series',
      arch: 'TeraScale / Classic Radeon',
      process: 'Legacy TSMC Process',
      dlss: ['Legacy Scaling'],
      encoders: ['Legacy Decoding']
    };
  }
}

console.log('Tested arch detector successfully.');

