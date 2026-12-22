import { resolveProductPriceBounds } from './priceRange';

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}

export function formatPriceRangeINR(minAmount: number, maxAmount: number): string {
  const lo = Math.min(minAmount, maxAmount);
  const hi = Math.max(minAmount, maxAmount);
  return `${formatCurrencyINR(lo)} – ${formatCurrencyINR(hi)}`;
}

export function formatProductPriceRangeINR(product: {
  id?: string;
  name?: string;
  category?: string;
  estimatedPriceMinINR?: number;
  estimatedPriceMaxINR?: number;
  currentLowestPriceINR?: number;
  msrpINR?: number;
}): string {
  const { min, max } = resolveProductPriceBounds(product);
  if (min <= 0 && max <= 0) return 'Estimate Pending';
  return formatPriceRangeINR(min, max);
}

export function formatCompactPriceRangeINR(minAmount: number, maxAmount: number): string {
  const lo = Math.min(minAmount, maxAmount);
  const hi = Math.max(minAmount, maxAmount);
  return `${formatCompactINR(lo)} – ${formatCompactINR(hi)}`;
}

export function formatCompactINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)} L`;
  }
  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(0)}k`;
  }
  return `₹${amount}`;
}

const PRESERVED_MIXED_TOKENS = new Map<string, string>([
  ['iphone', 'iPhone'],
  ['iphones', 'iPhones'],
  ['ipad', 'iPad'],
  ['ipados', 'iPadOS'],
  ['ios', 'iOS'],
  ['macos', 'macOS'],
  ['watchos', 'watchOS'],
  ['iqoo', 'iQOO'],
  ['esim', 'eSIM'],
  ['esims', 'eSIMs'],
  ['mah', 'mAh'],
  ['wh', 'Wh'],
  ['ghz', 'GHz'],
  ['mhz', 'MHz'],
  ['gb', 'GB'],
  ['tb', 'TB'],
  ['mb', 'MB'],
  ['kb', 'KB'],
  ['mp', 'MP'],
  ['fps', 'fps'],
  ['ppi', 'ppi'],
  ['nits', 'Nits'],
  ['ms', 'ms'],
  ['mm', 'mm'],
  ['kg', 'kg'],
  ['g', 'g'],
  ['nm', 'nm'],
  ['w', 'W'],
  ['x86', 'x86'],
  ['x64', 'x64'],
  ['x3d', 'X3D'],
  ['vram', 'VRAM'],
  ['pcie', 'PCIe'],
  ['nvme', 'NVMe'],
  ['ddr4', 'DDR4'],
  ['ddr5', 'DDR5'],
  ['wi-fi', 'Wi-Fi'],
  ['usb-c', 'USB-C'],
  ['usb4', 'USB4'],
  ['realme', 'realme'],
  ['vivo', 'vivo'],
  ['i3', 'i3'],
  ['i5', 'i5'],
  ['i7', 'i7'],
  ['i9', 'i9'],
]);

const LOWER_SUFFIX_REGEX = /^(\d+(?:\.\d+)?)(st|nd|rd|th|p|fps|hz|mah|wh|gb|tb|mb|ghz|mhz|nm|mm|ms|kg|g|w|x)$/i;

/**
 * Converts prose and UI labels to Title Case while preserving hardware trademarks,
 * CPU/GPU tier codes, URLs, and scientific/SI units.
 */
export function toTitleCase(input: string): string {
  if (!input) return input;
  return input
    .split(/(\s+)/)
    .map((segment) => {
      if (!segment || /^\s+$/.test(segment)) return segment;
      if (/^https?:\/\//i.test(segment) || /^mailto:/i.test(segment) || segment.startsWith('/')) {
        return segment;
      }

      // Preserve punctuation wrapper around token
      const m = segment.match(/^([^A-Za-z0-9₹]*)([A-Za-z0-9₹./+-]+?)([^A-Za-z0-9₹]*)$/);
      if (!m) return segment;
      const [, lead, core, trail] = m;

      const coreLower = core.toLowerCase();
      const preserved = PRESERVED_MIXED_TOKENS.get(coreLower);
      if (preserved) {
        return `${lead}${preserved}${trail}`;
      }
      if (LOWER_SUFFIX_REGEX.test(core)) {
        return segment;
      }

      // Split hyphenated or slash-joined subwords cleanly (excluding single-unit codes)
      const transformed = core
        .split(/([-/])/)
        .map((part) => {
          if (part === '-' || part === '/') return part;
          const subLower = part.toLowerCase();
          const subPreserved = PRESERVED_MIXED_TOKENS.get(subLower);
          if (subPreserved) return subPreserved;
          if (LOWER_SUFFIX_REGEX.test(part)) return part;
          // Capitalize first alphabet letter found in subword
          return part.replace(/^([a-z])/, (_, ch: string) => ch.toUpperCase());
        })
        .join('');

      return `${lead}${transformed}${trail}`;
    })
    .join('');
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return new Intl.DateTimeFormat('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    }).format(d);
  } catch {
    return dateString;
  }
}

