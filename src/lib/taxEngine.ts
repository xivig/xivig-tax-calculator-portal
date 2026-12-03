export type FinancialYear = '2026-27' | '2025-26' | '2024-25';

export interface TaxSlabDefinition {
  min: number;
  max: number;
  rate: number;
  label: string;
}

export interface FyTaxConfig {
  fy: FinancialYear;
  label: string;
  shortLabel: string;
  standardDeduction: number;
  rebateLimit: number;
  maxRebate: number;
  zeroTaxGrossSalary: number;
  slabs: TaxSlabDefinition[];
}

export const FY_CONFIGS: Record<FinancialYear, FyTaxConfig> = {
  '2026-27': {
    fy: '2026-27',
    label: 'FY 2026-27 (AY 2027-28)',
    shortLabel: 'FY 2026-27',
    standardDeduction: 75_000,
    rebateLimit: 12_00_000,
    maxRebate: 60_000,
    zeroTaxGrossSalary: 12_75_000,
    slabs: [
      { min: 0, max: 4_00_000, rate: 0, label: 'Up to ₹4,00,000' },
      { min: 4_00_000, max: 8_00_000, rate: 0.05, label: '₹4,00,001 – ₹8,00,000' },
      { min: 8_00_000, max: 12_00_000, rate: 0.1, label: '₹8,00,001 – ₹12,00,000' },
      { min: 12_00_000, max: 16_00_000, rate: 0.15, label: '₹12,00,001 – ₹16,00,000' },
      { min: 16_00_000, max: 20_00_000, rate: 0.2, label: '₹16,00,001 – ₹20,00,000' },
      { min: 20_00_000, max: 24_00_000, rate: 0.25, label: '₹20,00,001 – ₹24,00,000' },
      { min: 24_00_000, max: Infinity, rate: 0.3, label: 'Above ₹24,00,000' },
    ],
  },
  '2025-26': {
    fy: '2025-26',
    label: 'FY 2025-26 (AY 2026-27)',
    shortLabel: 'FY 2025-26',
    standardDeduction: 75_000,
    rebateLimit: 12_00_000,
    maxRebate: 60_000,
    zeroTaxGrossSalary: 12_75_000,
    slabs: [
      { min: 0, max: 4_00_000, rate: 0, label: 'Up to ₹4,00,000' },
      { min: 4_00_000, max: 8_00_000, rate: 0.05, label: '₹4,00,001 – ₹8,00,000' },
      { min: 8_00_000, max: 12_00_000, rate: 0.1, label: '₹8,00,001 – ₹12,00,000' },
      { min: 12_00_000, max: 16_00_000, rate: 0.15, label: '₹12,00,001 – ₹16,00,000' },
      { min: 16_00_000, max: 20_00_000, rate: 0.2, label: '₹16,00,001 – ₹20,00,000' },
      { min: 20_00_000, max: 24_00_000, rate: 0.25, label: '₹20,00,001 – ₹24,00,000' },
      { min: 24_00_000, max: Infinity, rate: 0.3, label: 'Above ₹24,00,000' },
    ],
  },
  '2024-25': {
    fy: '2024-25',
    label: 'FY 2024-25 (AY 2025-26)',
    shortLabel: 'FY 2024-25',
    standardDeduction: 75_000,
    rebateLimit: 7_00_000,
    maxRebate: 25_000,
    zeroTaxGrossSalary: 7_75_000,
    slabs: [
      { min: 0, max: 3_00_000, rate: 0, label: 'Up to ₹3,00,000' },
      { min: 3_00_000, max: 7_00_000, rate: 0.05, label: '₹3,00,001 – ₹7,00,000' },
      { min: 7_00_000, max: 10_00_000, rate: 0.1, label: '₹7,00,001 – ₹10,00,000' },
      { min: 10_00_000, max: 12_00_000, rate: 0.15, label: '₹10,00,001 – ₹12,00,000' },
      { min: 12_00_000, max: 15_00_000, rate: 0.2, label: '₹12,00,001 – ₹15,00,000' },
      { min: 15_00_000, max: Infinity, rate: 0.3, label: 'Above ₹15,00,000' },
    ],
  },
};

export interface TaxInput {
  fy: FinancialYear;
  ctc: number;
  monthlyEmployerNps: number;
  employeePf: number;
  employerPf: number;
  gratuity: number;
  professionalTax: number;
}

export interface SlabBreakdownRow {
  label: string;
  rate: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface TaxCalculationResult {
  fyConfig: FyTaxConfig;
  ctc: number;
  basicSalary: number;
  yearlyEmployerNps: number;
  maxAllowableEmployerNps: number;
  allowableEmployerNps: number;
  excessEmployerNps: number;
  employeePf: number;
  employerPf: number;
  gratuity: number;
  professionalTax: number;
  employerComponentsRemoved: number;
  grossSalary: number;
  standardDeduction: number;
  rawTaxableIncome: number;
  taxableIncome: number;
  slabBreakdown: SlabBreakdownRow[];
  slabTax: number;
  rebate87A: number;
  marginalRelief87A: number;
  taxAfterRebate: number;
  surchargeRate: number;
  surcharge: number;
  surchargeMarginalRelief: number;
  taxBeforeCess: number;
  cess: number;
  unroundedTotalTax: number;
  roundingAdjustment: number;
  totalTax: number;
  monthlyTds: number;
  effectiveTaxRate: number;
  isZeroTaxByRebate: boolean;
  totalRetirementAndPt: number;
  inHandYearly: number;
  inHandMonthly: number;
  inHandPercent: number;
  retirementPercent: number;
  taxPercent: number;
}

const SURCHARGE_TIERS = [
  { threshold: 2_00_00_000, rate: 0.25 },
  { threshold: 1_00_00_000, rate: 0.15 },
  { threshold: 50_00_000, rate: 0.1 },
] as const;

export function getDefaultSalaryComponents(ctc: number) {
  const safeCtc = Math.max(0, Math.round(ctc));
  const basicSalary = Math.round(safeCtc * 0.5);
  return {
    basicSalary,
    employeePf: Math.round(basicSalary * 0.12),
    employerPf: Math.round(basicSalary * 0.12),
    gratuity: Math.round(basicSalary * 0.0481),
    professionalTax: safeCtc > 0 ? 2400 : 0,
  };
}

function computeRawSlabTax(taxableIncome: number, slabs: TaxSlabDefinition[]): number {
  let tax = 0;
  for (const slab of slabs) {
    if (taxableIncome <= slab.min) break;
    const portion = Math.min(taxableIncome, slab.max) - slab.min;
    tax += portion * slab.rate;
  }
  return tax;
}

function computeSurchargeWithMarginalRelief(
  taxableIncome: number,
  taxAfterRebate: number,
  slabs: TaxSlabDefinition[],
): { surchargeRate: number; surcharge: number; surchargeMarginalRelief: number } {
  const activeTier = SURCHARGE_TIERS.find((t) => taxableIncome > t.threshold);
  if (!activeTier || taxAfterRebate <= 0) {
    return { surchargeRate: 0, surcharge: 0, surchargeMarginalRelief: 0 };
  }

  const rawSurcharge = taxAfterRebate * activeTier.rate;
  const taxAtThreshold = computeRawSlabTax(activeTier.threshold, slabs);
  const prevTier = SURCHARGE_TIERS.find((t) => activeTier.threshold > t.threshold);
  const prevSurcharge = prevTier ? taxAtThreshold * prevTier.rate : 0;
  const maxTaxWithSurcharge = taxAtThreshold + prevSurcharge + (taxableIncome - activeTier.threshold);

  if (taxAfterRebate + rawSurcharge > maxTaxWithSurcharge) {
    const cappedSurcharge = Math.max(0, maxTaxWithSurcharge - taxAfterRebate);
    return {
      surchargeRate: activeTier.rate,
      surcharge: Math.round(cappedSurcharge),
      surchargeMarginalRelief: Math.round(rawSurcharge - cappedSurcharge),
    };
  }

  return {
    surchargeRate: activeTier.rate,
    surcharge: Math.round(rawSurcharge),
    surchargeMarginalRelief: 0,
  };
}

export function calculateNewRegimeTax(input: TaxInput): TaxCalculationResult {
  const fyConfig = FY_CONFIGS[input.fy];
  const ctc = Math.max(0, Math.round(input.ctc));
  const basicSalary = Math.round(ctc * 0.5);

  const employeePf = Math.max(0, Math.round(input.employeePf));
  const employerPf = Math.max(0, Math.round(input.employerPf));
  const gratuity = Math.max(0, Math.round(input.gratuity));
  const professionalTax = Math.max(0, Math.round(input.professionalTax));

  const yearlyEmployerNps = Math.max(0, Math.round(input.monthlyEmployerNps * 12));
  const maxAllowableEmployerNps = Math.round(basicSalary * 0.14);
  const allowableEmployerNps = Math.min(yearlyEmployerNps, maxAllowableEmployerNps);
  const excessEmployerNps = Math.max(0, yearlyEmployerNps - maxAllowableEmployerNps);

  const employerComponentsRemoved = Math.min(ctc, employerPf + gratuity);
  const grossSalary = Math.max(0, ctc - employerComponentsRemoved);
  const standardDeduction = Math.min(fyConfig.standardDeduction, grossSalary);

  const rawTaxableIncome = Math.max(0, grossSalary - standardDeduction - allowableEmployerNps);
  // Section 288A: round total taxable income to nearest ₹10
  const taxableIncome = Math.round(rawTaxableIncome / 10) * 10;

  const slabBreakdown: SlabBreakdownRow[] = fyConfig.slabs.map((slab) => {
    const taxableAmount = Math.max(0, Math.min(taxableIncome, slab.max) - slab.min);
    return {
      label: slab.label,
      rate: slab.rate,
      taxableAmount,
      taxAmount: Math.round(taxableAmount * slab.rate),
    };
  });

  const slabTax = Math.round(computeRawSlabTax(taxableIncome, fyConfig.slabs));

  let rebate87A = 0;
  let marginalRelief87A = 0;
  if (taxableIncome <= fyConfig.rebateLimit) {
    rebate87A = Math.min(slabTax, fyConfig.maxRebate);
  } else {
    const excessOverLimit = taxableIncome - fyConfig.rebateLimit;
    if (slabTax > excessOverLimit) {
      marginalRelief87A = slabTax - excessOverLimit;
    }
  }

  const taxAfterRebate = Math.max(0, slabTax - rebate87A - marginalRelief87A);
  const { surchargeRate, surcharge, surchargeMarginalRelief } = computeSurchargeWithMarginalRelief(
    taxableIncome,
    taxAfterRebate,
    fyConfig.slabs,
  );

  const taxBeforeCess = taxAfterRebate + surcharge;
  const cess = Math.round(taxBeforeCess * 0.04);
  const unroundedTotalTax = taxBeforeCess + cess;
  // Section 288B: round final tax payable to nearest ₹10
  const totalTax = Math.round(unroundedTotalTax / 10) * 10;
  const roundingAdjustment = totalTax - unroundedTotalTax;

  const monthlyTds = Math.round(totalTax / 12);
  const effectiveTaxRate = ctc > 0 ? (totalTax / ctc) * 100 : 0;
  const isZeroTaxByRebate = totalTax === 0 && slabTax > 0 && rebate87A > 0;

  const totalRetirementAndPt = Math.min(
    ctc,
    employeePf + employerPf + gratuity + professionalTax + yearlyEmployerNps,
  );
  const inHandYearly = Math.max(0, ctc - totalRetirementAndPt - totalTax);
  const inHandMonthly = Math.round(inHandYearly / 12);

  const inHandPercent = ctc > 0 ? (inHandYearly / ctc) * 100 : 0;
  const retirementPercent = ctc > 0 ? (totalRetirementAndPt / ctc) * 100 : 0;
  const taxPercent = ctc > 0 ? (totalTax / ctc) * 100 : 0;

  return {
    fyConfig,
    ctc,
    basicSalary,
    yearlyEmployerNps,
    maxAllowableEmployerNps,
    allowableEmployerNps,
    excessEmployerNps,
    employeePf,
    employerPf,
    gratuity,
    professionalTax,
    employerComponentsRemoved,
    grossSalary,
    standardDeduction,
    rawTaxableIncome,
    taxableIncome,
    slabBreakdown,
    slabTax,
    rebate87A,
    marginalRelief87A,
    taxAfterRebate,
    surchargeRate,
    surcharge,
    surchargeMarginalRelief,
    taxBeforeCess,
    cess,
    unroundedTotalTax,
    roundingAdjustment,
    totalTax,
    monthlyTds,
    effectiveTaxRate,
    isZeroTaxByRebate,
    totalRetirementAndPt,
    inHandYearly,
    inHandMonthly,
    inHandPercent,
    retirementPercent,
    taxPercent,
  };
}
