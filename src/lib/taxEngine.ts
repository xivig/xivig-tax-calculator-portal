export type FinancialYear = '2026-27' | '2025-26' | '2024-25';
export type TaxpayerType = 'resident' | 'nri';
export type AgeGroup = 'below60' | 'senior' | 'superSenior';
export type EmploymentType = 'salaried' | 'selfEmployed' | 'business' | 'freelancer';
export type RegimeMode = 'compare' | 'new' | 'old';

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
  oldStandardDeduction: number;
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
    oldStandardDeduction: 50_000,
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
    oldStandardDeduction: 50_000,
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
    oldStandardDeduction: 50_000,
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

export function getOldRegimeSlabs(taxpayerType: TaxpayerType, ageGroup: AgeGroup): TaxSlabDefinition[] {
  // NRIs do not get senior/super-senior basic exemption slabs under Indian Income Tax law
  if (taxpayerType === 'resident' && ageGroup === 'superSenior') {
    return [
      { min: 0, max: 5_00_000, rate: 0, label: 'Up to ₹5,00,000' },
      { min: 5_00_000, max: 10_00_000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
      { min: 10_00_000, max: Infinity, rate: 0.3, label: 'Above ₹10,00,000' },
    ];
  }
  if (taxpayerType === 'resident' && ageGroup === 'senior') {
    return [
      { min: 0, max: 3_00_000, rate: 0, label: 'Up to ₹3,00,000' },
      { min: 3_00_000, max: 5_00_000, rate: 0.05, label: '₹3,00,001 – ₹5,00,000' },
      { min: 5_00_000, max: 10_00_000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
      { min: 10_00_000, max: Infinity, rate: 0.3, label: 'Above ₹10,00,000' },
    ];
  }
  return [
    { min: 0, max: 2_50_000, rate: 0, label: 'Up to ₹2,50,000' },
    { min: 2_50_000, max: 5_00_000, rate: 0.05, label: '₹2,50,001 – ₹5,00,000' },
    { min: 5_00_000, max: 10_00_000, rate: 0.2, label: '₹5,00,001 – ₹10,00,000' },
    { min: 10_00_000, max: Infinity, rate: 0.3, label: 'Above ₹10,00,000' },
  ];
}

export interface AdditionalIncomeInput {
  rentalIncome?: number;
  interestIncome?: number;
  businessIncome?: number;
  cryptoIncome?: number;
  letOutLoanInterest?: number;
}

export interface OldRegimeDeductionsInput {
  sec80C?: number;
  sec80D?: number;
  sec80CCD1B?: number;
  homeLoanInterestSelf?: number;
  hraExemption?: number;
  ltaExemption?: number;
  sec80E?: number;
  sec80G?: number;
  sec80TTA?: number;
}

export interface TaxInput {
  fy: FinancialYear;
  ctc: number;
  monthlyEmployerNps: number;
  employeePf: number;
  employerPf: number;
  gratuity: number;
  professionalTax: number;
  taxpayerType?: TaxpayerType;
  ageGroup?: AgeGroup;
  employmentType?: EmploymentType;
  additionalIncome?: AdditionalIncomeInput;
  oldDeductions?: OldRegimeDeductionsInput;
}

export interface SlabBreakdownRow {
  label: string;
  rate: number;
  taxableAmount: number;
  taxAmount: number;
}

export interface TaxCalculationResult {
  regime: 'new' | 'old';
  fyConfig: FyTaxConfig;
  taxpayerType: TaxpayerType;
  ageGroup: AgeGroup;
  employmentType: EmploymentType;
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
  otherNormalIncome: number;
  cryptoIncome: number;
  grossTotalIncome: number;
  standardDeduction: number;
  chapter6ADeductions: number;
  rawTaxableIncome: number;
  taxableIncome: number;
  normalTaxableIncome: number;
  slabBreakdown: SlabBreakdownRow[];
  slabTax: number;
  cryptoTax: number;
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
  totalGrossIncomeAllSources: number;
  inHandYearly: number;
  inHandMonthly: number;
  inHandPercent: number;
  retirementPercent: number;
  taxPercent: number;
}

export interface RegimeComparisonResult {
  newRegime: TaxCalculationResult;
  oldRegime: TaxCalculationResult;
  recommended: 'new' | 'old' | 'equal';
  savings: number;
}

const NEW_SURCHARGE_TIERS = [
  { threshold: 2_00_00_000, rate: 0.25 },
  { threshold: 1_00_00_000, rate: 0.15 },
  { threshold: 50_00_000, rate: 0.1 },
] as const;

const OLD_SURCHARGE_TIERS = [
  { threshold: 5_00_00_000, rate: 0.37 },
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
  totalTaxableIncome: number,
  normalTaxableIncome: number,
  taxAfterRebate: number,
  slabs: TaxSlabDefinition[],
  tiers: readonly { threshold: number; rate: number }[],
): { surchargeRate: number; surcharge: number; surchargeMarginalRelief: number } {
  const activeTier = tiers.find((t) => totalTaxableIncome > t.threshold);
  if (!activeTier || taxAfterRebate <= 0) {
    return { surchargeRate: 0, surcharge: 0, surchargeMarginalRelief: 0 };
  }

  const rawSurcharge = taxAfterRebate * activeTier.rate;
  const normalIncomeAtThreshold = Math.min(normalTaxableIncome, activeTier.threshold);
  const cryptoIncomeAtThreshold = Math.max(0, activeTier.threshold - normalIncomeAtThreshold);
  const taxAtThreshold =
    computeRawSlabTax(normalIncomeAtThreshold, slabs) + cryptoIncomeAtThreshold * 0.3;
  const prevTier = tiers.find((t) => activeTier.threshold > t.threshold);
  const prevSurcharge = prevTier ? taxAtThreshold * prevTier.rate : 0;
  const maxTaxWithSurcharge = taxAtThreshold + prevSurcharge + (totalTaxableIncome - activeTier.threshold);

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

function computeSingleRegime(input: TaxInput, regime: 'new' | 'old'): TaxCalculationResult {
  const fyConfig = FY_CONFIGS[input.fy];
  const taxpayerType: TaxpayerType = input.taxpayerType ?? 'resident';
  const ageGroup: AgeGroup = input.ageGroup ?? 'below60';
  const employmentType: EmploymentType = input.employmentType ?? 'salaried';
  const isSalaried = employmentType === 'salaried';

  const ctc = Math.max(0, Math.round(input.ctc));
  const basicSalary = isSalaried ? Math.round(ctc * 0.5) : 0;

  const employeePf = isSalaried ? Math.max(0, Math.round(input.employeePf)) : 0;
  const employerPf = isSalaried ? Math.max(0, Math.round(input.employerPf)) : 0;
  const gratuity = isSalaried ? Math.max(0, Math.round(input.gratuity)) : 0;
  const professionalTax = isSalaried ? Math.max(0, Math.round(input.professionalTax)) : 0;

  const yearlyEmployerNps = isSalaried ? Math.max(0, Math.round(input.monthlyEmployerNps * 12)) : 0;
  const npsCapPct = regime === 'new' ? 0.14 : 0.1;
  const maxAllowableEmployerNps = Math.round(basicSalary * npsCapPct);
  const allowableEmployerNps = Math.min(yearlyEmployerNps, maxAllowableEmployerNps);
  const excessEmployerNps = Math.max(0, yearlyEmployerNps - maxAllowableEmployerNps);

  const employerComponentsRemoved = isSalaried ? Math.min(ctc, employerPf + gratuity) : 0;
  const grossSalary = Math.max(0, ctc - employerComponentsRemoved);

  // Additional income sources
  const rentalGross = Math.max(0, Math.round(input.additionalIncome?.rentalIncome ?? 0));
  const letOutInterest = Math.max(0, Math.round(input.additionalIncome?.letOutLoanInterest ?? 0));
  // Standard 30% deduction u/s 24(a) on NAV for rental income; in New Regime house property loss cannot be set off against salary
  const netRentalBeforeSetoff = Math.round(rentalGross * 0.7) - letOutInterest;
  const effectiveRentalIncome =
    regime === 'new' ? Math.max(0, netRentalBeforeSetoff) : Math.max(-2_00_000, netRentalBeforeSetoff);

  const interestIncome = Math.max(0, Math.round(input.additionalIncome?.interestIncome ?? 0));
  const businessIncome = Math.max(0, Math.round(input.additionalIncome?.businessIncome ?? 0));
  const cryptoIncome = Math.max(0, Math.round(input.additionalIncome?.cryptoIncome ?? 0));

  const otherNormalIncome = effectiveRentalIncome + interestIncome + businessIncome;
  const grossTotalIncome = Math.max(0, grossSalary + otherNormalIncome);

  const stdCap = isSalaried
    ? regime === 'new'
      ? fyConfig.standardDeduction
      : fyConfig.oldStandardDeduction
    : 0;
  const standardDeduction = Math.min(stdCap, grossSalary);

  let chapter6ADeductions = 0;
  if (regime === 'old') {
    const od = input.oldDeductions ?? {};
    const hra = isSalaried ? Math.min(grossSalary, Math.max(0, Math.round(od.hraExemption ?? 0))) : 0;
    const lta = isSalaried ? Math.min(grossSalary, Math.max(0, Math.round(od.ltaExemption ?? 0))) : 0;
    const ptDed = isSalaried ? Math.min(2500, professionalTax) : 0;
    const homeLoanSelf = Math.min(2_00_000, Math.max(0, Math.round(od.homeLoanInterestSelf ?? 0)));
    const sec80C = Math.min(1_50_000, Math.max(0, Math.round(od.sec80C ?? 0)));
    const sec80D = Math.min(1_00_000, Math.max(0, Math.round(od.sec80D ?? 0)));
    const sec80CCD1B = Math.min(50_000, Math.max(0, Math.round(od.sec80CCD1B ?? 0)));
    const sec80E = Math.max(0, Math.round(od.sec80E ?? 0));
    const sec80G = Math.max(0, Math.round(od.sec80G ?? 0));
    const ttaCap = taxpayerType === 'resident' && ageGroup !== 'below60' ? 50_000 : 10_000;
    const sec80TTA = Math.min(ttaCap, interestIncome, Math.max(0, Math.round(od.sec80TTA ?? 0)));

    chapter6ADeductions =
      hra + lta + ptDed + homeLoanSelf + sec80C + sec80D + sec80CCD1B + sec80E + sec80G + sec80TTA;
  }

  const rawNormalTaxable = Math.max(
    0,
    grossTotalIncome - standardDeduction - allowableEmployerNps - chapter6ADeductions,
  );
  const rawTaxableIncome = rawNormalTaxable + cryptoIncome;
  // Section 288A: round total taxable income to nearest ₹10
  const normalTaxableIncome = Math.round(rawNormalTaxable / 10) * 10;
  const taxableIncome = normalTaxableIncome + Math.round(cryptoIncome / 10) * 10;

  const slabs = regime === 'new' ? fyConfig.slabs : getOldRegimeSlabs(taxpayerType, ageGroup);
  const slabBreakdown: SlabBreakdownRow[] = slabs.map((slab) => {
    const taxableAmount = Math.max(0, Math.min(normalTaxableIncome, slab.max) - slab.min);
    return {
      label: slab.label,
      rate: slab.rate,
      taxableAmount,
      taxAmount: Math.round(taxableAmount * slab.rate),
    };
  });

  const slabTax = Math.round(computeRawSlabTax(normalTaxableIncome, slabs));
  // Section 115BBH: VDA (crypto) taxed at flat 30%, no Section 87A rebate
  const cryptoTax = Math.round(Math.round(cryptoIncome / 10) * 10 * 0.3);

  let rebate87A = 0;
  let marginalRelief87A = 0;
  if (taxpayerType === 'resident') {
    if (regime === 'new') {
      if (normalTaxableIncome <= fyConfig.rebateLimit) {
        rebate87A = Math.min(slabTax, fyConfig.maxRebate);
      } else {
        const excessOverLimit = normalTaxableIncome - fyConfig.rebateLimit;
        if (slabTax > excessOverLimit) {
          marginalRelief87A = slabTax - excessOverLimit;
        }
      }
    } else {
      // Old Regime Section 87A: up to ₹12,500 if total taxable income <= ₹5,00,000
      if (taxableIncome <= 5_00_000) {
        rebate87A = Math.min(slabTax, 12_500);
      }
    }
  }

  const taxAfterRebate = Math.max(0, slabTax - rebate87A - marginalRelief87A) + cryptoTax;
  const tiers = regime === 'new' ? NEW_SURCHARGE_TIERS : OLD_SURCHARGE_TIERS;
  const { surchargeRate, surcharge, surchargeMarginalRelief } = computeSurchargeWithMarginalRelief(
    taxableIncome,
    normalTaxableIncome,
    taxAfterRebate,
    slabs,
    tiers,
  );

  const taxBeforeCess = taxAfterRebate + surcharge;
  const cess = Math.round(taxBeforeCess * 0.04);
  const unroundedTotalTax = taxBeforeCess + cess;
  // Section 288B: round final tax payable to nearest ₹10
  const totalTax = Math.round(unroundedTotalTax / 10) * 10;
  const roundingAdjustment = totalTax - unroundedTotalTax;

  const totalGrossIncomeAllSources = ctc + Math.max(0, rentalGross) + interestIncome + businessIncome + cryptoIncome;
  // Deducted across 11 months (April–February); ₹0 TDS deducted in March
  const monthlyTds = Math.round(totalTax / 11);
  const effectiveTaxRate = totalGrossIncomeAllSources > 0 ? (totalTax / totalGrossIncomeAllSources) * 100 : 0;
  const isZeroTaxByRebate = totalTax === 0 && slabTax > 0 && rebate87A > 0;

  const totalRetirementAndPt = Math.min(
    ctc,
    employeePf + employerPf + gratuity + professionalTax + yearlyEmployerNps,
  );
  const inHandYearly = Math.max(0, totalGrossIncomeAllSources - totalRetirementAndPt - totalTax);
  const inHandMonthly = Math.round(inHandYearly / 12);

  const inHandPercent = totalGrossIncomeAllSources > 0 ? (inHandYearly / totalGrossIncomeAllSources) * 100 : 0;
  const retirementPercent =
    totalGrossIncomeAllSources > 0 ? (totalRetirementAndPt / totalGrossIncomeAllSources) * 100 : 0;
  const taxPercent = totalGrossIncomeAllSources > 0 ? (totalTax / totalGrossIncomeAllSources) * 100 : 0;

  return {
    regime,
    fyConfig,
    taxpayerType,
    ageGroup,
    employmentType,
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
    otherNormalIncome,
    cryptoIncome,
    grossTotalIncome,
    standardDeduction,
    chapter6ADeductions,
    rawTaxableIncome,
    taxableIncome,
    normalTaxableIncome,
    slabBreakdown,
    slabTax,
    cryptoTax,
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
    totalGrossIncomeAllSources,
    inHandYearly,
    inHandMonthly,
    inHandPercent,
    retirementPercent,
    taxPercent,
  };
}

export function calculateNewRegimeTax(input: TaxInput): TaxCalculationResult {
  return computeSingleRegime(input, 'new');
}

export function calculateOldRegimeTax(input: TaxInput): TaxCalculationResult {
  return computeSingleRegime(input, 'old');
}

export function compareTaxRegimes(input: TaxInput): RegimeComparisonResult {
  const newRegime = computeSingleRegime(input, 'new');
  const oldRegime = computeSingleRegime(input, 'old');
  const diff = oldRegime.totalTax - newRegime.totalTax;
  const recommended = diff > 0 ? 'new' : diff < 0 ? 'old' : 'equal';
  return {
    newRegime,
    oldRegime,
    recommended,
    savings: Math.abs(diff),
  };
}
