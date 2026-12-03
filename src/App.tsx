import {
  Calculator,
  CheckCircle2,
  Globe,
  Info,
  Menu,
  RotateCcw,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DonutChart } from './components/DonutChart';
import { InfoSections } from './components/InfoSections';
import { SearchModal } from './components/SearchModal';
import { ShareModal } from './components/ShareModal';
import { SliderField } from './components/SliderField';
import { formatINR, formatINRCompact, formatPercent } from './lib/formatters';
import {
  calculateNewRegimeTax,
  FY_CONFIGS,
  getDefaultSalaryComponents,
  type FinancialYear,
} from './lib/taxEngine';
import { UI_COPY, type Language } from './lib/translations';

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
    ctc,
    monthlyEmployerNps: readOptInt('empNps', 0),
    employeePf: readOptInt('empPf', defaults.employeePf),
    employerPf: readOptInt('erPf', defaults.employerPf),
    gratuity: readOptInt('gratuity', defaults.gratuity),
    professionalTax: readOptInt('profTax', defaults.professionalTax),
  };
}

export function App() {
  const initial = useMemo(parseInitialState, []);

  const [fy, setFy] = useState<FinancialYear>(initial.fy);
  const [ctc, setCtc] = useState<number>(initial.ctc);
  const [monthlyEmployerNps, setMonthlyEmployerNps] = useState<number>(initial.monthlyEmployerNps);
  const [employeePf, setEmployeePf] = useState<number>(initial.employeePf);
  const [employerPf, setEmployerPf] = useState<number>(initial.employerPf);
  const [gratuity, setGratuity] = useState<number>(initial.gratuity);
  const [professionalTax, setProfessionalTax] = useState<number>(initial.professionalTax);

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
    // Preserve user-edited Professional Tax unless transitioning to/from 0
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

  function handleLoadExample(exampleCtc: number, zeroDeductions = false) {
    setCtc(exampleCtc);
    setMonthlyEmployerNps(0);
    if (zeroDeductions) {
      setEmployeePf(0);
      setEmployerPf(0);
      setGratuity(0);
      setProfessionalTax(0);
    } else {
      const defaults = getDefaultSalaryComponents(exampleCtc);
      setEmployeePf(defaults.employeePf);
      setEmployerPf(defaults.employerPf);
      setGratuity(defaults.gratuity);
      setProfessionalTax(defaults.professionalTax);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const result = useMemo(
    () =>
      calculateNewRegimeTax({
        fy,
        ctc,
        monthlyEmployerNps,
        employeePf,
        employerPf,
        gratuity,
        professionalTax,
      }),
    [fy, ctc, monthlyEmployerNps, employeePf, employerPf, gratuity, professionalTax],
  );

  const shareUrl = useMemo(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('fy', fy);
    url.searchParams.set('salary', String(ctc));
    url.searchParams.set('empNps', String(monthlyEmployerNps));
    url.searchParams.set('empPf', String(employeePf));
    url.searchParams.set('erPf', String(employerPf));
    url.searchParams.set('gratuity', String(gratuity));
    url.searchParams.set('profTax', String(professionalTax));
    return url.toString();
  }, [fy, ctc, monthlyEmployerNps, employeePf, employerPf, gratuity, professionalTax]);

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
                { label: 'Examples', id: 'worked-examples' },
                { label: 'Formula', id: 'tax-formula' },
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
              { label: 'Worked Examples', id: 'worked-examples' },
              { label: 'Formula', id: 'tax-formula' },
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
        {/* FY Switcher Tabs */}
        <div
          className="no-print"
          role="tablist"
          aria-label="Financial Year Selection"
          style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            marginBottom: '20px',
          }}
        >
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

        {/* Hero Header */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px' }}>
            {t.breadcrumbHome} / {t.breadcrumbCategory} /{' '}
            <span style={{ color: '#0f172a', fontWeight: 500 }}>New Tax Regime {fy}</span>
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
              <p style={{ margin: 0, fontSize: '15px', color: '#475569', maxWidth: '720px' }}>
                Calculate income tax on salary, monthly in-hand take-home pay, Section 87A rebate, marginal relief,
                PF, gratuity, and Employer NPS (Sec 80CCD-2) deductions.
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
          <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <SliderField
              id="annual-ctc"
              label={t.annualCtc}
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
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '8px' }}>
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
                        transition: 'all 0.12s ease',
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
                    {t.stdDeductionLabel}: {formatINR(result.fyConfig.standardDeduction)}
                  </div>
                  <div style={{ fontSize: '12px', color: '#047857' }}>
                    Automatically deducted from gross salary for all salaried employees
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
              infoText="Employer contribution to NPS under Section 80CCD(2) is tax-free up to 14% of Basic Salary under the New Tax Regime."
              helperRight={`14% cap: ${formatINR(result.maxAllowableEmployerNps)}/yr`}
              warningText={
                result.excessEmployerNps > 0
                  ? `Yearly Employer NPS (${formatINR(result.yearlyEmployerNps)}) exceeds the 14% Basic cap (${formatINR(result.maxAllowableEmployerNps)}). Deduction is capped at ${formatINR(result.allowableEmployerNps)}; excess ${formatINR(result.excessEmployerNps)}/yr is taxed as salary.`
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
                infoText="Employer PF reduces taxable salary (excluded from Gross Salary) and is part of retirement corpus rather than monthly take-home."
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
                helperRight="State tax (max ₹2,500)"
              />
            </div>
          </div>

          {/* Right Output Card */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', letterSpacing: '0.04em' }}>
                  {result.fyConfig.shortLabel} NEW TAX REGIME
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
              {result.totalTax === 0 && result.ctc > 0 ? (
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
                    {formatPercent(result.inHandPercent, 1)} of CTC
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
                  <div style={{ fontSize: '12px', color: '#64748b' }}>{t.empNpsDeduction}</div>
                  <div style={{ fontSize: '17px', fontWeight: 800, color: '#2563eb', marginTop: '4px' }}>
                    {formatINR(result.allowableEmployerNps)}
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
              {t.calcSummaryTitle}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
              {[
                { label: 'Annual CTC', value: formatINR(result.ctc), bold: true },
                {
                  label: 'Less: Employer PF & Gratuity',
                  value: `−${formatINR(result.employerComponentsRemoved)}`,
                  color: '#475569',
                },
                { label: 'Gross Salary', value: formatINR(result.grossSalary), bold: true },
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
                {
                  label: 'Net Taxable Income (rounded u/s 288A)',
                  value: formatINR(result.taxableIncome),
                  bold: true,
                  divider: true,
                },
                { label: 'Total Slab Tax', value: formatINR(result.slabTax) },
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
                {t.slabBreakdownTitle}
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
                Under Section 87A for {result.fyConfig.shortLabel}, resident individuals with taxable income up to{' '}
                <strong>{formatINR(result.fyConfig.rebateLimit)}</strong> receive a rebate up to{' '}
                <strong>{formatINR(result.fyConfig.maxRebate)}</strong>, reducing tax to ₹0.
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
            ctc={result.ctc}
            inHandYearly={result.inHandYearly}
            retirementAndPt={result.totalRetirementAndPt}
            totalTax={result.totalTax}
            inHandPercent={result.inHandPercent}
            retirementPercent={result.retirementPercent}
            taxPercent={result.taxPercent}
          />
        </section>

        {/* Worked Examples, Live Formula, Slab Table, FAQs */}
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
              FinCalculator • New Tax Regime Calculator
            </div>
            <div>
              Based on Income Tax Act provisions for FY 2024-25, FY 2025-26, and FY 2026-27 (AY 2027-28).
            </div>
          </div>
          <div style={{ color: '#94a3b8' }}>
            Disclaimer: For informational &amp; salary planning purposes. Consult a CA for complex capital gains or business filings.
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
