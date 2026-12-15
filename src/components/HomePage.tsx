import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Calculator,
  CheckCircle2,
  Coins,
  FileSpreadsheet,
  Globe2,
  Layers,
  PiggyBank,
  Scale,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { formatINR, formatINRCompact, formatPercent } from '../lib/formatters';
import {
  compareTaxRegimes,
  FY_CONFIGS,
  type FinancialYear,
  type RegimeMode,
} from '../lib/taxEngine';
import type { Language } from '../lib/translations';

type InputTab = 'salary' | 'income' | 'deductions';

interface HomePageProps {
  lang: Language;
  selectedFy: FinancialYear;
  onSelectFy: (fy: FinancialYear) => void;
  onOpenCalculator: (options?: {
    ctc?: number;
    fy?: FinancialYear;
    regimeMode?: RegimeMode;
    tab?: InputTab;
    sectionId?: string;
  }) => void;
}

const HOME_COPY = {
  en: {
    badge: 'Finance Act 2026 • FY 2026-27 (AY 2027-28)',
    heroTitlePrefix: 'Smart Indian Income Tax &',
    heroTitleHighlight: 'In-Hand Salary Portal',
    heroSubtitle:
      'Compare New vs Old Tax Regimes side by side, verify Section 87A zero-tax eligibility up to ₹12.75L, model Employer NPS & PF, and calculate exact monthly take-home pay in seconds.',
    ctaPrimary: 'Launch Tax Calculator',
    ctaCompare: 'Compare Old vs New',
    ctaSlabs: 'View Tax Slabs',
    previewTitle: 'Instant Tax Snapshot',
    previewSubtitle: 'Pick a CTC & Financial Year to preview live numbers',
    previewCustomize: 'Open Full Breakdown',
    statZeroTaxLabel: 'Zero-Tax Salaried Limit',
    statZeroTaxSub: 'FY 2026-27 New Regime (incl. ₹75K Std Ded)',
    statFyLabel: 'Financial Years',
    statFySub: 'FY 2026-27, 2025-26 & 2024-25',
    statCoverageLabel: 'Taxpayer Profiles',
    statCoverageSub: 'Resident, NRI, Senior & Super Senior',
    statPrivacyLabel: 'Client-Side Engine',
    statPrivacySub: 'Instant calculation, URL share & PDF print',
    modulesEyebrow: 'PORTAL CAPABILITIES',
    modulesTitle: 'Everything you need for accurate tax planning',
    modulesSubtitle:
      'Jump directly into the module that matches your income structure, deductions, or residency status.',
    scenariosEyebrow: 'QUICK-START SCENARIOS',
    scenariosTitle: 'Start from a realistic salary benchmark',
    scenariosSubtitle:
      'Each card computes live numbers using our tax engine. Click any scenario to open and customize it in the calculator.',
    slabsEyebrow: 'FY 2026-27 AT A GLANCE',
    slabsTitle: 'New Tax Regime Slabs (Default)',
    slabsSubtitle:
      '7 progressive slabs from 0% to 30%, plus ₹75,000 Standard Deduction and Section 87A rebate up to ₹12,00,000 taxable income.',
    bottomTitle: 'Ready to calculate your exact FY 2026-27 tax & take-home?',
    bottomSubtitle:
      'Switch regimes, add rental or crypto income, claim Chapter VI-A deductions, and export a clean summary.',
    monthlyInHandLabel: 'MONTHLY IN-HAND (NEW REGIME)',
    newRegimeTaxLabel: 'New Regime Tax',
    oldRegimeTaxLabel: 'Old Regime Tax (No 80C/HRA)',
    inHandPerMoLabel: 'In-Hand / mo',
    compareAllSlabsBtn: 'Compare All Slabs',
    readFaqsBtn: 'Read FAQs',
    modSalaryTitle: 'Salary & CTC Structure',
    modSalaryDesc:
      'Configure Basic (50% of CTC), Employee & Employer PF, Gratuity, Professional Tax, and Employer NPS u/s 80CCD(2).',
    modSalaryCta: 'Configure Salary',
    modProfileTitle: 'Resident, NRI & Age Slabs',
    modProfileDesc:
      'Switch between Resident & NRI rules, Senior (60–80) & Super Senior (80+) Old Regime slabs, and employment modes.',
    modProfileCta: 'Set Taxpayer Profile',
    modIncomeTitle: 'Rental, Interest & Crypto',
    modIncomeDesc:
      'Include rental income u/s 24(a), FD/savings interest, freelance/business profits, and flat 30% VDA/Crypto tax u/s 115BBH.',
    modIncomeCta: 'Add Income Sources',
    modDeductionsTitle: 'Old Regime Deductions',
    modDeductionsDesc:
      'Compare breakeven points by entering 80C, 80D, HRA, LTA, Home Loan Interest u/s 24(b), 80CCD(1B), 80E, and 80G.',
    modDeductionsCta: 'Compare Deductions',
  },
  hi: {
    badge: 'फाइनेंस एक्ट 2026 • FY 2026-27 (AY 2027-28)',
    heroTitlePrefix: 'स्मार्ट भारतीय आयकर और',
    heroTitleHighlight: 'इन-हैंड सैलरी पोर्टल',
    heroSubtitle:
      'न्यू और ओल्ड टैक्स रिजीम की तुलना करें, ₹12.75L तक शून्य टैक्स (Sec 87A) जांचें, नियोक्ता NPS व PF जोड़ें और सेकंडों में सटीक मासिक टेक-होम सैलरी जानें।',
    ctaPrimary: 'टैक्स कैलकुलेटर खोलें',
    ctaCompare: 'ओल्ड बनाम न्यू तुलना करें',
    ctaSlabs: 'टैक्स स्लैब देखें',
    previewTitle: 'त्वरित टैक्स प्रीव्यू',
    previewSubtitle: 'लाइव गणना देखने के लिए CTC और वित्तीय वर्ष चुनें',
    previewCustomize: 'पूरा विवरण खोलें',
    statZeroTaxLabel: 'शून्य-टैक्स सैलरी सीमा',
    statZeroTaxSub: 'FY 2026-27 न्यू रिजीम (₹75K स्टैंडर्ड डिडक्शन सहित)',
    statFyLabel: 'वित्तीय वर्ष',
    statFySub: 'FY 2026-27, 2025-26 और 2024-25',
    statCoverageLabel: 'टैक्सपेयर प्रोफाइल',
    statCoverageSub: 'निवासी, NRI, सीनियर और सुपर सीनियर',
    statPrivacyLabel: 'क्लाइंट-साइड इंजन',
    statPrivacySub: 'तुरंत गणना, URL शेयर और PDF प्रिंट',
    modulesEyebrow: 'पोर्टल मॉड्यूल',
    modulesTitle: 'सटीक टैक्स प्लानिंग के लिए सभी जरूरी टूल',
    modulesSubtitle: 'अपनी आय, कटौतियों या रेजीडेंसी स्थिति के अनुसार सीधे सही टैब में जाएं।',
    scenariosEyebrow: 'त्वरित सैलरी उदाहरण',
    scenariosTitle: 'तैयार सैलरी बेंचमार्क से शुरुआत करें',
    scenariosSubtitle:
      'प्रत्येक कार्ड हमारे लाइव टैक्स इंजन से गणना दिखाता है। कस्टमाइज़ करने के लिए किसी भी कार्ड पर क्लिक करें।',
    slabsEyebrow: 'FY 2026-27 मुख्य स्लैब',
    slabsTitle: 'न्यू टैक्स रिजीम स्लैब (डिफ़ॉल्ट)',
    slabsSubtitle:
      '0% से 30% तक 7 स्लैब, ₹75,000 स्टैंडर्ड डिडक्शन और ₹12,00,000 कर योग्य आय तक Sec 87A छूट।',
    bottomTitle: 'FY 2026-27 का सटीक टैक्स और इन-हैंड सैलरी निकालने के लिए तैयार हैं?',
    bottomSubtitle: 'रिजीम बदलें, अन्य आय व कटौतियां जोड़ें और साफ सारांश शेयर या प्रिंट करें।',
    monthlyInHandLabel: 'मासिक इन-हैंड (न्यू रिजीम)',
    newRegimeTaxLabel: 'न्यू रिजीम टैक्स',
    oldRegimeTaxLabel: 'ओल्ड रिजीम टैक्स (बिना 80C/HRA)',
    inHandPerMoLabel: 'इन-हैंड / माह',
    compareAllSlabsBtn: 'सभी स्लैब तुलना करें',
    readFaqsBtn: 'FAQs पढ़ें',
    modSalaryTitle: 'सैलरी और CTC संरचना',
    modSalaryDesc:
      'बेसिक सैलरी (50% CTC), कर्मचारी/नियोक्ता PF, ग्रेच्युटी, प्रोफेशनल टैक्स और नियोक्ता NPS (80CCD-2) सेट करें।',
    modSalaryCta: 'सैलरी सेट करें',
    modProfileTitle: 'निवासी, NRI और आयु स्लैब',
    modProfileDesc: 'निवासी और NRI नियम, सीनियर (60–80) व सुपर सीनियर (80+) स्लैब और रोजगार प्रकार चुनें।',
    modProfileCta: 'प्रोफाइल चुनें',
    modIncomeTitle: 'किराया, ब्याज और क्रिप्टो',
    modIncomeDesc: 'रेंटल आय u/s 24(a), बैंक/FD ब्याज, फ्रीलांस आय और 30% VDA/क्रिप्टो टैक्स u/s 115BBH जोड़ें।',
    modIncomeCta: 'अन्य आय जोड़ें',
    modDeductionsTitle: 'ओल्ड रिजीम कटौतियां',
    modDeductionsDesc: '80C, 80D, HRA, LTA, होम लोन ब्याज u/s 24(b), 80CCD(1B), 80E और 80G से बचत तुलना करें।',
    modDeductionsCta: 'कटौतियों की तुलना करें',
  },
} as const;

const PREVIEW_CTCS = [10_00_000, 12_75_000, 15_00_000, 20_00_000, 30_00_000];

function buildScenarioPresets(fy: FinancialYear, lang: Language): Array<{
  title: string;
  tag: string;
  ctc: number;
  regimeMode: RegimeMode;
  desc: string;
}> {
  const zeroTaxGross = FY_CONFIGS[fy].zeroTaxGrossSalary;
  const is2024 = fy === '2024-25';

  if (lang === 'hi') {
    return [
      {
        title: 'शुरुआती सैलरी पैकेज',
        tag: '₹10L CTC',
        ctc: 10_00_000,
        regimeMode: is2024 ? 'compare' : 'new',
        desc: is2024
          ? 'FY 2024-25 न्यू रिजीम में मानक ₹75,000 डिडक्शन और स्लैब टैक्स गणना देखें।'
          : `${FY_CONFIGS[fy].shortLabel} न्यू रिजीम में Sec 87A छूट के साथ शून्य टैक्स।`,
      },
      {
        title: 'शून्य-टैक्स सीमा',
        tag: `${formatINRCompact(zeroTaxGross)} CTC`,
        ctc: zeroTaxGross,
        regimeMode: 'new',
        desc: `₹75,000 स्टैंडर्ड डिडक्शन के बाद ₹0 टैक्स वाली अधिकतम सैलरी (${FY_CONFIGS[fy].shortLabel})।`,
      },
      {
        title: 'मिड-करियर तुलना',
        tag: '₹20L CTC',
        ctc: 20_00_000,
        regimeMode: 'compare',
        desc: '80C/HRA क्लेम करने से पहले ओल्ड बनाम न्यू रिजीम की सीधी तुलना।',
      },
      {
        title: 'सीनियर पैकेज + प्लानिंग',
        tag: '₹30L CTC',
        ctc: 30_00_000,
        regimeMode: 'compare',
        desc: '30% स्लैब प्रभाव, PF/ग्रेच्युटी संरचना और NPS बचत का मूल्यांकन करें।',
      },
    ];
  }

  return [
    {
      title: 'Early-Career Salaried',
      tag: '₹10L CTC',
      ctc: 10_00_000,
      regimeMode: is2024 ? 'compare' : 'new',
      desc: is2024
        ? 'Check FY 2024-25 New Regime slab tax with ₹75,000 Standard Deduction and PF.'
        : `Zero tax under ${FY_CONFIGS[fy].shortLabel} New Regime with full Section 87A rebate.`,
    },
    {
      title: 'Zero-Tax Sweet Spot',
      tag: `${formatINRCompact(zeroTaxGross)} CTC`,
      ctc: zeroTaxGross,
      regimeMode: 'new',
      desc: `Maximum salary with ₹0 tax after ₹75,000 Standard Deduction (${FY_CONFIGS[fy].shortLabel}).`,
    },
    {
      title: 'Mid-Career Comparison',
      tag: '₹20L CTC',
      ctc: 20_00_000,
      regimeMode: 'compare',
      desc: 'Side-by-side Old vs New Regime check before claiming 80C/HRA.',
    },
    {
      title: 'Senior Package + Planning',
      tag: '₹30L CTC',
      ctc: 30_00_000,
      regimeMode: 'compare',
      desc: 'Evaluate 30% slab impact, PF/gratuity structure & NPS savings.',
    },
  ];
}

export function HomePage({ lang, selectedFy, onSelectFy, onOpenCalculator }: HomePageProps) {
  const copy = HOME_COPY[lang];
  const [previewCtc, setPreviewCtc] = useState<number>(12_75_000);

  const previewComparison = useMemo(() => {
    return compareTaxRegimes({
      fy: selectedFy,
      ctc: previewCtc,
      monthlyEmployerNps: 0,
      employeePf: 0,
      employerPf: 0,
      gratuity: 0,
      professionalTax: 0,
      taxpayerType: 'resident',
      ageGroup: 'below60',
      employmentType: 'salaried',
    });
  }, [previewCtc, selectedFy]);

  const scenarioCards = useMemo(
    () =>
      buildScenarioPresets(selectedFy, lang).map((preset) => {
        const cmp = compareTaxRegimes({
          fy: selectedFy,
          ctc: preset.ctc,
          monthlyEmployerNps: 0,
          employeePf: 0,
          employerPf: 0,
          gratuity: 0,
          professionalTax: 0,
          taxpayerType: 'resident',
          ageGroup: 'below60',
          employmentType: 'salaried',
        });
        return {
          ...preset,
          newTax: cmp.newRegime.totalTax,
          monthlyInHand: cmp.newRegime.inHandMonthly,
        };
      }),
    [selectedFy, lang],
  );

  const fyConfig = FY_CONFIGS[selectedFy];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '36px', position: 'relative' }}>
      {/* Hero Section */}
      <section className="home-hero-grid" style={{ paddingTop: '12px', position: 'relative' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '18px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              alignSelf: 'flex-start',
              background: 'var(--brand-soft)',
              border: '1px solid var(--brand-border)',
              color: 'var(--brand-text)',
              padding: '6px 14px',
              borderRadius: '999px',
              fontSize: '12.5px',
              fontWeight: 700,
            }}
          >
            <Sparkles size={14} />
            <span>{copy.badge}</span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(28px, 4vw, 44px)',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.03em',
              color: 'var(--text-primary)',
            }}
          >
            {copy.heroTitlePrefix} <span className="text-gradient">{copy.heroTitleHighlight}</span>
          </h1>

          <p style={{ margin: 0, fontSize: '16px', lineHeight: 1.65, color: 'var(--text-secondary)', maxWidth: '600px' }}>
            {copy.heroSubtitle}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
            <button
              type="button"
              onClick={() => onOpenCalculator({ fy: selectedFy })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'linear-gradient(135deg, var(--xv-brand) 0%, var(--xv-brand-hover) 100%)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '999px',
                padding: '12px 22px',
                fontSize: '14.5px',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: 'var(--shadow-brand)',
              }}
            >
              <Calculator size={17} />
              <span>{copy.ctaPrimary}</span>
              <ArrowRight size={16} />
            </button>

            <button
              type="button"
              onClick={() => onOpenCalculator({ fy: selectedFy, regimeMode: 'compare' })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-strong)',
                borderRadius: '999px',
                padding: '12px 20px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Scale size={16} color="var(--xv-brand)" />
              <span>{copy.ctaCompare}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenCalculator({ fy: selectedFy, sectionId: 'slab-table' })}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--bg-subtle)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border)',
                borderRadius: '999px',
                padding: '12px 18px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <FileSpreadsheet size={16} color="var(--emerald-text)" />
              <span>{copy.ctaSlabs}</span>
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '16px',
              paddingTop: '4px',
              fontSize: '13px',
              color: 'var(--text-secondary)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="var(--emerald-text)" /> ₹75,000 Standard Deduction
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="var(--emerald-text)" /> Sec 87A Rebate &amp; Marginal Relief
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <CheckCircle2 size={15} color="var(--emerald-text)" /> Employer NPS (80CCD-2)
            </span>
          </div>
        </div>

        {/* Interactive Live Preview Card */}
        <div
          className="glass-card"
          style={{
            padding: '22px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>{copy.previewTitle}</div>
              <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{copy.previewSubtitle}</div>
            </div>
            <span
              style={{
                fontSize: '11.5px',
                fontWeight: 700,
                padding: '4px 10px',
                borderRadius: '999px',
                background: 'var(--emerald-soft)',
                color: 'var(--emerald-text)',
                border: '1px solid var(--emerald-border)',
                whiteSpace: 'nowrap',
              }}
            >
              {fyConfig.shortLabel}
            </span>
          </div>

          {/* Mini FY selector */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            {(['2026-27', '2025-26', '2024-25'] as FinancialYear[]).map((fyKey) => {
              const active = selectedFy === fyKey;
              return (
                <button
                  key={fyKey}
                  type="button"
                  onClick={() => onSelectFy(fyKey)}
                  style={{
                    padding: '7px 10px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: active ? '1px solid var(--xv-brand)' : '1px solid var(--border)',
                    background: active ? 'var(--brand-soft)' : 'var(--bg-card)',
                    color: active ? 'var(--brand-text)' : 'var(--text-secondary)',
                  }}
                >
                  {FY_CONFIGS[fyKey].shortLabel}
                </button>
              );
            })}
          </div>

          {/* Quick CTC Pills */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {PREVIEW_CTCS.map((amount) => {
              const active = previewCtc === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => setPreviewCtc(amount)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    border: active ? '1px solid var(--xv-brand)' : '1px solid var(--border)',
                    background: active ? 'var(--xv-brand)' : 'var(--bg-card)',
                    color: active ? '#ffffff' : 'var(--text-secondary)',
                  }}
                >
                  {formatINRCompact(amount)}
                </button>
              );
            })}
          </div>

          {/* Live Output Highlight: Tax First (Red) + Monthly In-Hand (Green) */}
          <div
            style={{
              background: 'var(--hero-dark-bg)',
              color: 'var(--hero-dark-text)',
              border: '1px solid var(--hero-dark-border)',
              borderRadius: '14px',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '11.5px', color: 'var(--hero-dark-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {copy.newRegimeTaxLabel}
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: '26px',
                    fontWeight: 800,
                    letterSpacing: '-0.02em',
                    color: previewComparison.newRegime.totalTax === 0 ? '#34d399' : '#f87171',
                  }}
                >
                  {formatINR(previewComparison.newRegime.totalTax)}
                  {previewComparison.newRegime.totalTax > 0 && (
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#fca5a5', marginLeft: '6px' }}>
                      ({formatINR(previewComparison.newRegime.monthlyTds)}/mo TDS)
                    </span>
                  )}
                </div>
              </div>
              <span
                className="tabular-nums"
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  padding: '5px 10px',
                  borderRadius: '999px',
                  background:
                    previewComparison.newRegime.totalTax === 0 ? 'rgb(16 185 129 / 0.18)' : 'rgb(239 68 68 / 0.2)',
                  border: `1px solid ${previewComparison.newRegime.totalTax === 0 ? 'rgb(52 211 153 / 0.35)' : 'rgb(248 113 113 / 0.38)'}`,
                  color: previewComparison.newRegime.totalTax === 0 ? '#34d399' : '#fca5a5',
                }}
              >
                {previewComparison.newRegime.totalTax === 0
                  ? 'Zero Tax (Sec 87A)'
                  : `Effective ${formatPercent(previewComparison.newRegime.effectiveTaxRate)}`}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '10px',
                paddingTop: '10px',
                borderTop: '1px solid rgb(148 163 184 / 0.2)',
              }}
            >
              <div>
                <div style={{ fontSize: '11px', color: 'var(--hero-dark-muted)', fontWeight: 600 }}>
                  {copy.monthlyInHandLabel}
                </div>
                <div className="tabular-nums" style={{ fontSize: '17px', fontWeight: 800, color: '#34d399', marginTop: '2px' }}>
                  {formatINR(previewComparison.newRegime.inHandMonthly)}
                  <span style={{ fontSize: '12px', fontWeight: 600, color: '#6ee7b7' }}> / mo</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '11px', color: 'var(--hero-dark-muted)', fontWeight: 600 }}>
                  {copy.oldRegimeTaxLabel}
                </div>
                <div
                  className="tabular-nums"
                  style={{
                    fontSize: '16px',
                    fontWeight: 700,
                    color: previewComparison.oldRegime.totalTax === 0 ? '#34d399' : '#fca5a5',
                    marginTop: '2px',
                  }}
                >
                  {formatINR(previewComparison.oldRegime.totalTax)}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenCalculator({
                ctc: previewCtc,
                fy: selectedFy,
                regimeMode: 'compare',
              })
            }
            style={{
              width: '100%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              background: 'var(--brand-soft)',
              color: 'var(--brand-text)',
              border: '1px solid var(--brand-border)',
              borderRadius: '999px',
              padding: '10px 16px',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <span>
              {copy.previewCustomize} ({formatINRCompact(previewCtc)})
            </span>
            <ArrowRight size={15} />
          </button>
        </div>
      </section>

      {/* Portal Key Metrics */}
      <section className="home-stats-grid">
        {[
          {
            value: formatINRCompact(fyConfig.zeroTaxGrossSalary),
            label: copy.statZeroTaxLabel,
            sub: copy.statZeroTaxSub,
            color: 'var(--emerald-text)',
            bg: 'var(--emerald-soft)',
          },
          {
            value: '3 FYs',
            label: copy.statFyLabel,
            sub: copy.statFySub,
            color: 'var(--brand-text)',
            bg: 'var(--brand-soft)',
          },
          {
            value: '4 Profiles',
            label: copy.statCoverageLabel,
            sub: copy.statCoverageSub,
            color: 'var(--violet-text)',
            bg: 'var(--violet-soft)',
          },
          {
            value: '100%',
            label: copy.statPrivacyLabel,
            sub: copy.statPrivacySub,
            color: 'var(--text-primary)',
            bg: 'var(--bg-subtle)',
          },
        ].map((item) => (
          <div
            key={item.label}
            className="card"
            style={{
              padding: '18px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignSelf: 'flex-start',
                fontSize: '22px',
                fontWeight: 800,
                color: item.color,
                background: item.bg,
                padding: '4px 10px',
                borderRadius: '10px',
                marginBottom: '6px',
              }}
            >
              {item.value}
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>{item.label}</div>
            <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>{item.sub}</div>
          </div>
        ))}
      </section>

      {/* Core Portal Modules */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--brand-text)', letterSpacing: '0.06em' }}>
            {copy.modulesEyebrow}
          </div>
          <h2 style={{ margin: '4px 0 6px', fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {copy.modulesTitle}
          </h2>
          <p style={{ margin: 0, fontSize: '14.5px', color: 'var(--text-secondary)' }}>{copy.modulesSubtitle}</p>
        </div>

        <div className="examples-grid">
          {[
            {
              icon: <Briefcase size={20} color="var(--brand-text)" />,
              iconBg: 'var(--brand-soft)',
              title: copy.modSalaryTitle,
              desc: copy.modSalaryDesc,
              cta: copy.modSalaryCta,
              action: () => onOpenCalculator({ fy: selectedFy, tab: 'salary' }),
            },
            {
              icon: <Globe2 size={20} color="var(--violet-text)" />,
              iconBg: 'var(--violet-soft)',
              title: copy.modProfileTitle,
              desc: copy.modProfileDesc,
              cta: copy.modProfileCta,
              action: () => onOpenCalculator({ fy: selectedFy, tab: 'income' }),
            },
            {
              icon: <Coins size={20} color="var(--amber-text)" />,
              iconBg: 'var(--amber-soft)',
              title: copy.modIncomeTitle,
              desc: copy.modIncomeDesc,
              cta: copy.modIncomeCta,
              action: () => onOpenCalculator({ fy: selectedFy, tab: 'income' }),
            },
            {
              icon: <PiggyBank size={20} color="var(--emerald-text)" />,
              iconBg: 'var(--emerald-soft)',
              title: copy.modDeductionsTitle,
              desc: copy.modDeductionsDesc,
              cta: copy.modDeductionsCta,
              action: () => onOpenCalculator({ fy: selectedFy, regimeMode: 'compare', tab: 'deductions' }),
            },
          ].map((mod) => (
            <div
              key={mod.title}
              className="card"
              style={{
                padding: '20px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: mod.iconBg,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {mod.icon}
                </div>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{mod.title}</h3>
                <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{mod.desc}</p>
              </div>
              <button
                type="button"
                onClick={mod.action}
                style={{
                  alignSelf: 'flex-start',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--brand-text)',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                <span>{mod.cta}</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Quick-Start Salary Scenarios */}
      <section style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--emerald-text)', letterSpacing: '0.06em' }}>
            {copy.scenariosEyebrow}
          </div>
          <h2 style={{ margin: '4px 0 6px', fontSize: '24px', fontWeight: 800, color: 'var(--text-primary)' }}>
            {copy.scenariosTitle}
          </h2>
          <p style={{ margin: 0, fontSize: '14.5px', color: 'var(--text-secondary)' }}>{copy.scenariosSubtitle}</p>
        </div>

        <div className="examples-grid">
          {scenarioCards.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() =>
                onOpenCalculator({
                  ctc: item.ctc,
                  fy: selectedFy,
                  regimeMode: item.regimeMode,
                })
              }
              className="card card-interactive"
              style={{
                padding: '18px',
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '14px',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      fontSize: '11.5px',
                      fontWeight: 700,
                      padding: '3px 9px',
                      borderRadius: '999px',
                      background: 'var(--brand-soft)',
                      color: 'var(--brand-text)',
                    }}
                  >
                    {item.tag}
                  </span>
                  <TrendingUp size={15} color="var(--text-muted)" />
                </div>
                <div style={{ fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)' }}>{item.title}</div>
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.desc}</div>
              </div>

              <div
                style={{
                  borderTop: '1px solid var(--border-subtle)',
                  paddingTop: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '12.5px',
                  width: '100%',
                }}
              >
                <div>
                  <div style={{ color: 'var(--text-muted)' }}>{copy.newRegimeTaxLabel}</div>
                  <div style={{ fontWeight: 700, color: item.newTax === 0 ? 'var(--emerald-text)' : 'var(--text-primary)' }}>
                    {formatINR(item.newTax)}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: 'var(--text-muted)' }}>{copy.inHandPerMoLabel}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{formatINR(item.monthlyInHand)}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FY Slab Snapshot */}
      <section className="card" style={{ padding: '24px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <div>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--brand-text)', letterSpacing: '0.06em' }}>
              {copy.slabsEyebrow}
            </div>
            <h2 style={{ margin: '4px 0 6px', fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
              {copy.slabsTitle} — {fyConfig.label}
            </h2>
            <p style={{ margin: 0, fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '720px' }}>{copy.slabsSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenCalculator({ fy: selectedFy, sectionId: 'slab-table' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-strong)',
              borderRadius: '999px',
              padding: '9px 16px',
              fontSize: '13px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              cursor: 'pointer',
            }}
          >
            <Layers size={15} color="var(--xv-brand)" />
            <span>{copy.compareAllSlabsBtn}</span>
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '10px',
          }}
        >
          {fyConfig.slabs.map((slab) => (
            <div
              key={slab.label}
              style={{
                background: slab.rate === 0 ? 'var(--emerald-soft)' : 'var(--bg-subtle)',
                border: `1px solid ${slab.rate === 0 ? 'var(--emerald-border)' : 'var(--border)'}`,
                borderRadius: '12px',
                padding: '12px 14px',
              }}
            >
              <div
                style={{
                  fontSize: '18px',
                  fontWeight: 800,
                  color: slab.rate === 0 ? 'var(--emerald-text)' : 'var(--brand-text)',
                  marginBottom: '4px',
                }}
              >
                {Math.round(slab.rate * 100)}%
              </div>
              <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{slab.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section
        className="card"
        style={{
          padding: '28px 24px',
          background: 'linear-gradient(135deg, var(--hero-dark-bg) 0%, #1b2747 100%)',
          borderColor: 'var(--hero-dark-border)',
          color: 'var(--hero-dark-text)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
        }}
      >
        <div style={{ maxWidth: '640px' }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 700,
              color: '#34d399',
              marginBottom: '8px',
            }}
          >
            <ShieldCheck size={15} />
            <span>Section 288A/288B Rounding • Surcharge &amp; 4% Cess Included</span>
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '24px', fontWeight: 800, color: '#ffffff' }}>
            {copy.bottomTitle}
          </h2>
          <p style={{ margin: 0, fontSize: '14.5px', color: '#cbd5e1', lineHeight: 1.6 }}>{copy.bottomSubtitle}</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            onClick={() => onOpenCalculator({ fy: selectedFy })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: '#4059e8',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '12px 22px',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 8px 20px -6px rgb(64 89 232 / 0.55)',
            }}
          >
            <BadgeCheck size={17} />
            <span>{copy.ctaPrimary}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenCalculator({ fy: selectedFy, sectionId: 'faqs' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgb(255 255 255 / 0.1)',
              color: '#ffffff',
              border: '1px solid rgb(255 255 255 / 0.2)',
              borderRadius: '999px',
              padding: '12px 20px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <span>{copy.readFaqsBtn}</span>
          </button>
        </div>
      </section>
    </div>
  );
}
