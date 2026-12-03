import { ArrowUpRight, ChevronDown, ChevronUp, Info } from 'lucide-react';
import { useState } from 'react';
import { formatINR, formatPercent } from '../lib/formatters';
import type { TaxCalculationResult } from '../lib/taxEngine';

interface InfoSectionsProps {
  result: TaxCalculationResult;
  onLoadExample: (ctc: number, zeroDeductions?: boolean) => void;
  titleExamples: string;
  titleFormula: string;
  titleSlabs: string;
  titleFaq: string;
}

const WORKED_EXAMPLES = [
  {
    title: '₹12.75L Gross Salary',
    badge: 'Zero Tax (Sec 87A)',
    badgeColor: '#059669',
    badgeBg: '#ecfdf5',
    ctc: 12_75_000,
    zeroDeductions: true,
    summary: 'Standard deduction (₹75,000) brings taxable income to ₹12,00,000. Full ₹60,000 Sec 87A rebate makes tax ₹0.',
    taxText: '₹0 Tax',
  },
  {
    title: '₹12.85L Marginal Relief',
    badge: 'Marginal Relief',
    badgeColor: '#2563eb',
    badgeBg: '#eff6ff',
    ctc: 12_85_000,
    zeroDeductions: true,
    summary: 'Taxable income ₹12,10,000 has ₹61,500 slab tax, capped at ₹10,000 excess over ₹12L (+4% cess = ₹10,400).',
    taxText: '₹10,400 Tax',
  },
  {
    title: '₹15L Salaried CTC',
    badge: 'Default PF + PT',
    badgeColor: '#475569',
    badgeBg: '#f1f5f9',
    ctc: 15_00_000,
    zeroDeductions: false,
    summary: 'Employer PF & gratuity reduce gross salary, leaving taxable income near ₹12.99L and lower effective tax.',
    taxText: 'Load ₹15L',
  },
  {
    title: '₹20L Salaried CTC',
    badge: '20% Slab Bracket',
    badgeColor: '#475569',
    badgeBg: '#f1f5f9',
    ctc: 20_00_000,
    zeroDeductions: false,
    summary: 'Taxable income ₹17,56,900 with default PF/gratuity results in ₹1,57,440 tax (7.87% effective rate).',
    taxText: '₹1,57,440 Tax',
  },
];

const FAQ_ITEMS = [
  {
    q: 'How is income tax zero up to ₹12.75 Lakhs in FY 2026-27?',
    a: 'Salaried individuals automatically receive a ₹75,000 Standard Deduction under the New Tax Regime. On ₹12,75,000 gross salary, taxable income becomes ₹12,00,000. The slab tax of ₹60,000 is 100% offset by the Section 87A rebate (up to ₹60,000 for taxable income ≤ ₹12,00,000).',
  },
  {
    q: 'What happens if my taxable income slightly exceeds ₹12,00,000?',
    a: 'Section 87A Marginal Relief ensures that your tax before 4% cess never exceeds the income amount above ₹12,00,000. For example, at ₹12,10,000 taxable income, raw slab tax is ₹61,500, but marginal relief caps base tax at ₹10,000 (+₹400 cess = ₹10,400).',
  },
  {
    q: 'Why are Employer PF and Gratuity subtracted before calculating Gross Salary?',
    a: 'CTC (Cost to Company) includes employer retirement contributions such as Employer PF (up to 12% of Basic) and Gratuity (4.81% of Basic). These employer components are excluded from taxable cash salary (within statutory limits), whereas Employee PF is deducted from your in-hand pay without a separate New Regime tax deduction.',
  },
  {
    q: 'How does Employer NPS (Section 80CCD-2) save extra tax?',
    a: 'Under the New Tax Regime, employer contributions to your NPS account are deductible up to 14% of Basic Salary under Section 80CCD(2). Any contribution exceeding 14% of Basic is treated as taxable salary.',
  },
  {
    q: 'Is Professional Tax deductible under the New Tax Regime?',
    a: 'No. Professional Tax (typically up to ₹2,400–₹2,500/year) reduces your monthly/annual in-hand salary, but it is not deductible when computing taxable income under the New Tax Regime.',
  },
  {
    q: 'Are 80C, 80D, or HRA exemptions available in the New Tax Regime?',
    a: 'No. Common Old Regime deductions like Section 80C (PPF/ELSS/LIC), 80D (health insurance), and HRA are not available under the New Tax Regime. Instead, you receive lower slab rates, ₹75,000 Standard Deduction, and Employer NPS (80CCD-2).',
  },
  {
    q: 'How do Section 288A and 288B rounding rules work?',
    a: 'Under Section 288A, total taxable income is rounded to the nearest multiple of ₹10. Under Section 288B, final total tax payable (after rebate, surcharge, and 4% Health & Education Cess) is also rounded to the nearest ₹10.',
  },
  {
    q: 'When does Surcharge apply under the New Tax Regime?',
    a: 'Surcharge applies when taxable income exceeds ₹50 Lakhs: 10% above ₹50L up to ₹1 Cr, 15% above ₹1 Cr up to ₹2 Cr, and capped at 25% above ₹2 Cr (with surcharge marginal relief near each threshold).',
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
        <h2 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
          {titleExamples}
        </h2>
        <p style={{ margin: '0 0 18px', fontSize: '14px', color: '#475569' }}>
          Click any scenario below to load its exact numbers directly into the calculator.
        </p>

        <div className="examples-grid">
          {WORKED_EXAMPLES.map((ex) => (
            <div
              key={ex.title}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '14px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '12px',
                background: '#ffffff',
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
                <h3 style={{ margin: '0 0 6px', fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                  {ex.title}
                </h3>
                <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: 1.5 }}>{ex.summary}</p>
              </div>
              <button
                type="button"
                onClick={() => onLoadExample(ex.ctc, ex.zeroDeductions)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  border: '1px solid #bfdbfe',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  borderRadius: '10px',
                  padding: '8px 12px',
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
        <h2 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
          {titleFormula}
        </h2>
        <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#475569' }}>
          Under the Income Tax Act (with Section 288A &amp; 288B rounding to the nearest ₹10):
        </p>

        <div
          style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '16px',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
            fontSize: '14px',
            color: '#0f172a',
            overflowX: 'auto',
          }}
        >
          <div style={{ fontWeight: 700, color: '#2563eb', marginBottom: '8px' }}>
            Tax = P (Slab Tax) − R (87A Rebate &amp; Relief) + S (Surcharge) + H (4% Cess) + D (Sec 288B Rounding)
          </div>
          <div>
            = {formatINR(result.slabTax)} − {formatINR(result.rebate87A + result.marginalRelief87A)} +{' '}
            {formatINR(result.surcharge)} + {formatINR(result.cess)} +{' '}
            {result.roundingAdjustment >= 0 ? `+₹${result.roundingAdjustment}` : `−₹${Math.abs(result.roundingAdjustment)}`}{' '}
            = <strong style={{ color: '#059669' }}>{formatINR(result.totalTax)}</strong>
          </div>
        </div>
      </section>

      {/* Tax Slabs Table */}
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
          <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
            {titleSlabs} ({result.fyConfig.label})
          </h2>
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#059669',
              background: '#ecfdf5',
              padding: '4px 10px',
              borderRadius: '999px',
            }}
          >
            Standard Deduction: {formatINR(result.fyConfig.standardDeduction)}
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '12px', fontWeight: 600, color: '#475569' }}>Taxable Income Slab</th>
                <th style={{ padding: '12px', fontWeight: 600, color: '#475569' }}>Tax Rate</th>
                <th style={{ padding: '12px', fontWeight: 600, color: '#475569', textAlign: 'right' }}>
                  Your Income in Slab
                </th>
                <th style={{ padding: '12px', fontWeight: 600, color: '#475569', textAlign: 'right' }}>
                  Slab Tax
                </th>
              </tr>
            </thead>
            <tbody>
              {result.slabBreakdown.map((row) => (
                <tr key={row.label} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px', fontWeight: 500, color: '#0f172a' }}>{row.label}</td>
                  <td style={{ padding: '12px', color: '#334155', fontWeight: 600 }}>
                    {row.rate === 0 ? 'Nil (0%)' : formatPercent(row.rate * 100, 0)}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', color: '#475569' }}>
                    {formatINR(row.taxableAmount)}
                  </td>
                  <td style={{ padding: '12px', textAlign: 'right', fontWeight: 600, color: '#0f172a' }}>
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
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '10px',
            padding: '12px',
            fontSize: '13px',
            color: '#1e3a8a',
          }}
        >
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>
            4% Health &amp; Education Cess applies on tax payable (after Section 87A rebate and surcharge).
            Section 87A rebate makes tax ₹0 up to {formatINR(result.fyConfig.rebateLimit)} taxable income (
            {formatINR(result.fyConfig.zeroTaxGrossSalary)} gross salary with ₹75,000 standard deduction).
          </span>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="card" style={{ padding: '24px' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: 700, color: '#0f172a' }}>
          {titleFaq}
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {FAQ_ITEMS.map((item, idx) => {
            const open = !!openFaqs[idx];
            return (
              <div
                key={item.q}
                style={{
                  border: '1px solid #e2e8f0',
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
                    background: open ? '#f8fafc' : '#ffffff',
                    border: 'none',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    fontSize: '15px',
                    fontWeight: 600,
                    color: '#0f172a',
                    cursor: 'pointer',
                  }}
                >
                  <span>{item.q}</span>
                  {open ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
                </button>
                {open && (
                  <div style={{ padding: '0 16px 16px', fontSize: '14px', color: '#475569', lineHeight: 1.6 }}>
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
