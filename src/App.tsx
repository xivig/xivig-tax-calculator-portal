import {
  Award,
  Calculator,
  CheckCircle2,
  Globe,
  Info,
  Menu,
  RotateCcw,
  Scale,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DonutChart } from './components/DonutChart';
import { InfoSections, type WorkedExamplePayload } from './components/InfoSections';
import { SearchModal } from './components/SearchModal';
import { ShareModal } from './components/ShareModal';
import { SliderField } from './components/SliderField';
import { formatINR, formatINRCompact, formatPercent } from './lib/formatters';
import {
  compareTaxRegimes,
  FY_CONFIGS,
  getDefaultSalaryComponents,
  type AgeGroup,
  type EmploymentType,
  type FinancialYear,
  type RegimeMode,
  type TaxpayerType,
} from './lib/taxEngine';
import { UI_COPY, type Language } from './lib/translations';

type InputTab = 'salary' | 'income' | 'deductions';

const QUICK_PRESETS = [
  { label: '₹7.75L (Zero Tax)', ctc: 7_75_000 },
  { label: '₹10L', ctc: 10_00_000 },
  { label: '₹12.75L (Zero Tax)', ctc: 12_75_000 },
  { label: '₹15L', ctc: 15_00_000 },
  { label: '₹20L', ctc: 20_00_000 },
  { label: '₹30L', ctc: 30_00_000 },
  { label: '₹50L', ctc: 50_00_000 },
];

function parseInitialState() {
  const params = new URLSearchParams(window.location.search);
  const fyParam = params.get('fy');
  const fy: FinancialYear =
    fyParam === '2024-25' || fyParam === '2025-26' || fyParam === '2026-27' ? fyParam : '2026-27';

  const regimeParam = params.get('regime');
  const regimeMode: RegimeMode =
    regimeParam === 'compare' || regimeParam === 'old' || regimeParam === 'new' ? regimeParam : 'new';

  const rawSalary = Number(params.get('salary'));
  const ctc = Number.isFinite(rawSalary) && rawSalary >= 0 && params.has('salary') ? Math.round(rawSalary) : 10_00_000;
  const defaults = getDefaultSalaryComponents(ctc);

  const readOptInt = (key: string, fallback: number) => {
    if (!params.has(key)) return fallback;
    const val = Number(params.get(key));
    return Number.isFinite(val) && val >= 0 ? Math.round(val) : fallback;
  };

  return {
    fy,
    regimeMode,
    ctc,
    monthlyEmployerNps: readOptInt('empNps', 0),
    employeePf: readOptInt('empPf', defaults.employeePf),
    employerPf: readOptInt('erPf', defaults.employerPf),
    gratuity: readOptInt('gratuity', defaults.gratuity),
    professionalTax: readOptInt('profTax', defaults.professionalTax),
  };
}

function NumericRow({
  id,
  label,
  value,
  onChange,
  hint,
  max,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (val: number) => void;
  hint?: string;
  max?: number;
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
        <label htmlFor={id} style={{ fontSize: '13px', fontWeight: 600, color: '#1e293b' }}>
          {label}
        </label>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            padding: '5px 10px',
            width: '150px',
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 600, color: '#64748b', marginRight: '6px' }}>₹</span>
          <input
            id={id}
            type="number"
            min={0}
            max={max}
            className="no-spinners"
            value={value}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                onChange(0);
                return;
              }
              const parsed = Number(raw);
              if (!Number.isNaN(parsed)) {
                const clamped = max !== undefined ? Math.min(max, parsed) : parsed;
                onChange(Math.max(0, Math.round(clamped)));
              }
            }}
            style={{
              width: '100%',
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '14px',
              fontWeight: 700,
              textAlign: 'right',
              color: '#0f172a',
            }}
          />
        </div>
      </div>
      {hint && <div style={{ fontSize: '11.5px', color: '#64748b' }}>{hint}</div>}
    </div>
  );
}

export function App() {
  const initial = useMemo(parseInitialState, []);

  const [fy, setFy] = useState<FinancialYear>(initial.fy);
  const [regimeMode, setRegimeMode] = useState<RegimeMode>(initial.regimeMode);
  const [inspectedRegime, setInspectedRegime] = useState<'new' | 'old'>('new');
  const [activeTab, setActiveTab] = useState<InputTab>('salary');

  // Basic Profile
  const [taxpayerType, setTaxpayerType] = useState<TaxpayerType>('resident');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('below60');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('salaried');

  // Salary & CTC
  const [ctc, setCtc] = useState<number>(initial.ctc);
  const [monthlyEmployerNps, setMonthlyEmployerNps] = useState<number>(initial.monthlyEmployerNps);
  const [employeePf, setEmployeePf] = useState<number>(initial.employeePf);
  const [employerPf, setEmployerPf] = useState<number>(initial.employerPf);
  const [gratuity, setGratuity] = useState<number>(initial.gratuity);
  const [professionalTax, setProfessionalTax] = useState<number>(initial.professionalTax);

  // Additional Income Sources
  const [rentalIncome, setRentalIncome] = useState<number>(0);
  const [letOutLoanInterest, setLetOutLoanInterest] = useState<number>(0);
  const [interestIncome, setInterestIncome] = useState<number>(0);
  const [businessIncome, setBusinessIncome] = useState<number>(0);
  const [cryptoIncome, setCryptoIncome] = useState<number>(0);

  // Old Regime Deductions
  const [sec80C, setSec80C] = useState<number>(0);
  const [sec80D, setSec80D] = useState<number>(0);
  const [sec80CCD1B, setSec80CCD1B] = useState<number>(0);
  const [homeLoanInterestSelf, setHomeLoanInterestSelf] = useState<number>(0);
  const [hraExemption, setHraExemption] = useState<number>(0);
  const [ltaExemption, setLtaExemption] = useState<number>(0);
  const [sec80E, setSec80E] = useState<number>(0);
  const [sec80G, setSec80G] = useState<number>(0);
  const [sec80TTA, setSec80TTA] = useState<number>(0);

  const [lang, setLang] = useState<Language>('en');
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const t = UI_COPY[lang];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function handleCtcChange(nextCtc: number) {
    const safeCtc = Math.max(0, Math.round(nextCtc));
    const nextDefaults = getDefaultSalaryComponents(safeCtc);
    setCtc(safeCtc);
    setEmployeePf(nextDefaults.employeePf);
    setEmployerPf(nextDefaults.employerPf);
    setGratuity(nextDefaults.gratuity);
    if (safeCtc === 0) {
      setProfessionalTax(0);
    } else if (ctc === 0 && professionalTax === 0) {
      setProfessionalTax(2400);
    }
  }

  function handleResetComponents() {
    const defaults = getDefaultSalaryComponents(ctc);
    setEmployeePf(defaults.employeePf);
    setEmployerPf(defaults.employerPf);
    setGratuity(defaults.gratuity);
    setProfessionalTax(defaults.professionalTax);
    setMonthlyEmployerNps(0);
  }

  function handleLoadExample(payload: WorkedExamplePayload) {
    setCtc(payload.ctc);
    setMonthlyEmployerNps(0);
    if (payload.regimeMode) {
      setRegimeMode(payload.regimeMode);
      if (payload.regimeMode === 'old') setInspectedRegime('old');
      if (payload.regimeMode === 'new') setInspectedRegime('new');
    }
    if (payload.zeroDeductions) {
      setEmployeePf(0);
      setEmployerPf(0);
      setGratuity(0);
      setProfessionalTax(0);
    } else {
      const defaults = getDefaultSalaryComponents(payload.ctc);
      setEmployeePf(defaults.employeePf);
      setEmployerPf(defaults.employerPf);
      setGratuity(defaults.gratuity);
      setProfessionalTax(defaults.professionalTax);
    }
    setRentalIncome(payload.additionalIncome?.rentalIncome ?? 0);
    setLetOutLoanInterest(payload.additionalIncome?.letOutLoanInterest ?? 0);
    setInterestIncome(payload.additionalIncome?.interestIncome ?? 0);
    setBusinessIncome(payload.additionalIncome?.businessIncome ?? 0);
    setCryptoIncome(payload.additionalIncome?.cryptoIncome ?? 0);

    setSec80C(payload.oldDeductions?.sec80C ?? 0);
    setSec80D(payload.oldDeductions?.sec80D ?? 0);
    setSec80CCD1B(payload.oldDeductions?.sec80CCD1B ?? 0);
    setHomeLoanInterestSelf(payload.oldDeductions?.homeLoanInterestSelf ?? 0);
    setHraExemption(payload.oldDeductions?.hraExemption ?? 0);
    setLtaExemption(payload.oldDeductions?.ltaExemption ?? 0);
    setSec80E(payload.oldDeductions?.sec80E ?? 0);
    setSec80G(payload.oldDeductions?.sec80G ?? 0);
    setSec80TTA(payload.oldDeductions?.sec80TTA ?? 0);

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const comparison = useMemo(
    () =>
      compareTaxRegimes({
        fy,
        ctc,
        monthlyEmployerNps,
        employeePf,
        employerPf,
        gratuity,
        professionalTax,
        taxpayerType,
        ageGroup,
        employmentType,
        additionalIncome: {
          rentalIncome,
          letOutLoanInterest,
          interestIncome,
          businessIncome,
          cryptoIncome,
        },
        oldDeductions: {
          sec80C,
          sec80D,
          sec80CCD1B,
          homeLoanInterestSelf,
          hraExemption,
          ltaExemption,
          sec80E,
          sec80G,
          sec80TTA,
        },
      }),
    [
      fy,
      ctc,
      monthlyEmployerNps,
      employeePf,
      employerPf,
      gratuity,
      professionalTax,
      taxpayerType,
      ageGroup,
      employmentType,
      rentalIncome,
      letOutLoanInterest,
      interestIncome,
      businessIncome,
      cryptoIncome,
      sec80C,
      sec80D,
      sec80CCD1B,
      homeLoanInterestSelf,
      hraExemption,
      ltaExemption,
      sec80E,
      sec80G,
      sec80TTA,
    ],
  );

  const activeRegimeKey: 'new' | 'old' =
    regimeMode === 'new' ? 'new' : regimeMode === 'old' ? 'old' : inspectedRegime;
  const result = activeRegimeKey === 'new' ? comparison.newRegime : comparison.oldRegime;

  const shareUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('fy', fy);
    url.searchParams.set('regime', regimeMode);
    url.searchParams.set('salary', String(ctc));
    url.searchParams.set('empNps', String(monthlyEmployerNps));
    url.searchParams.set('empPf', String(employeePf));
    url.searchParams.set('erPf', String(employerPf));
    url.searchParams.set('gratuity', String(gratuity));
    url.searchParams.set('profTax', String(professionalTax));
    return url.toString();
  }, [fy, regimeMode, ctc, monthlyEmployerNps, employeePf, employerPf, gratuity, professionalTax]);

  const maxMonthlyNps = Math.round((result.basicSalary * 0.14) / 12);
  const maxPf24 = Math.round(result.basicSalary * 0.24);
  const maxGratuity = Math.round(result.basicSalary * 0.0962);

  function scrollToSection(id: string) {
    setIsMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Top Navbar */}
      <header
        className="no-print"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgb(255 255 255 / 0.94)',
          backdropFilter: 'blur(8px)',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <div
          className="container"
          style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '28px' }}>
            <a
              href="#top"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                color: '#0f172a',
                fontWeight: 800,
                fontSize: '18px',
                letterSpacing: '-0.02em',
                whiteSpace: 'nowrap',
              }}
            >
              <span
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #2563eb 0%, #10b981 100%)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ffffff',
                }}
              >
                <Calculator size={18} />
              </span>
              {t.brand}
            </a>

            <nav
              aria-label="Primary sections"
              style={{ display: 'none', gap: '20px', alignItems: 'center' }}
              className="desktop-nav"
            >
              {[
                { label: 'Calculator', id: 'calculator' },
                { label: 'Tax Slabs', id: 'slab-table' },
                { label: 'Old vs New', id: 'regime-comparison-guide' },
                { label: 'Examples', id: 'worked-examples' },
                { label: 'FAQs', id: 'faqs' },
              ].map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => scrollToSection(nav.id)}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#475569',
                    fontSize: '14px',
                    fontWeight: 500,
                    cursor: 'pointer',
                    padding: '6px 4px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {nav.label}
                </button>
              ))}
            </nav>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                border: '1px solid #e2e8f0',
                background: '#f8fafc',
                color: '#64748b',
                borderRadius: '10px',
                padding: '7px 12px',
                fontSize: '13px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Search size={15} />
              <span>Search</span>
              <kbd
                style={{
                  fontSize: '11px',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  border: '1px solid #cbd5e1',
                  background: '#ffffff',
                  whiteSpace: 'nowrap',
                }}
              >
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                color: '#334155',
                borderRadius: '10px',
                padding: '7px 12px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Globe size={15} />
              {lang === 'en' ? 'English' : 'हिन्दी'}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="mobile-menu-btn"
              style={{
                border: '1px solid #e2e8f0',
                background: '#ffffff',
                borderRadius: '10px',
                padding: '7px',
                cursor: 'pointer',
                color: '#334155',
              }}
            >
              {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div
            style={{
              borderTop: '1px solid #e2e8f0',
              background: '#ffffff',
              padding: '12px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            {[
              { label: 'Calculator', id: 'calculator' },
              { label: 'Tax Slabs', id: 'slab-table' },
              { label: 'Old vs New Guide', id: 'regime-comparison-guide' },
              { label: 'Worked Examples', id: 'worked-examples' },
              { label: 'FAQs', id: 'faqs' },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => scrollToSection(nav.id)}
                style={{
                  border: 'none',
                  background: '#f8fafc',
                  textAlign: 'left',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: 600,
                  color: '#0f172a',
                  cursor: 'pointer',
                }}
              >
                {nav.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <style>{`
        @media (min-width: 960px) {
          .desktop-nav { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>

      {/* Main Content */}
      <main id="top" className="container" style={{ paddingTop: '20px', paddingBottom: '48px', flex: 1 }}>
        {/* FY Switcher Tabs + Trust Chips */}
        <div
          className="no-print"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            marginBottom: '20px',
          }}
        >
          <div role="tablist" aria-label="Financial Year Selection" style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {(['2024-25', '2025-26', '2026-27'] as FinancialYear[]).map((fyKey) => {
              const active = fy === fyKey;
              return (
                <button
                  key={fyKey}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setFy(fyKey)}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '10px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: active ? '1px solid #2563eb' : '1px solid #e2e8f0',
                    background: active ? '#eff6ff' : '#ffffff',
                    color: active ? '#1d4ed8' : '#475569',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {FY_CONFIGS[fyKey].label}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', fontSize: '12px', fontWeight: 600 }}>
            <span style={{ background: '#ecfdf5', color: '#047857', padding: '5px 10px', borderRadius: '999px' }}>
              ✓ Finance Act 2026
            </span>
            <span style={{ background: '#f5f3ff', color: '#6d28d9', padding: '5px 10px', borderRadius: '999px' }}>
              ⚖ Compare Old vs New
            </span>
            <span style={{ background: '#f1f5f9', color: '#334155', padding: '5px 10px', borderRadius: '999px' }}>
              Resident &amp; NRI
            </span>
          </div>
        </div>

        {/* Hero Header */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
            {t.breadcrumbHome} / {t.breadcrumbCategory} /{' '}
            <span style={{ color: '#0f172a', fontWeight: 500 }}>Income Tax Calculator {fy}</span>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '16px',
            }}
          >
            <div>
              <h1
                style={{
                  margin: '0 0 8px',
                  fontSize: 'clamp(24px, 3vw, 32px)',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  color: '#0f172a',
                }}
              >
                New Tax Regime Calculator {FY_CONFIGS[fy].shortLabel} (Zero Tax up to{' '}
                {formatINRCompact(FY_CONFIGS[fy].zeroTaxGrossSalary)})
              </h1>
              <p style={{ margin: 0, fontSize: '15px', color: '#475569', maxWidth: '760px' }}>
                Estimate income tax and monthly take-home pay under the New &amp; Old Tax Regimes for Resident &amp; NRI
                taxpayers, including ₹75,000 standard deduction, Section 87A rebate, NPS (80CCD-2), and Chapter VI-A deductions.
              </p>
            </div>

            <button
              type="button"
              className="no-print"
              onClick={() => setIsShareOpen(true)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#ffffff',
                border: '1px solid #cbd5e1',
                borderRadius: '12px',
                padding: '10px 16px',
                fontSize: '14px',
                fontWeight: 600,
                color: '#0f172a',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <Share2 size={16} color="#2563eb" />
              {t.shareBtn}
            </button>
          </div>
        </div>

        {/* Main 2-Column Calculator */}
        <section id="calculator" className="grid-2">
          {/* Left Input Card */}
          <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Regime Selection Strip */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
                Regime Selection
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {(
                  [
                    { key: 'new', title: 'New Regime', sub: 'Zero tax ≤ ₹12.75L' },
                    { key: 'compare', title: 'Compare Both', sub: 'Recommended' },
                    { key: 'old', title: 'Old Regime', sub: '80C, 80D & HRA' },
                  ] as const
                ).map((opt) => {
                  const selected = regimeMode === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => {
                        setRegimeMode(opt.key);
                        if (opt.key === 'old') setInspectedRegime('old');
                        if (opt.key === 'new') setInspectedRegime('new');
                      }}
                      style={{
                        border: selected ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                        background: selected ? '#eff6ff' : '#ffffff',
                        borderRadius: '12px',
                        padding: '8px 10px',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: 700, color: selected ? '#1d4ed8' : '#0f172a' }}>
                        {opt.title}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748b' }}>{opt.sub}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3-Tab Input Switcher */}
            <div
              role="tablist"
              aria-label="Calculator input categories"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                background: '#f1f5f9',
                padding: '4px',
                borderRadius: '12px',
                gap: '4px',
              }}
            >
              {(
                [
                  { key: 'salary', label: '1. Salary & CTC' },
                  { key: 'income', label: '2. Profile & Other' },
                  { key: 'deductions', label: '3. Deductions' },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.key)}
                    style={{
                      border: 'none',
                      borderRadius: '9px',
                      padding: '8px 6px',
                      fontSize: '12.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: active ? '#ffffff' : 'transparent',
                      color: active ? '#0f172a' : '#64748b',
                      boxShadow: active ? '0 1px 2px rgb(15 23 42 / 0.08)' : 'none',
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Tab 1: Salary & CTC */}
            {activeTab === 'salary' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                <SliderField
                  id="annual-ctc"
                  label={employmentType === 'salaried' ? t.annualCtc : 'Gross Annual Salary (if any)'}
                  value={ctc}
                  min={0}
                  max={3_00_00_000}
                  step={10_000}
                  compactBounds
                  onChange={handleCtcChange}
                  helperRight={formatINRCompact(ctc)}
                />

                {/* Quick CTC Presets */}
                <div>
                  <div
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#64748b',
                      textTransform: 'uppercase',
                      marginBottom: '8px',
                    }}
                  >
                    {t.quickPresets}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {QUICK_PRESETS.map((preset) => {
                      const selected = ctc === preset.ctc;
                      return (
                        <button
                          key={preset.ctc}
                          type="button"
                          onClick={() => handleCtcChange(preset.ctc)}
                          style={{
                            border: selected ? '1px solid #2563eb' : '1px solid #e2e8f0',
                            background: selected ? '#2563eb' : '#f8fafc',
                            color: selected ? '#ffffff' : '#334155',
                            borderRadius: '999px',
                            padding: '6px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Auto-Applied Standard Deduction */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    background: '#ecfdf5',
                    border: '1px solid #a7f3d0',
                    borderRadius: '12px',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CheckCircle2 size={18} color="#059669" />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#065f46' }}>
                        {t.stdDeductionLabel}:{' '}
                        {employmentType === 'salaried' ? formatINR(result.standardDeduction) : '₹0 (Non-Salaried)'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#047857' }}>
                        {employmentType === 'salaried'
                          ? '₹75,000 in New Regime / ₹50,000 in Old Regime'
                          : 'Standard deduction applies to Salaried / Pensioners only'}
                      </div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 700,
                      color: '#065f46',
                      background: '#d1fae5',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.autoApplied}
                  </span>
                </div>

                {/* Monthly Employer NPS */}
                <SliderField
                  id="monthly-emp-nps"
                  label={t.monthlyEmpNps}
                  value={monthlyEmployerNps}
                  min={0}
                  max={Math.max(500, maxMonthlyNps)}
                  step={500}
                  onChange={setMonthlyEmployerNps}
                  infoText="Employer contribution to NPS under Section 80CCD(2) is tax-free up to 14% of Basic Salary under the New Tax Regime (10% under Old Regime)."
                  helperRight={`14% New cap: ${formatINR(Math.round(result.basicSalary * 0.14))}/yr`}
                  warningText={
                    result.excessEmployerNps > 0
                      ? `Yearly Employer NPS (${formatINR(result.yearlyEmployerNps)}) exceeds the ${result.regime === 'new' ? '14%' : '10%'} Basic cap (${formatINR(result.maxAllowableEmployerNps)}). Deduction is capped at ${formatINR(result.allowableEmployerNps)}.`
                      : undefined
                  }
                />

                {/* PF, Gratuity & Professional Tax Group */}
                <div
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '16px',
                    background: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>{t.pfGratuityGroup}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {t.basicSalaryLabel}: <strong style={{ color: '#0f172a' }}>{formatINR(result.basicSalary)}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleResetComponents}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#475569',
                        borderRadius: '8px',
                        padding: '5px 10px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      <RotateCcw size={12} />
                      Reset defaults
                    </button>
                  </div>

                  <SliderField
                    id="employee-pf"
                    label={t.employeePf}
                    value={employeePf}
                    min={0}
                    max={Math.max(100, maxPf24)}
                    step={100}
                    onChange={setEmployeePf}
                    helperRight={`Default 12%: ${formatINR(Math.round(result.basicSalary * 0.12))}`}
                  />

                  <SliderField
                    id="employer-pf"
                    label={t.employerPf}
                    value={employerPf}
                    min={0}
                    max={Math.max(100, maxPf24)}
                    step={100}
                    onChange={setEmployerPf}
                    infoText="Employer PF reduces taxable salary (excluded from Gross Salary) and is part of retirement corpus."
                    helperRight={`Default 12%: ${formatINR(Math.round(result.basicSalary * 0.12))}`}
                  />

                  <SliderField
                    id="gratuity"
                    label={t.gratuity}
                    value={gratuity}
                    min={0}
                    max={Math.max(100, maxGratuity)}
                    step={100}
                    onChange={setGratuity}
                    helperRight={`Default 4.81%: ${formatINR(Math.round(result.basicSalary * 0.0481))}`}
                  />

                  <SliderField
                    id="professional-tax"
                    label={t.professionalTax}
                    value={professionalTax}
                    min={0}
                    max={2500}
                    step={100}
                    onChange={setProfessionalTax}
                    helperRight="Deductible in Old Regime only"
                  />
                </div>
              </div>
            )}

            {/* Tab 2: Taxpayer Profile & Additional Income */}
            {activeTab === 'income' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
                  <div>
                    <label htmlFor="taxpayer-type" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                      Taxpayer Type
                    </label>
                    <select
                      id="taxpayer-type"
                      value={taxpayerType}
                      onChange={(e) => setTaxpayerType(e.target.value as TaxpayerType)}
                      style={{
                        width: '100%',
                        padding: '9px 10px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: '#ffffff',
                      }}
                    >
                      <option value="resident">Resident</option>
                      <option value="nri">NRI (Non-Resident)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="age-group" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                      Age Group
                    </label>
                    <select
                      id="age-group"
                      value={ageGroup}
                      onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
                      style={{
                        width: '100%',
                        padding: '9px 10px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: '#ffffff',
                      }}
                    >
                      <option value="below60">Below 60</option>
                      <option value="senior">Senior (60–80)</option>
                      <option value="superSenior">Super Senior (80+)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="employment-type" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                      Employment
                    </label>
                    <select
                      id="employment-type"
                      value={employmentType}
                      onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                      style={{
                        width: '100%',
                        padding: '9px 10px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: '#ffffff',
                      }}
                    >
                      <option value="salaried">Salaried</option>
                      <option value="selfEmployed">Self-employed</option>
                      <option value="business">Business Owner</option>
                      <option value="freelancer">Freelancer</option>
                    </select>
                  </div>
                </div>

                {taxpayerType === 'nri' && (
                  <div
                    style={{
                      background: '#fffbeb',
                      border: '1px solid #fde68a',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      fontSize: '12.5px',
                      color: '#92400e',
                    }}
                  >
                    <strong>NRI Rule Applied:</strong> NRIs do not qualify for Section 87A tax rebate or senior-citizen
                    Old Regime exemption slabs (₹2.5L basic exemption applies).
                  </div>
                )}

                <div
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '16px',
                    background: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                    Additional Income Sources (Yearly)
                  </div>
                  <NumericRow
                    id="business-income"
                    label="Freelancing / Business Net Income"
                    value={businessIncome}
                    onChange={setBusinessIncome}
                  />
                  <NumericRow
                    id="interest-income"
                    label="Savings Bank & FD Interest Income"
                    value={interestIncome}
                    onChange={setInterestIncome}
                  />
                  <NumericRow
                    id="rental-income"
                    label="Annual Rental Income (Gross)"
                    value={rentalIncome}
                    onChange={setRentalIncome}
                    hint="30% standard maintenance deduction u/s 24(a) is applied automatically."
                  />
                  <NumericRow
                    id="letout-interest"
                    label="Let-Out Property Home Loan Interest"
                    value={letOutLoanInterest}
                    onChange={setLetOutLoanInterest}
                    hint="New Regime does not allow setting off house property loss against salary."
                  />
                  <NumericRow
                    id="crypto-income"
                    label="Digital Asset / Crypto (VDA) Net Gain"
                    value={cryptoIncome}
                    onChange={setCryptoIncome}
                    hint="Taxed at flat 30% u/s 115BBH (+4% cess) with no Sec 87A rebate."
                  />
                </div>
              </div>
            )}

            {/* Tab 3: Old Regime Deductions */}
            {activeTab === 'deductions' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {regimeMode === 'new' && (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      background: '#eff6ff',
                      border: '1px solid #bfdbfe',
                      borderRadius: '12px',
                      padding: '10px 12px',
                      fontSize: '12.5px',
                      color: '#1e3a8a',
                    }}
                  >
                    <span>These deductions apply in Old Regime &amp; Comparison mode.</span>
                    <button
                      type="button"
                      onClick={() => setRegimeMode('compare')}
                      style={{
                        border: 'none',
                        background: '#2563eb',
                        color: '#ffffff',
                        borderRadius: '8px',
                        padding: '6px 10px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Compare Both
                    </button>
                  </div>
                )}

                <div
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '14px',
                    padding: '16px',
                    background: '#f8fafc',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <NumericRow
                    id="sec-80c"
                    label="Section 80C (PPF, ELSS, EPF, LIC)"
                    value={sec80C}
                    max={1_50_000}
                    onChange={setSec80C}
                    hint="Max ₹1,50,000"
                  />
                  <NumericRow
                    id="sec-80d"
                    label="Section 80D (Health Insurance)"
                    value={sec80D}
                    max={1_00_000}
                    onChange={setSec80D}
                    hint="Max ₹25k–₹1,00,000 (Self + Parents)"
                  />
                  <NumericRow
                    id="hra-exemption"
                    label="HRA Exemption (Sec 10-13A)"
                    value={hraExemption}
                    onChange={setHraExemption}
                  />
                  <NumericRow
                    id="lta-exemption"
                    label="LTA Exemption (Sec 10-5)"
                    value={ltaExemption}
                    onChange={setLtaExemption}
                  />
                  <NumericRow
                    id="home-loan-self"
                    label="Home Loan Interest (Self-Occupied, Sec 24b)"
                    value={homeLoanInterestSelf}
                    max={2_00_000}
                    onChange={setHomeLoanInterestSelf}
                    hint="Max ₹2,00,000"
                  />
                  <NumericRow
                    id="sec-80ccd1b"
                    label="Self NPS Contribution (Sec 80CCD-1B)"
                    value={sec80CCD1B}
                    max={50_000}
                    onChange={setSec80CCD1B}
                    hint="Max ₹50,000"
                  />
                  <NumericRow
                    id="sec-80e"
                    label="Education Loan Interest (Sec 80E)"
                    value={sec80E}
                    onChange={setSec80E}
                  />
                  <NumericRow
                    id="sec-80g"
                    label="Eligible Donations (Sec 80G)"
                    value={sec80G}
                    onChange={setSec80G}
                  />
                  <NumericRow
                    id="sec-80tta"
                    label="Savings Interest (Sec 80TTA / 80TTB)"
                    value={sec80TTA}
                    max={taxpayerType === 'resident' && ageGroup !== 'below60' ? 50_000 : 10_000}
                    onChange={setSec80TTA}
                    hint="Capped at your Interest Income (₹10k under 60 / ₹50k Senior Resident)"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Right Output Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Side-by-Side Comparison Card when Compare Both is active */}
            {regimeMode === 'compare' && (
              <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                    <Scale size={17} color="#2563eb" />
                    Old vs New Regime Comparison
                  </div>
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: '#ecfdf5',
                      color: '#059669',
                    }}
                  >
                    {comparison.recommended === 'equal'
                      ? 'Both Regimes Equal'
                      : `${comparison.recommended === 'new' ? 'New' : 'Old'} Regime saves ${formatINR(comparison.savings)}`}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  {(
                    [
                      { key: 'new', title: 'New Regime', data: comparison.newRegime },
                      { key: 'old', title: 'Old Regime', data: comparison.oldRegime },
                    ] as const
                  ).map((item) => {
                    const isWinner = comparison.recommended === item.key;
                    const isInspecting = activeRegimeKey === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setInspectedRegime(item.key)}
                        style={{
                          textAlign: 'left',
                          padding: '12px 14px',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          border: isInspecting ? '2px solid #2563eb' : '1px solid #e2e8f0',
                          background: isWinner ? '#ecfdf5' : '#f8fafc',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: '#475569' }}>{item.title}</span>
                          {isWinner && <Award size={15} color="#059669" />}
                        </div>
                        <div style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                          {formatINR(item.data.totalTax)}
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                          {isInspecting ? 'Showing breakdown below' : 'Click to inspect'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>
                  {result.fyConfig.shortLabel} {result.regime === 'new' ? 'NEW TAX REGIME' : 'OLD TAX REGIME'} •{' '}
                  {taxpayerType.toUpperCase()}
                </span>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '12px',
                    fontWeight: 700,
                    padding: '4px 12px',
                    borderRadius: '999px',
                    background: result.totalTax === 0 ? '#ecfdf5' : '#eff6ff',
                    color: result.totalTax === 0 ? '#059669' : '#1d4ed8',
                  }}
                >
                  {result.totalTax === 0 ? (
                    <>
                      <ShieldCheck size={14} /> {t.zeroTaxBadge}
                    </>
                  ) : (
                    `${formatPercent(result.effectiveTaxRate)} Tax Rate`
                  )}
                </span>
              </div>

              <div>
                <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>
                  {t.totalTaxPayable}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap', marginTop: '4px' }}>
                  <span
                    data-testid="total-tax-display"
                    style={{
                      fontSize: 'clamp(34px, 4vw, 44px)',
                      fontWeight: 800,
                      letterSpacing: '-0.03em',
                      color: result.totalTax === 0 ? '#059669' : '#0f172a',
                    }}
                  >
                    {result.totalTax >= 1_00_000 ? formatINRCompact(result.totalTax) : formatINR(result.totalTax)}
                  </span>
                  {result.totalTax >= 1_00_000 && (
                    <span style={{ fontSize: '15px', fontWeight: 600, color: '#64748b' }}>
                      ({formatINR(result.totalTax)})
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>
                  Effective Tax Rate: <strong>{formatPercent(result.effectiveTaxRate)}</strong> • Monthly TDS:{' '}
                  <strong>{formatINR(result.monthlyTds)}/mo</strong>
                </div>
              </div>

              {/* Zero-Tax Celebration Callout or Relief Note */}
              {result.totalTax === 0 && result.totalGrossIncomeAllSources > 0 ? (
                <div
                  style={{
                    background: 'linear-gradient(135deg, #ecfdf5 0%, #f0fdf4 100%)',
                    border: '1px solid #a7f3d0',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                  }}
                >
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '12px',
                      background: '#10b981',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Sparkles size={22} />
                  </div>
                  <div style={{ fontSize: '13px', color: '#065f46', lineHeight: 1.5 }}>
                    <strong>Zero Income Tax!</strong>{' '}
                    {result.isZeroTaxByRebate
                      ? `Your taxable income (${formatINR(result.taxableIncome)}) qualifies for full Section 87A rebate (${formatINR(result.rebate87A)} saved).`
                      : `Your taxable income (${formatINR(result.taxableIncome)}) falls completely within the 0% nil tax slab.`}
                  </div>
                </div>
              ) : result.marginalRelief87A > 0 ? (
                <div
                  style={{
                    background: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    borderRadius: '14px',
                    padding: '12px 14px',
                    fontSize: '13px',
                    color: '#1e40af',
                  }}
                >
                  <strong>Marginal Relief Applied:</strong> Saved{' '}
                  <strong>{formatINR(result.marginalRelief87A)}</strong> so base tax does not exceed your income
                  above {formatINR(result.fyConfig.rebateLimit)}.
                </div>
              ) : null}

              {/* Monthly In-Hand Banner */}
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}>{t.inHandMonthly}</div>
                  <div style={{ fontSize: '26px', fontWeight: 800, color: '#059669', marginTop: '2px' }}>
                    {formatINR(result.inHandMonthly)}
                    <span style={{ fontSize: '14px', fontWeight: 600 }}>/mo</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>Take-Home Share</div>
                  <div style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a' }}>
                    {formatPercent(result.inHandPercent, 1)} of Income
                  </div>
                </div>
              </div>

              {/* 4 Summary Tiles */}
              <div className="summary-tiles">
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{t.inHandYearly}</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                    {formatINR(result.inHandYearly)}
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{t.taxableIncome}</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>
                    {formatINR(result.taxableIncome)}
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{t.standardDeduction}</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#059669', marginTop: '4px' }}>
                    {formatINR(result.standardDeduction)}
                  </div>
                </div>
                <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    {result.regime === 'old' ? 'Old Regime Deductions' : t.empNpsDeduction}
                  </div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#2563eb', marginTop: '4px' }}>
                    {formatINR(
                      result.regime === 'old'
                        ? result.chapter6ADeductions + result.allowableEmployerNps
                        : result.allowableEmployerNps,
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Breakdown Row (2 Columns) */}
        <section className="grid-2 grid-2-equal" style={{ marginTop: '24px' }}>
          {/* Calculation Ledger */}
          <div className="card" style={{ padding: '24px' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
              {result.regime === 'new' ? t.calcSummaryTitle : 'Old Regime Tax Calculation Summary'}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
              {[
                { label: 'Annual Salary / CTC', value: formatINR(result.ctc), bold: true },
                ...(result.employerComponentsRemoved > 0
                  ? [
                      {
                        label: 'Less: Employer PF & Gratuity',
                        value: `−${formatINR(result.employerComponentsRemoved)}`,
                        color: '#475569',
                      },
                    ]
                  : []),
                { label: 'Gross Salary', value: formatINR(result.grossSalary), bold: true },
                ...(result.otherNormalIncome !== 0
                  ? [
                      {
                        label: 'Add: Rental, Interest & Business Income',
                        value:
                          result.otherNormalIncome >= 0
                            ? `+${formatINR(result.otherNormalIncome)}`
                            : `−${formatINR(Math.abs(result.otherNormalIncome))}`,
                        color: '#334155',
                      },
                    ]
                  : []),
                {
                  label: 'Less: Standard Deduction (Sec 16)',
                  value: `−${formatINR(result.standardDeduction)}`,
                  color: '#059669',
                },
                ...(result.allowableEmployerNps > 0
                  ? [
                      {
                        label: 'Less: Employer NPS (Sec 80CCD-2)',
                        value: `−${formatINR(result.allowableEmployerNps)}`,
                        color: '#059669',
                      },
                    ]
                  : []),
                ...(result.chapter6ADeductions > 0
                  ? [
                      {
                        label: 'Less: Chapter VI-A, HRA, LTA & Sec 24b',
                        value: `−${formatINR(result.chapter6ADeductions)}`,
                        color: '#059669',
                      },
                    ]
                  : []),
                ...(result.cryptoIncome > 0
                  ? [
                      {
                        label: 'Add: Crypto / VDA Income (30% u/s 115BBH)',
                        value: `+${formatINR(result.cryptoIncome)}`,
                        color: '#334155',
                      },
                    ]
                  : []),
                {
                  label: 'Net Taxable Income (rounded u/s 288A)',
                  value: formatINR(result.taxableIncome),
                  bold: true,
                  divider: true,
                },
                { label: 'Total Slab Tax', value: formatINR(result.slabTax) },
                ...(result.cryptoTax > 0
                  ? [{ label: 'Add: Crypto / VDA Tax (30%)', value: `+${formatINR(result.cryptoTax)}` }]
                  : []),
                ...(result.rebate87A > 0
                  ? [
                      {
                        label: 'Less: Section 87A Rebate',
                        value: `−${formatINR(result.rebate87A)}`,
                        color: '#059669',
                      },
                    ]
                  : []),
                ...(result.marginalRelief87A > 0
                  ? [
                      {
                        label: 'Less: Section 87A Marginal Relief',
                        value: `−${formatINR(result.marginalRelief87A)}`,
                        color: '#059669',
                      },
                    ]
                  : []),
                ...(result.surcharge > 0
                  ? [
                      {
                        label: `Add: Surcharge (${formatPercent(result.surchargeRate * 100, 0)})`,
                        value: `+${formatINR(result.surcharge)}`,
                      },
                    ]
                  : []),
                {
                  label: 'Add: Health & Education Cess (4%)',
                  value: `+${formatINR(result.cess)}`,
                },
                ...(result.roundingAdjustment !== 0
                  ? [
                      {
                        label: 'Rounding to nearest ₹10 (u/s 288B)',
                        value:
                          result.roundingAdjustment > 0
                            ? `+₹${result.roundingAdjustment}`
                            : `−₹${Math.abs(result.roundingAdjustment)}`,
                        color: '#64748b',
                      },
                    ]
                  : []),
                {
                  label: 'Total Income Tax Payable',
                  value: formatINR(result.totalTax),
                  bold: true,
                  divider: true,
                  color: result.totalTax === 0 ? '#059669' : '#0f172a',
                },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingTop: row.divider ? '10px' : '2px',
                    borderTop: row.divider ? '1px solid #e2e8f0' : 'none',
                    fontWeight: row.bold ? 700 : 500,
                    color: row.color ?? '#0f172a',
                  }}
                >
                  <span>{row.label}</span>
                  <span>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Slab Breakdown */}
          <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <h2 style={{ margin: '0 0 16px', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                {t.slabBreakdownTitle} ({result.regime === 'new' ? 'New' : 'Old'})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {result.slabBreakdown.map((row) => {
                  const active = row.taxableAmount > 0;
                  return (
                    <div
                      key={row.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: active ? '#f8fafc' : '#ffffff',
                        border: `1px solid ${active ? '#cbd5e1' : '#f1f5f9'}`,
                        opacity: active ? 1 : 0.6,
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{row.label}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {row.rate === 0 ? '0% Nil' : `${Math.round(row.rate * 100)}%`} on{' '}
                          {formatINR(row.taxableAmount)}
                        </div>
                      </div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: '#0f172a' }}>
                        {formatINR(row.taxAmount)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                background: '#eff6ff',
                border: '1px solid #bfdbfe',
                borderRadius: '12px',
                padding: '12px',
                fontSize: '13px',
                color: '#1e3a8a',
              }}
            >
              <Info size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                {taxpayerType === 'nri'
                  ? 'NRI taxpayer selected: Section 87A rebate is not applicable to Non-Resident Indians.'
                  : result.regime === 'new'
                    ? `Under Section 87A for ${result.fyConfig.shortLabel}, resident individuals with normal taxable income up to ${formatINR(result.fyConfig.rebateLimit)} receive a rebate up to ${formatINR(result.fyConfig.maxRebate)}.`
                    : 'Under the Old Regime, resident individuals with taxable income up to ₹5,00,000 receive a Section 87A rebate up to ₹12,500.'}
              </span>
            </div>
          </div>
        </section>

        {/* Distribution Chart Card */}
        <section className="card" style={{ padding: '24px', marginTop: '24px' }}>
          <h2 style={{ margin: '0 0 18px', fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
            {t.distributionTitle}
          </h2>
          <DonutChart
            ctc={result.totalGrossIncomeAllSources}
            inHandYearly={result.inHandYearly}
            retirementAndPt={result.totalRetirementAndPt}
            totalTax={result.totalTax}
            inHandPercent={result.inHandPercent}
            retirementPercent={result.retirementPercent}
            taxPercent={result.taxPercent}
          />
        </section>

        {/* Worked Examples, Live Formula, Slab Table, Old vs New Guides, FAQs */}
        <InfoSections
          result={result}
          onLoadExample={handleLoadExample}
          titleExamples={t.workedExamplesTitle}
          titleFormula={t.formulaTitle}
          titleSlabs={t.slabTableTitle}
          titleFaq={t.faqTitle}
        />
      </main>

      {/* Footer */}
      <footer
        className="no-print"
        style={{
          background: '#0f172a',
          color: '#cbd5e1',
          padding: '32px 16px',
          fontSize: '13px',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <div style={{ fontWeight: 700, color: '#ffffff', fontSize: '15px', marginBottom: '4px' }}>
              FinCalculator • Income Tax Calculator (Old &amp; New Regime)
            </div>
            <div>
              Updated for Finance Act 2026 — FY 2024-25, FY 2025-26, and FY 2026-27 (AY 2027-28).
            </div>
          </div>
          <div style={{ color: '#94a3b8' }}>
            Disclaimer: For informational &amp; tax-planning purposes. Consult a CA for complex filings or DTAA claims.
          </div>
        </div>
      </footer>

      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        result={result}
        shareUrl={shareUrl}
      />

      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectPreset={(presetCtc, nextFy) => {
          if (nextFy) setFy(nextFy);
          handleCtcChange(presetCtc);
        }}
        onJumpToSection={scrollToSection}
      />
    </div>
  );
}

export default App;
