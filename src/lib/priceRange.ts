import type { ProductComplete } from '@/types/hardware';

export interface EstimatedPriceRange {
  min: number;
  max: number;
  hasLiveRetailerData: boolean;
  label: 'Estimated Market Price';
}

function stableHash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getRoundingStep(amount: number): number {
  if (amount < 3000) return 100;
  if (amount < 15000) return 250;
  if (amount < 50000) return 500;
  return 1000;
}

function roundToStep(value: number, step: number, mode: 'floor' | 'ceil' | 'nearest' = 'nearest'): number {
  if (mode === 'floor') return Math.max(step, Math.floor(value / step) * step);
  if (mode === 'ceil') return Math.max(step, Math.ceil(value / step) * step);
  return Math.max(step, Math.round(value / step) * step);
}

/**
 * Computes a realistic Indian market price range (min, max) anchored to
 * verified Indian retailer quotes, catalogue reference price, and MSRP,
 * accounting for category volatility, seller spread, and SKU variance.
 */
export function computeEstimatedPriceRangeINR(
  product: Pick<
    ProductComplete,
    | 'id'
    | 'name'
    | 'category'
    | 'status'
    | 'msrpINR'
    | 'currentLowestPriceINR'
    | 'estimatedPriceMinINR'
    | 'estimatedPriceMaxINR'
    | 'hasLiveRetailerData'
    | 'retailerPrices'
    | 'cpuSpecs'
    | 'gpuSpecs'
  >
): EstimatedPriceRange {
  if (
    typeof product.estimatedPriceMinINR === 'number' &&
    typeof product.estimatedPriceMaxINR === 'number' &&
    product.estimatedPriceMinINR > 0 &&
    product.estimatedPriceMaxINR > product.estimatedPriceMinINR
  ) {
    return {
      min: product.estimatedPriceMinINR,
      max: product.estimatedPriceMaxINR,
      hasLiveRetailerData: Boolean(product.hasLiveRetailerData),
      label: 'Estimated Market Price',
    };
  }

  const retailers = product.retailerPrices || [];
  const inStockQuotes = retailers
    .filter((r) => r.inStock && typeof r.priceINR === 'number' && r.priceINR > 0)
    .map((r) => r.priceINR);
  const allQuotes = retailers
    .filter((r) => typeof r.priceINR === 'number' && r.priceINR > 0)
    .map((r) => r.priceINR);

  const hasLiveRetailerData = product.status === 'active' && inStockQuotes.length > 0;
  if (
    allQuotes.length === 0 &&
    (!product.currentLowestPriceINR || product.currentLowestPriceINR <= 0) &&
    (!product.msrpINR || product.msrpINR <= 0)
  ) {
    return {
      min: 0,
      max: 0,
      hasLiveRetailerData: false,
      label: 'Estimated Market Price',
    };
  }
  const refSpot =
    product.currentLowestPriceINR > 0
      ? product.currentLowestPriceINR
      : product.msrpINR > 0
        ? product.msrpINR
        : 5000;
  const refMsrp = product.msrpINR > 0 ? product.msrpINR : refSpot;

  const activeQuotes = inStockQuotes.length > 0 ? inStockQuotes : allQuotes;
  const obsMin = activeQuotes.length > 0 ? Math.min(...activeQuotes, refSpot) : refSpot;
  const obsMax = activeQuotes.length > 0 ? Math.max(...activeQuotes, refSpot) : refSpot;

  // Category volatility bands reflecting Indian AIB / seller / config variance
  let lowAdjRatio = 0.045;
  let highAdjRatio = 0.085;
  switch (product.category) {
    case 'desktop-gpus':
    case 'gpus':
      lowAdjRatio = 0.05;
      highAdjRatio = 0.11; // AIB OC / FE / partner card spread
      break;
    case 'laptops':
    case 'laptop-gpus':
    case 'desktop-pcs':
      lowAdjRatio = 0.055;
      highAdjRatio = 0.105; // Storage/RAM sub-SKU + card discount variance
      break;
    case 'cpus':
    case 'desktop-cpus':
    case 'laptop-cpus':
      lowAdjRatio = 0.04;
      highAdjRatio = 0.08;
      break;
    case 'ram':
    case 'ssds':
    case 'hdds':
      lowAdjRatio = 0.05;
      highAdjRatio = 0.095;
      break;
    case 'motherboards':
    case 'monitors':
      lowAdjRatio = 0.05;
      highAdjRatio = 0.1;
      break;
    case 'smartphones':
      lowAdjRatio = 0.04;
      highAdjRatio = 0.085;
      break;
    default:
      lowAdjRatio = 0.045;
      highAdjRatio = 0.09;
      break;
  }

  if (!hasLiveRetailerData || product.status === 'discontinued') {
    lowAdjRatio += 0.03;
    highAdjRatio += 0.05;
  }

  // Deterministic SKU-level differentiation so products sharing catalog baseline prices
  // exhibit distinct, spec-aware realistic bounds rather than identical numbers.
  const h = stableHash(`${product.id}:${product.name}`);
  const jitterMinFactor = ((h & 0xff) / 255 - 0.5) * 0.045; // -2.25% .. +2.25%
  const jitterMaxFactor = (((h >> 8) & 0xff) / 255 - 0.35) * 0.055; // -1.9% .. +3.6%

  // Subtle hardware tier adjustment when many legacy/tier items share identical JSON spots
  let tierShift = 0;
  if (product.cpuSpecs) {
    const cores = product.cpuSpecs.totalCores || 0;
    const boost = product.cpuSpecs.maxBoostClockGHz || 0;
    tierShift += Math.min(0.035, Math.max(-0.025, (cores - 8) * 0.0015 + (boost - 4.0) * 0.006));
  } else if (product.gpuSpecs) {
    const vram = product.gpuSpecs.vramGB || 0;
    tierShift += Math.min(0.04, Math.max(-0.025, (vram - 8) * 0.002));
  }

  const rawAnchorMin = obsMin * (1 - lowAdjRatio + jitterMinFactor + tierShift * 0.5);
  const msrpCeilingBias = refMsrp > obsMax && refMsrp <= obsMax * 1.25 ? (refMsrp - obsMax) * 0.35 : 0;
  const rawAnchorMax =
    obsMax * (1 + highAdjRatio + jitterMaxFactor + tierShift * 0.8) + msrpCeilingBias;

  const step = getRoundingStep(refSpot);
  const min = roundToStep(Math.max(300, rawAnchorMin), step, 'floor');
  let max = roundToStep(Math.max(min + step * 2, rawAnchorMax), step, 'ceil');

  // Ensure meaningful gap (at least 6% or 2 rounding steps) and min < max
  const minGap = Math.max(step * 2, roundToStep(refSpot * 0.06, step, 'ceil'));
  if (max - min < minGap) {
    max = roundToStep(min + minGap, step, 'ceil');
  }

  return {
    min,
    max,
    hasLiveRetailerData,
    label: 'Estimated Market Price',
  };
}

/**
 * Resolves stored or computed { min, max } bounds for any product or picker shape.
 */
export function resolveProductPriceBounds(input: {
  estimatedPriceMinINR?: number;
  estimatedPriceMaxINR?: number;
  currentLowestPriceINR?: number;
  msrpINR?: number;
  id?: string;
  name?: string;
  category?: ProductComplete['category'] | string;
}): { min: number; max: number } {
  if (
    typeof input.estimatedPriceMinINR === 'number' &&
    typeof input.estimatedPriceMaxINR === 'number' &&
    input.estimatedPriceMinINR > 0 &&
    input.estimatedPriceMaxINR >= input.estimatedPriceMinINR
  ) {
    return { min: input.estimatedPriceMinINR, max: input.estimatedPriceMaxINR };
  }

  const fallbackRef =
    typeof input.currentLowestPriceINR === 'number' && input.currentLowestPriceINR > 0
      ? input.currentLowestPriceINR
      : typeof input.msrpINR === 'number' && input.msrpINR > 0
        ? input.msrpINR
        : 0;

  if (fallbackRef <= 0) {
    return { min: 0, max: 0 };
  }

  const computed = computeEstimatedPriceRangeINR({
    id: input.id || input.name || 'sku',
    name: input.name || 'Hardware Product',
    category: (input.category as ProductComplete['category']) || 'peripherals',
    status: 'active',
    msrpINR: input.msrpINR || fallbackRef,
    currentLowestPriceINR: fallbackRef,
    retailerPrices: [],
  });

  return { min: computed.min, max: computed.max };
}
