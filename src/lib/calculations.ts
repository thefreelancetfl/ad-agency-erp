export function roundTo2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export interface RoCalculationInput {
  baseRateSqCm: number;
  widthCm: number;
  heightCm: number;
  position: 'Any / Inside Page' | 'Front Page' | 'Back Page' | 'Page 3';
  printType: 'Color' | 'B&W';
  colorPremiumPct?: number;
  frontPagePremiumPct?: number;
  backPagePremiumPct?: number;
  page3PremiumPct?: number;
  agencyDiscountPct?: number;
}

export interface RoCalculationOutput {
  totalSizeSqCm: number;
  totalPremiumPct: number;
  effectiveRate: number;
  grossAmount: number;
  agencyDiscountPct: number;
  discountAmount: number;
  netPayable: number;
}

export function calculateRoFigures(input: RoCalculationInput): RoCalculationOutput {
  const totalSizeSqCm = roundTo2(input.widthCm * input.heightCm);

  let totalPremiumPct = 0;

  // Print Type Premium
  if (input.printType === 'Color') {
    totalPremiumPct += input.colorPremiumPct ?? 25;
  }

  // Position Premium
  if (input.position === 'Front Page') {
    totalPremiumPct += input.frontPagePremiumPct ?? 50;
  } else if (input.position === 'Back Page') {
    totalPremiumPct += input.backPagePremiumPct ?? 25;
  } else if (input.position === 'Page 3') {
    totalPremiumPct += input.page3PremiumPct ?? 25;
  }

  const effectiveRate = roundTo2(input.baseRateSqCm * (1 + totalPremiumPct / 100));
  const grossAmount = roundTo2(effectiveRate * totalSizeSqCm);

  const agencyDiscountPct = input.agencyDiscountPct ?? 15.0;
  const discountAmount = roundTo2(grossAmount * (agencyDiscountPct / 100));
  const netPayable = roundTo2(grossAmount - discountAmount);

  return {
    totalSizeSqCm,
    totalPremiumPct,
    effectiveRate,
    grossAmount,
    agencyDiscountPct,
    discountAmount,
    netPayable,
  };
}
