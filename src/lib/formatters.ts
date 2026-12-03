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

