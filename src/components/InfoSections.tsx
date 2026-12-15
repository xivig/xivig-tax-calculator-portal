import { ArrowUpRight, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { useState } from 'react';
import { formatINR, formatPercent } from '../lib/formatters';
import type {
  AdditionalIncomeInput,
  OldRegimeDeductionsInput,
  RegimeMode,
  TaxCalculationResult,
} from '../lib/taxEngine';

export interface WorkedExamplePayload {
  ctc: number;
  zeroDeductions?: boolean;
  regimeMode?: RegimeMode;
  additionalIncome?: AdditionalIncomeInput;
  oldDeductions?: OldRegimeDeductionsInput;
}

interface InfoSectionsProps {
  result: TaxCalculationResult;
  onLoadExample: (payload: WorkedExamplePayload) => void;
  titleExamples: string;
  titleFormula: string;
  titleSlabs: string;
  titleFaq: string;
}

const WORKED_EXAMPLES: Array<{
  title: string;
  badge: string;
  badgeColor: string;
  badgeBg: string;
  summary: string;
  taxText: string;
  payload: WorkedExamplePayload;
}> = [
  {
    title: '₹12.75L Gross Salary',
    badge: 'Zero Tax (Sec 87A)',
    badgeColor: 'var(--emerald-text)',
    badgeBg: 'var(--emerald-soft)',
    summary: 'Standard deduction (₹75,000) brings taxable income to ₹12,00,000. Full ₹60,000 Sec 87A rebate makes tax ₹0.',
    taxText: '₹0 Tax',
    payload: { ctc: 12_75_000, zeroDeductions: true, regimeMode: 'new' },
  },
  {
    title: '₹12.85L Marginal Relief',
    badge: 'Marginal Relief',
    badgeColor: 'var(--brand-text)',
    badgeBg: 'var(--brand-soft)',
    summary: 'Taxable income ₹12,10,000 has ₹61,500 slab tax, capped at ₹10,000 excess over ₹12L (+4% cess = ₹10,400).',
    taxText: '₹10,400 Tax',
    payload: { ctc: 12_85_000, zeroDeductions: true, regimeMode: 'new' },
  },
  {
    title: 'Ms. Riya: Old vs New',
    badge: 'Compare Both',
    badgeColor: 'var(--violet-text)',
    badgeBg: 'var(--violet-soft)',
    summary: '₹15L salary + ₹50k freelance + ₹7k interest + ₹1.5L home loan interest. New Regime saves ₹1,19,810 vs Old.',
    taxText: 'Save ₹1.20 L',
    payload: {
      ctc: 15_00_000,
      zeroDeductions: true,
      regimeMode: 'compare',
      additionalIncome: { businessIncome: 50_000, interestIncome: 7_000 },
      oldDeductions: { homeLoanInterestSelf: 1_50_000, sec80TTA: 7_000 },
    },
  },
  {
    title: '₹20L Salaried CTC',
    badge: '20% Slab Bracket',
    badgeColor: 'var(--text-secondary)',
    badgeBg: 'var(--bg-subtle)',
    summary: 'Taxable income ₹17,56,900 with default PF/gratuity results in ₹1,57,440 tax (7.87% effective rate).',
    taxText: '₹1,57,440 Tax',
    payload: { ctc: 20_00_000, zeroDeductions: false, regimeMode: 'new' },
  },
];

const DEDUCTION_COMPARISON_ROWS = [
  { benefit: 'Rebate under Section 87A', oldVal: 'Up to ₹12,500 (taxable income ≤ ₹5,00,000)', newVal: 'Up to ₹60,000 (taxable income ≤ ₹12,00,000)' },
  { benefit: 'Standard Deduction (Salaried)', oldVal: '₹50,000', newVal: '₹75,000' },
  { benefit: 'Section 80C (PPF, ELSS, EPF, LIC)', oldVal: 'Allowed (up to ₹1,50,000)', newVal: 'Not Allowed' },
  { benefit: 'HRA & LTA Exemptions', oldVal: 'Allowed', newVal: 'Not Allowed' },
  { benefit: 'Home Loan Interest (Self-Occupied, Sec 24b)', oldVal: 'Allowed (up to ₹2,00,000)', newVal: 'Not Allowed' },
  { benefit: 'NPS Deduction', oldVal: 'Self (80CCD-1B ₹50k) + Employer (10%)', newVal: 'Employer Contribution only (80CCD-2 up to 14%)' },
  { benefit: 'Set-off House Property Loss', oldVal: 'Allowed (up to ₹2,00,000)', newVal: 'Not Allowed' },
  { benefit: 'Section 80D (Health Insurance)', oldVal: 'Allowed', newVal: 'Not Allowed' },
];

const SALARY_WISE_ROWS = [
  { income: '₹8,00,000', newTax: 'Nil (Rebate u/s 87A)', oldTax: '₹75,400', savings: '₹75,400' },
  { income: '₹10,00,000', newTax: 'Nil (Rebate u/s 87A)', oldTax: '₹1,17,000', savings: '₹1,17,000' },
  { income: '₹12,00,000', newTax: 'Nil (Rebate u/s 87A)', oldTax: '₹1,79,400', savings: '₹1,79,400' },
  { income: '₹13,00,000', newTax: '₹78,000', oldTax: '₹2,10,600', savings: '₹1,32,600' },
  { income: '₹15,00,000', newTax: '₹1,09,200', oldTax: '₹2,73,000', savings: '₹1,63,800' },
  { income: '₹20,00,000', newTax: '₹2,08,000', oldTax: '₹4,29,000', savings: '₹2,21,000' },
  { income: '₹25,00,000', newTax: '₹3,43,200', oldTax: '₹5,85,000', savings: '₹2,41,800' },
  { income: '₹30,00,000', newTax: '₹4,99,200', oldTax: '₹7,41,000', savings: '₹2,41,800' },
];

const FAQ_ITEMS = [
  {
    q: 'How is income tax zero up to ₹12.75 Lakhs in FY 2026-27?',
    a: 'Salaried individuals automatically receive a ₹75,000 Standard Deduction under the New Tax Regime. On ₹12,75,000 gross salary, taxable income becomes ₹12,00,000. The slab tax of ₹60,000 is 100% offset by the Section 87A rebate (up to ₹60,000 for resident individuals with normal-rate taxable income ≤ ₹12,00,000).',
  },
  {
    q: 'Does the calculator compare the Old vs the New Tax Regime?',
    a: 'Yes! Switch the Regime mode to "Compare Both (Recommended)" to see your New Regime and Old Regime tax side-by-side and automatically identify which regime saves more.',
  },
  {
    q: 'Can NRIs use this tax calculator and claim Section 87A rebate?',
    a: 'Yes, NRIs can select "NRI" under Profile & Other Income to estimate tax on India-sourced income (salary, rent, bank interest, freelance, or VDA). Per Indian Income Tax rules, NRIs are not eligible for Section 87A rebate or senior-citizen basic exemption limits.',
  },
  {
    q: 'What happens if my taxable income slightly exceeds ₹12,00,000?',
    a: 'Section 87A Marginal Relief ensures that your tax before 4% cess never exceeds the income amount above ₹12,00,000. For example, at ₹12,10,000 taxable income, raw slab tax is ₹61,500, but marginal relief caps base tax at ₹10,000 (+₹400 cess = ₹10,400).',
  },
  {
    q: 'Can I calculate tax if I have multiple income sources or salary arrears?',
    a: 'Yes. Open the "Profile & Other Income" tab to enter rental income, savings/FD interest, freelancing/business income, or crypto (VDA) net gains, or add salary arrears directly into your Annual Salary/CTC.',
  },
  {
    q: 'Why are Employer PF and Gratuity subtracted before calculating Gross Salary?',
    a: 'CTC (Cost to Company) includes employer retirement contributions such as Employer PF (up to 12% of Basic) and Gratuity (4.81% of Basic). These employer components are excluded from taxable cash salary, whereas Employee PF is deducted from take-home pay.',
  },
  {
    q: 'How does Employer NPS (Section 80CCD-2) save extra tax?',
    a: 'Employer contributions to your NPS account are deductible up to 14% of Basic Salary under the New Tax Regime (and up to 10% under the Old Tax Regime for private-sector employees).',
  },
  {
    q: 'How do Section 288A and 288B rounding rules work?',
    a: 'Under Section 288A, total taxable income is rounded to the nearest multiple of ₹10. Under Section 288B, final total tax payable (after rebate, surcharge, and 4% Health & Education Cess) is also rounded to the nearest ₹10.',
  },
  {
    q: 'Does this calculator estimate Monthly TDS as well?',
    a: 'Yes. Annual tax liability divided by 11 months (April–February, with ₹0 TDS deducted in March) is shown as Monthly TDS alongside your average monthly in-hand take-home salary.',
  },
  {
    q: 'When does Surcharge apply under the Old vs New Tax Regime?',
    a: 'Surcharge applies when taxable income exceeds ₹50 Lakhs: 10% (₹50L–₹1Cr), 15% (₹1Cr–₹2Cr), 25% (₹2Cr–₹5Cr). Above ₹5 Crore, surcharge is capped at 25% under the New Tax Regime vs 37% under the Old Tax Regime (with marginal relief near thresholds).',
  },
];

export function InfoSections({
  result,
  onLoadExample,
  titleExamples,
  titleFormula,
  titleSlabs,
  titleFaq,
}: InfoSectionsProps) {
  const [openFaqs, setOpenFaqs] = useState<Record<number, boolean>>({ 0: true });

  function toggleFaq(idx: number) {
    setOpenFaqs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', marginTop: '24px' }}>
      {/* Worked Examples */}
      <section id="worked-examples" className="card" style={{ padding: '24px' }}>
        <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {titleExamples}
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Click any scenario below to load its exact numbers directly into the calculator.
        </p>

        <div className="examples-grid">
          {WORKED_EXAMPLES.map((ex) => (
            <div
              key={ex.title}
              className="card-interactive"
              style={{
                border: '1px solid var(--border)',
                borderRadius: '14px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                background: 'var(--bg-subtle)',
                transition: 'border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease',
              }}
            >
              <div>
                <span
                  style={{
                    display: 'inline-block',
                    fontSize: '11px',
                    fontWeight: 700,
                    padding: '3px 9px',
                    borderRadius: '999px',
                    color: ex.badgeColor,
                    background: ex.badgeBg,
                    marginBottom: '8px',
                  }}
                >
                  {ex.badge}
                </span>
                <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {ex.title}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{ex.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onLoadExample(ex.payload)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  border: '1px solid var(--brand-border)',
                  background: 'var(--brand-soft)',
                  color: 'var(--brand-text)',
                  borderRadius: '999px',
                  padding: '8px 14px',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <span>{ex.taxText}</span>
                <ArrowUpRight size={15} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Live Formula Card */}
      <section id="tax-formula" className="card" style={{ padding: '24px' }}>
        <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {titleFormula}
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Active regime: <strong>{result.regime === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}</strong> (with
          Section 288A &amp; 288B rounding to nearest ₹10):
        </p>

        <div
          style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '16px',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '14px',
            color: 'var(--text-primary)',
            overflowX: 'auto',
          }}
        >
          <div style={{ fontWeight: 700, color: 'var(--brand-text)', marginBottom: '8px' }}>
            Tax = P (Slab Tax{result.cryptoTax > 0 ? ' + VDA' : ''}) − R (87A Rebate &amp; Relief) + S (Surcharge) + H (4% Cess) + D (Rounding)
          </div>
          <div>
            = {formatINR(result.slabTax + result.cryptoTax)} − {formatINR(result.rebate87A + result.marginalRelief87A)} +{' '}
            {formatINR(result.surcharge)} + {formatINR(result.cess)} +{' '}
            {result.roundingAdjustment >= 0 ? `+₹${result.roundingAdjustment}` : `−₹${Math.abs(result.roundingAdjustment)}`}{' '}
            = <strong style={{ color: 'var(--emerald-text)' }}>{formatINR(result.totalTax)}</strong>
          </div>
        </div>
      </section>

      {/* Active Slabs Table */}
      <section id="slab-table" className="card" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            {titleSlabs} ({result.regime === 'new' ? result.fyConfig.label : 'Old Regime'})
          </h2>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--emerald-text)',
              background: 'var(--emerald-soft)',
              padding: '4px 10px',
              borderRadius: '999px',
            }}
          >
            Standard Deduction (Salaried):{' '}
            {formatINR(result.regime === 'new' ? result.fyConfig.standardDeduction : result.fyConfig.oldStandardDeduction)}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="elite-table tabular-nums" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <th style={{ padding: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Taxable Income Slab</th>
                <th style={{ padding: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Tax Rate</th>
                <th style={{ padding: '12px', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'right' }}>
                  Your Income in Slab
                </th>
                <th style={{ padding: '12px', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'right' }}>
                  Slab Tax
                </th>
              </tr>
            </thead>
            <tbody>
              {result.slabBreakdown.map((row) => (
                <tr key={row.label} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '12px', fontWeight: 500, color: 'var(--text-primary)' }}>{row.label}</td>
                  <td style={{ padding: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>
                    {row.rate === 0 ? 'Nil (0%)' : formatPercent(row.rate * 100, 0)}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: 'var(--text-secondary)' }}>
                    {formatINR(row.taxableAmount)}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {formatINR(row.taxAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          style={{
            marginTop: '14px',
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-border)',
            borderRadius: '10px',
            padding: '12px',
            fontSize: '13px',
            color: 'var(--brand-text-strong)',
          }}
        >
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            4% Health &amp; Education Cess applies on tax payable (after Section 87A rebate and surcharge). For resident
            individuals under the New Regime ({result.fyConfig.shortLabel}), Section 87A rebate makes tax ₹0 up to{' '}
            {formatINR(result.fyConfig.rebateLimit)} normal taxable income ({formatINR(result.fyConfig.zeroTaxGrossSalary)}{' '}
            gross salary with ₹75,000 standard deduction).
          </span>
        </div>
      </section>

      {/* Side-by-Side Old vs New Comparison Reference Tables */}
      <section id="regime-comparison-guide" className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
            New vs Old Tax Regime: Slabs, Deductions &amp; Salary Comparison
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            Side-by-side comparison for FY 2025-26 &amp; FY 2026-27 (AY 2027-28). Under the Old Regime, resident senior
            citizens (60–80) get ₹3,00,000 nil exemption and super senior citizens (80+) get ₹5,00,000 nil exemption.
          </p>

          <div style={{ overflowX: 'auto' }}>
            <table className="elite-table tabular-nums" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-primary)' }}>New Regime Taxable Income</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--brand-text)' }}>New Rate</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-primary)' }}>Old Regime (&lt;60 / NRI)</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--text-secondary)' }}>Old Rate</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['Up to ₹4,00,000', 'Nil', 'Up to ₹2,50,000', 'Nil'],
                  ['₹4,00,001 – ₹8,00,000', '5%', '₹2,50,001 – ₹5,00,000', '5%'],
                  ['₹8,00,001 – ₹12,00,000', '10%', '₹5,00,001 – ₹10,00,000', '20%'],
                  ['₹12,00,001 – ₹16,00,000', '15%', 'Above ₹10,00,000', '30%'],
                  ['₹16,00,001 – ₹20,00,000', '20%', '—', '—'],
                  ['₹20,00,001 – ₹24,00,000', '25%', '—', '—'],
                  ['Above ₹24,00,000', '30%', '—', '—'],
                ].map((r) => (
                  <tr key={r[0]} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{r[0]}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--brand-text)' }}>{r[1]}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{r[2]}</td>
                    <td style={{ padding: '10px 12px', fontWeight: 600 }}>{r[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Deductions Matrix */}
        <div>
          <h3 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
            Tax Deductions: Old vs New Tax Regime
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="elite-table tabular-nums" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Tax Benefit</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>Old Tax Regime</th>
                  <th style={{ padding: '10px 12px', fontWeight: 700 }}>New Tax Regime</th>
                </tr>
              </thead>
              <tbody>
                {DEDUCTION_COMPARISON_ROWS.map((row) => (
                  <tr key={row.benefit} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 600, color: 'var(--text-primary)' }}>{row.benefit}</td>
                    <td style={{ padding: '10px 12px', color: 'var(--text-secondary)' }}>{row.oldVal}</td>
                    <td style={{ padding: '10px 12px', color: row.newVal === 'Not Allowed' ? 'var(--text-muted)' : 'var(--emerald-text)', fontWeight: row.newVal === 'Not Allowed' ? 500 : 600 }}>
                      {row.newVal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Salary-Wise Breakdown & Surcharge */}
        <div className="grid-2 grid-2-equal">
          <div>
            <h3 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Salary-Wise Tax Comparison (Without Extra Deductions)
            </h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                    <th style={{ padding: '9px 10px' }}>Taxable Income</th>
                    <th style={{ padding: '9px 10px' }}>New Regime</th>
                    <th style={{ padding: '9px 10px' }}>Old Regime</th>
                    <th style={{ padding: '9px 10px', color: 'var(--emerald-text)' }}>Savings</th>
                  </tr>
                </thead>
                <tbody>
                  {SALARY_WISE_ROWS.map((r) => (
                    <tr key={r.income} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '9px 10px', fontWeight: 600 }}>{r.income}</td>
                      <td style={{ padding: '9px 10px' }}>{r.newTax}</td>
                      <td style={{ padding: '9px 10px' }}>{r.oldTax}</td>
                      <td style={{ padding: '9px 10px', fontWeight: 700, color: 'var(--emerald-text)' }}>{r.savings}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 10px', fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Surcharge Rates &amp; Historical New Regime Evolution
            </h3>
            <div style={{ overflowX: 'auto', marginBottom: '14px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: 'var(--bg-subtle)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                    <th style={{ padding: '9px 10px' }}>Taxable Income Tier</th>
                    <th style={{ padding: '9px 10px' }}>Old Regime</th>
                    <th style={{ padding: '9px 10px' }}>New Regime</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ['₹50 Lakhs to ₹1 Crore', '10%', '10%'],
                    ['₹1 Crore to ₹2 Crores', '15%', '15%'],
                    ['₹2 Crores to ₹5 Crores', '25%', '25%'],
                    ['More than ₹5 Crores', '37%', '25% (Capped)'],
                  ].map((r) => (
                    <tr key={r[0]} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <td style={{ padding: '9px 10px', fontWeight: 600 }}>{r[0]}</td>
                      <td style={{ padding: '9px 10px' }}>{r[1]}</td>
                      <td style={{ padding: '9px 10px', fontWeight: 700, color: 'var(--brand-text)' }}>{r[2]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: '10px',
                padding: '12px',
                fontSize: '12.5px',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong>Historical New Regime Evolution:</strong> FY 2023-24 had 0–3L–6L–9L–12L–15L slabs (₹50k std ded.,
              ₹7L rebate); FY 2024-25 widened 5% to 3L–7L and raised standard deduction to ₹75,000; FY 2025-26 &amp;
              FY 2026-27 widened slabs to 4L steps up to ₹24L with ₹12L Section 87A rebate (zero tax up to ₹12.75L salary).
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="card" style={{ padding: '24px' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
          {titleFaq}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {FAQ_ITEMS.map((item, idx) => {
            const open = !!openFaqs[idx];
            return (
              <div
                key={item.q}
                style={{
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  aria-expanded={open}
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    background: open ? 'var(--bg-subtle)' : 'var(--bg-card)',
                    border: 'none',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    fontSize: '15px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  <span>{item.q}</span>
                  {open ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                </button>
                {open && (
                  <div style={{ padding: '0 16px 16px', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--bg-subtle)' }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
