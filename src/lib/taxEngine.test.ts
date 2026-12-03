import { describe, expect, it } from 'vitest';
import { calculateNewRegimeTax, getDefaultSalaryComponents } from './taxEngine';

describe('New Tax Regime Calculator FY 2026-27', () => {
  it('computes ₹0 tax for ₹12,75,000 gross salaried income (zero PF/gratuity/PT)', () => {
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 12_75_000,
      monthlyEmployerNps: 0,
      employeePf: 0,
      employerPf: 0,
      gratuity: 0,
      professionalTax: 0,
    });

    expect(res.standardDeduction).toBe(75_000);
    expect(res.taxableIncome).toBe(12_00_000);
    expect(res.slabTax).toBe(60_000);
    expect(res.rebate87A).toBe(60_000);
    expect(res.totalTax).toBe(0);
    expect(res.inHandYearly).toBe(12_75_000);
  });

  it('matches ₹12,75,000 CTC with default PF, gratuity, and PT', () => {
    const defaults = getDefaultSalaryComponents(12_75_000);
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 12_75_000,
      monthlyEmployerNps: 0,
      ...defaults,
    });

    expect(res.basicSalary).toBe(6_37_500);
    expect(res.employeePf).toBe(76_500);
    expect(res.employerPf).toBe(76_500);
    expect(res.gratuity).toBe(30_664);
    expect(res.taxableIncome).toBe(10_92_840);
    expect(res.slabTax).toBe(49_284);
    expect(res.rebate87A).toBe(49_284);
    expect(res.totalTax).toBe(0);
    expect(res.inHandYearly).toBe(10_88_936);
    expect(res.inHandMonthly).toBe(90_745);
  });

  it('matches ₹20,00,000 CTC with default PF, gratuity, and PT', () => {
    const defaults = getDefaultSalaryComponents(20_00_000);
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 20_00_000,
      monthlyEmployerNps: 0,
      ...defaults,
    });

    expect(res.taxableIncome).toBe(17_56_900);
    expect(res.slabTax).toBe(1_51_380);
    expect(res.cess).toBe(6_055);
    expect(res.roundingAdjustment).toBe(5);
    expect(res.totalTax).toBe(1_57_440);
    expect(res.monthlyTds).toBe(13_120);
    expect(res.inHandYearly).toBe(15_52_060);
  });

  it('matches ₹20,00,000 gross salary (zero PF, gratuity, PT)', () => {
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 20_00_000,
      monthlyEmployerNps: 0,
      employeePf: 0,
      employerPf: 0,
      gratuity: 0,
      professionalTax: 0,
    });

    expect(res.taxableIncome).toBe(19_25_000);
    expect(res.slabTax).toBe(1_85_000);
    expect(res.cess).toBe(7_400);
    expect(res.totalTax).toBe(1_92_400);
    expect(res.monthlyTds).toBe(16_033);
    expect(res.inHandYearly).toBe(18_07_600);
  });

  it('applies Section 87A marginal relief just above ₹12,00,000 taxable income', () => {
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 12_85_000,
      monthlyEmployerNps: 0,
      employeePf: 0,
      employerPf: 0,
      gratuity: 0,
      professionalTax: 0,
    });

    expect(res.taxableIncome).toBe(12_10_000);
    expect(res.slabTax).toBe(61_500);
    expect(res.marginalRelief87A).toBe(51_500);
    expect(res.taxAfterRebate).toBe(10_000);
    expect(res.cess).toBe(400);
    expect(res.totalTax).toBe(10_400);
  });

  it('caps Employer NPS Section 80CCD(2) deduction at 14% of Basic Salary', () => {
    const defaults = getDefaultSalaryComponents(10_00_000);
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 10_00_000,
      monthlyEmployerNps: 10_000,
      ...defaults,
    });

    expect(res.maxAllowableEmployerNps).toBe(70_000);
    expect(res.allowableEmployerNps).toBe(70_000);
    expect(res.excessEmployerNps).toBe(50_000);
  });

  it('applies surcharge and surcharge marginal relief above ₹50,00,000', () => {
    const res = calculateNewRegimeTax({
      fy: '2026-27',
      ctc: 51_00_000,
      monthlyEmployerNps: 0,
      employeePf: 0,
      employerPf: 0,
      gratuity: 0,
      professionalTax: 0,
    });

    expect(res.taxableIncome).toBe(50_25_000);
    expect(res.surchargeRate).toBe(0.1);
    expect(res.surchargeMarginalRelief).toBeGreaterThan(0);
    expect(res.taxBeforeCess).toBeLessThanOrEqual(
      calculateNewRegimeTax({
        fy: '2026-27',
        ctc: 50_75_000,
        monthlyEmployerNps: 0,
        employeePf: 0,
        employerPf: 0,
        gratuity: 0,
        professionalTax: 0,
      }).taxBeforeCess + 25_000,
    );
  });

  it('supports FY 2024-25 slabs with ₹7L rebate threshold', () => {
    const res = calculateNewRegimeTax({
      fy: '2024-25',
      ctc: 7_75_000,
      monthlyEmployerNps: 0,
      employeePf: 0,
      employerPf: 0,
      gratuity: 0,
      professionalTax: 0,
    });

    expect(res.taxableIncome).toBe(7_00_000);
    expect(res.slabTax).toBe(20_000);
    expect(res.rebate87A).toBe(20_000);
    expect(res.totalTax).toBe(0);
  });
});
