import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Globe2,
  Info,
  Printer,
  Receipt,
  RotateCcw,
  Scale,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DonutChart } from './components/DonutChart';
import { Footer } from './components/Footer';
import { Header, type ThemeMode } from './components/Header';
import { HomePage } from './components/HomePage';
import { InfoSections, type WorkedExamplePayload } from './components/InfoSections';
import { SearchModal } from './components/SearchModal';
import { ShareModal } from './components/ShareModal';
import { SliderField } from './components/SliderField';
import { formatINR, formatINRCompact, formatPercent } from './lib/formatters';
import {
  calculateNewRegimeTax,
  compareTaxRegimes,
  FY_CONFIGS,
  getDefaultSalaryComponents,
  getOldRegimeSlabs,
  type AgeGroup,
  type EmploymentType,
  type FinancialYear,
  type RegimeMode,
  type TaxpayerType,
} from './lib/taxEngine';
import { UI_COPY, type Language } from './lib/translations';

type InputTab = 'salary' | 'income' | 'deductions';
type PortalView = 'home' | 'calculator';

function getQuickPresets(fy: FinancialYear) {
  return [
    { label: '₹5L', ctc: 5_00_000 },
    { label: fy === '2024-25' ? '₹7.75L (Zero Tax)' : '₹7.75L', ctc: 7_75_000 },
    { label: '₹10L', ctc: 10_00_000 },
    { label: fy === '2024-25' ? '₹12.75L' : '₹12.75L (Zero Tax)', ctc: 12_75_000 },
    { label: '₹15L', ctc: 15_00_000 },
    { label: '₹20L', ctc: 20_00_000 },
    { label: '₹25L', ctc: 25_00_000 },
    { label: '₹30L', ctc: 30_00_000 },
    { label: '₹50L', ctc: 50_00_000 },
    { label: '₹1 Cr', ctc: 1_00_00_000 },
  ];
}

function parseInitialState() {
  const params = new URLSearchParams(window.location.search);
  const fyParam = params.get('fy');
  const fy: FinancialYear =
    fyParam === '2024-25' || fyParam === '2025-26' || fyParam === '2026-27' ? fyParam : '2026-27';

  const regimeParam = params.get('regime');
  const regimeMode: RegimeMode =
    regimeParam === 'compare' || regimeParam === 'old' || regimeParam === 'new' ? regimeParam : 'new';

  const taxpayerParam = params.get('taxpayer');
  const taxpayerType: TaxpayerType = taxpayerParam === 'nri' ? 'nri' : 'resident';

  const ageParam = params.get('age');
  const ageGroup: AgeGroup =
    ageParam === 'senior' || ageParam === 'superSenior' ? ageParam : 'below60';

  const empParam = params.get('emp');
  const employmentType: EmploymentType =
    empParam === 'selfEmployed' || empParam === 'business' || empParam === 'freelancer'
      ? empParam
      : 'salaried';

  const rawSalary = Number(params.get('salary'));
  const ctc = Number.isFinite(rawSalary) && rawSalary >= 0 && params.has('salary') ? Math.round(rawSalary) : 10_00_000;

  const readOptInt = (key: string, fallback: number) => {
    if (!params.has(key)) return fallback;
    const val = Number(params.get(key));
    return Number.isFinite(val) && val >= 0 ? Math.round(val) : fallback;
  };

  const viewParam = params.get('view');
  const view: PortalView = viewParam === 'home' ? 'home' : 'calculator';

  return {
    view,
    fy,
    regimeMode,
    taxpayerType,
    ageGroup,
    employmentType,
    ctc,
    monthlyEmployerNps: readOptInt('empNps', 0),
    employeePf: readOptInt('empPf', 0),
    employerPf: readOptInt('erPf', 0),
    gratuity: readOptInt('gratuity', 0),
    professionalTax: readOptInt('profTax', 0),
    rentalIncome: readOptInt('rental', 0),
    letOutLoanInterest: readOptInt('letOutInt', 0),
    interestIncome: readOptInt('interest', 0),
    businessIncome: readOptInt('business', 0),
    cryptoIncome: readOptInt('crypto', 0),
    sec80C: readOptInt('d80c', 0),
    sec80D: readOptInt('d80d', 0),
    sec80CCD1B: readOptInt('d80ccd1b', 0),
    homeLoanInterestSelf: readOptInt('d24b', 0),
    hraExemption: readOptInt('dhra', 0),
    ltaExemption: readOptInt('dlta', 0),
    sec80E: readOptInt('d80e', 0),
    sec80G: readOptInt('d80g', 0),
    sec80TTA: readOptInt('d80tta', 0),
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
        <label htmlFor={id} style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
          {label}
        </label>
        <div
          className="fin-input-wrap"
          style={{
            width: '146px',
            flexShrink: 0,
          }}
        >
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', marginRight: '6px' }}>₹</span>
          <input
            id={id}
            type="number"
            min={0}
            max={max}
            className="no-spinners tabular-nums"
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
              color: 'var(--text-primary)',
            }}
          />
        </div>
      </div>
      {hint && <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{hint}</div>}
    </div>
  );
}

function getInitialTheme(): ThemeMode {
  try {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    const saved = localStorage.getItem('xivig-global-theme');
    if (saved === 'dark') return 'dark';
    if (saved === 'auto' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function App() {
  const initial = useMemo(parseInitialState, []);

  const [activeView, setActiveView] = useState<PortalView>(initial.view);
  const [pendingScrollId, setPendingScrollId] = useState<string | null>(null);
  const [fy, setFy] = useState<FinancialYear>(initial.fy);
  const [regimeMode, setRegimeMode] = useState<RegimeMode>(initial.regimeMode);
  const [inspectedRegime, setInspectedRegime] = useState<'new' | 'old'>('new');
  const [activeTab, setActiveTab] = useState<InputTab>('salary');

  // Basic Profile
  const [taxpayerType, setTaxpayerType] = useState<TaxpayerType>(initial.taxpayerType);
  const [ageGroup, setAgeGroup] = useState<AgeGroup>(initial.ageGroup);
  const [employmentType, setEmploymentType] = useState<EmploymentType>(initial.employmentType);

  // Salary & CTC
  const [ctc, setCtc] = useState<number>(initial.ctc);
  const [monthlyEmployerNps, setMonthlyEmployerNps] = useState<number>(initial.monthlyEmployerNps);
  const [employeePf, setEmployeePf] = useState<number>(initial.employeePf);
  const [employerPf, setEmployerPf] = useState<number>(initial.employerPf);
  const [gratuity, setGratuity] = useState<number>(initial.gratuity);
  const [professionalTax, setProfessionalTax] = useState<number>(initial.professionalTax);

  // Additional Income Sources
  const [rentalIncome, setRentalIncome] = useState<number>(initial.rentalIncome);
  const [letOutLoanInterest, setLetOutLoanInterest] = useState<number>(initial.letOutLoanInterest);
  const [interestIncome, setInterestIncome] = useState<number>(initial.interestIncome);
  const [businessIncome, setBusinessIncome] = useState<number>(initial.businessIncome);
  const [cryptoIncome, setCryptoIncome] = useState<number>(initial.cryptoIncome);

  // Old Regime Deductions
  const [sec80C, setSec80C] = useState<number>(initial.sec80C);
  const [sec80D, setSec80D] = useState<number>(initial.sec80D);
  const [sec80CCD1B, setSec80CCD1B] = useState<number>(initial.sec80CCD1B);
  const [homeLoanInterestSelf, setHomeLoanInterestSelf] = useState<number>(initial.homeLoanInterestSelf);
  const [hraExemption, setHraExemption] = useState<number>(initial.hraExemption);
  const [ltaExemption, setLtaExemption] = useState<number>(initial.ltaExemption);
  const [sec80E, setSec80E] = useState<number>(initial.sec80E);
  const [sec80G, setSec80G] = useState<number>(initial.sec80G);
  const [sec80TTA, setSec80TTA] = useState<number>(initial.sec80TTA);

  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isComponentsOpen, setIsComponentsOpen] = useState(false);

  const t = UI_COPY[lang];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
    root.style.colorScheme = theme;
    root.style.backgroundColor = theme === 'dark' ? '#080b0e' : '#f6f8fc';
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#080b0e' : '#f6f8fc');
    }
    try {
      localStorage.setItem('xivig-global-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    const fyShort = FY_CONFIGS[fy].shortLabel;
    const zeroLimit = formatINRCompact(FY_CONFIGS[fy].zeroTaxGrossSalary);
    if (activeView === 'home') {
      document.title = `XivCalculator — Income Tax Calculator ${fyShort} (New & Old Regimes)`;
    } else if (regimeMode === 'old') {
      document.title = `Old Tax Regime Calculator ${fyShort} (80C, 80D & HRA) | XivCalculator`;
    } else if (regimeMode === 'compare') {
      document.title = `Old vs New Tax Regime Calculator ${fyShort} | XivCalculator`;
    } else {
      document.title = `New Tax Regime Calculator ${fyShort} (Zero Tax up to ${zeroLimit}) | XivCalculator`;
    }
  }, [activeView, fy, lang, regimeMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsShareOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (activeView !== 'calculator' || !pendingScrollId) return;
    const frame = window.requestAnimationFrame(() => {
      const el = document.getElementById(pendingScrollId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
      setPendingScrollId(null);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeView, pendingScrollId]);

  function handleCtcChange(nextCtc: number) {
    const safeCtc = Math.max(0, Math.round(nextCtc));
    setCtc(safeCtc);
    if (safeCtc === 0) {
      setEmployeePf(0);
      setEmployerPf(0);
      setGratuity(0);
      setProfessionalTax(0);
    }
  }

  function handleGrossSalaryChange(nextGross: number) {
    const safeGross = Math.max(0, Math.round(nextGross));
    const employerDeductions = employmentType === 'salaried' ? employerPf + gratuity : 0;
    setCtc(safeGross + employerDeductions);
    if (safeGross === 0 && employerDeductions === 0) {
      setEmployeePf(0);
      setProfessionalTax(0);
    }
  }

  function handleResetComponents() {
    setEmployeePf(0);
    setEmployerPf(0);
    setGratuity(0);
    setProfessionalTax(0);
  }

  function handleLoadExample(payload: WorkedExamplePayload) {
    setFy('2026-27');
    setTaxpayerType('resident');
    setAgeGroup('below60');
    setEmploymentType('salaried');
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
    url.search = '';
    url.searchParams.set('fy', fy);
    url.searchParams.set('regime', regimeMode);
    url.searchParams.set('salary', String(ctc));
    if (taxpayerType !== 'resident') url.searchParams.set('taxpayer', taxpayerType);
    if (ageGroup !== 'below60') url.searchParams.set('age', ageGroup);
    if (employmentType !== 'salaried') url.searchParams.set('emp', employmentType);
    if (monthlyEmployerNps > 0) url.searchParams.set('empNps', String(monthlyEmployerNps));
    if (employeePf > 0) url.searchParams.set('empPf', String(employeePf));
    if (employerPf > 0) url.searchParams.set('erPf', String(employerPf));
    if (gratuity > 0) url.searchParams.set('gratuity', String(gratuity));
    if (professionalTax > 0) url.searchParams.set('profTax', String(professionalTax));
    const optionalNumbers: Array<[string, number]> = [
      ['rental', rentalIncome],
      ['letOutInt', letOutLoanInterest],
      ['interest', interestIncome],
      ['business', businessIncome],
      ['crypto', cryptoIncome],
      ['d80c', sec80C],
      ['d80d', sec80D],
      ['d80ccd1b', sec80CCD1B],
      ['d24b', homeLoanInterestSelf],
      ['dhra', hraExemption],
      ['dlta', ltaExemption],
      ['d80e', sec80E],
      ['d80g', sec80G],
      ['d80tta', sec80TTA],
    ];
    for (const [k, v] of optionalNumbers) {
      if (v > 0) url.searchParams.set(k, String(v));
    }
    return url.toString();
  }, [
    fy,
    regimeMode,
    ctc,
    taxpayerType,
    ageGroup,
    employmentType,
    monthlyEmployerNps,
    employeePf,
    employerPf,
    gratuity,
    professionalTax,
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
  ]);

  const npsCapPct = result.regime === 'old' ? 0.1 : 0.14;
  const maxMonthlyNps = Math.floor((result.basicSalary * npsCapPct) / 12);
  const maxPf24 = Math.round(result.basicSalary * 0.24);
  const maxGratuity = Math.round(result.basicSalary * 0.0962);

  const activeSlabs = useMemo(
    () => (result.regime === 'new' ? result.fyConfig.slabs : getOldRegimeSlabs(taxpayerType, ageGroup)),
    [result.regime, result.fyConfig.slabs, taxpayerType, ageGroup],
  );

  const highestActiveSlabIndex = useMemo(() => {
    let idx = 0;
    result.slabBreakdown.forEach((row, i) => {
      if (row.taxableAmount > 0) idx = i;
    });
    return idx;
  }, [result.slabBreakdown]);

  const marginalSlabRate = result.slabBreakdown[highestActiveSlabIndex]?.rate ?? 0;

  const maxNpsTaxSavings = useMemo(() => {
    if (
      result.regime !== 'new' ||
      employmentType !== 'salaried' ||
      maxMonthlyNps <= monthlyEmployerNps ||
      result.totalTax <= 0
    ) {
      return 0;
    }
    const optimized = calculateNewRegimeTax({
      fy,
      ctc,
      monthlyEmployerNps: maxMonthlyNps,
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
    });
    return Math.max(0, result.totalTax - optimized.totalTax);
  }, [
    result.regime,
    result.totalTax,
    employmentType,
    maxMonthlyNps,
    monthlyEmployerNps,
    fy,
    ctc,
    employeePf,
    employerPf,
    gratuity,
    professionalTax,
    taxpayerType,
    ageGroup,
    rentalIncome,
    letOutLoanInterest,
    interestIncome,
    businessIncome,
    cryptoIncome,
  ]);

  function openHome() {
    setIsMobileMenuOpen(false);
    setPendingScrollId(null);
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openCalculator(options?: {
    ctc?: number;
    fy?: FinancialYear;
    regimeMode?: RegimeMode;
    tab?: InputTab;
    sectionId?: string;
  }) {
    setIsMobileMenuOpen(false);
    if (options?.fy) setFy(options.fy);
    if (options?.ctc !== undefined) handleCtcChange(options.ctc);
    if (options?.regimeMode) {
      setRegimeMode(options.regimeMode);
      if (options.regimeMode === 'old') setInspectedRegime('old');
      if (options.regimeMode === 'new') setInspectedRegime('new');
    }
    if (options?.tab) setActiveTab(options.tab);

    setActiveView('calculator');
    if (options?.sectionId) {
      setPendingScrollId(options.sectionId);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function scrollToSection(id: string) {
    setIsMobileMenuOpen(false);
    if (activeView !== 'calculator') {
      setActiveView('calculator');
      setPendingScrollId(id);
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', overflowX: 'clip' }}>
      {/* Top Navbar */}
      <Header
        activeView={activeView}
        fy={fy}
        lang={lang}
        theme={theme}
        brand={t.brand}
        navHomeLabel={t.navHome}
        navCalculatorLabel={t.navCalculator}
        isMobileMenuOpen={isMobileMenuOpen}
        onToggleMobileMenu={() => setIsMobileMenuOpen((v) => !v)}
        onOpenHome={openHome}
        onOpenCalculator={openCalculator}
        onJumpToSection={scrollToSection}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenShare={() => setIsShareOpen(true)}
        onToggleLang={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      />

      {/* Main Content */}
      <main id="top" className="container" style={{ paddingTop: '20px', paddingBottom: '48px', flex: 1 }}>
        {activeView === 'home' ? (
          <HomePage
            lang={lang}
            selectedFy={fy}
            onSelectFy={setFy}
            onOpenCalculator={openCalculator}
          />
        ) : (
          <>
            {/* Elite Command Hero Header */}
            <section className="elite-hero-banner">
              <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Top Strip: Breadcrumb + Segmented FY Selector */}
                <div className="no-print hero-top-strip">
                  <div className="hero-meta-row" style={{ alignItems: 'center', gap: '10px' }}>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                      <button
                        type="button"
                        onClick={openHome}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          padding: 0,
                          fontSize: 'inherit',
                          fontWeight: 600,
                          color: 'var(--brand-text)',
                          cursor: 'pointer',
                        }}
                      >
                        {t.breadcrumbHome}
                      </button>{' '}
                      / <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{t.breadcrumbCategory}</span>
                    </div>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        background: 'var(--emerald-soft)',
                        border: '1px solid var(--emerald-border)',
                        color: 'var(--emerald-text)',
                      }}
                    >
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                      Finance Act 2026 • Resident &amp; NRI
                    </span>
                  </div>

                  <div role="tablist" aria-label="Financial Year Selection" className="fy-segmented">
                    {(['2026-27', '2025-26', '2024-25'] as FinancialYear[]).map((fyKey) => {
                      const active = fy === fyKey;
                      return (
                        <button
                          key={fyKey}
                          role="tab"
                          aria-selected={active}
                          type="button"
                          onClick={() => setFy(fyKey)}
                          className={`fy-segmented-btn ${active ? 'is-active' : ''}`}
                        >
                          {FY_CONFIGS[fyKey].shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Main Title + Action Cluster */}
                <div className="hero-main-row">
                  <div className="hero-mobile-center" style={{ maxWidth: '760px' }}>
                    <h1
                      style={{
                        margin: '0 0 8px',
                        fontSize: 'clamp(24px, 3.2vw, 34px)',
                        fontWeight: 800,
                        letterSpacing: '-0.03em',
                        lineHeight: 1.15,
                        color: 'var(--text-primary)',
                      }}
                    >
                      {regimeMode === 'old' ? (
                        <>
                          Old Tax Regime <span className="text-gradient">Calculator</span> {FY_CONFIGS[fy].shortLabel}
                        </>
                      ) : regimeMode === 'compare' ? (
                        <>
                          Old vs New Regime <span className="text-gradient">Comparator</span> {FY_CONFIGS[fy].shortLabel}
                        </>
                      ) : (
                        <>
                          New Tax Regime <span className="text-gradient">Calculator</span> {FY_CONFIGS[fy].shortLabel}
                        </>
                      )}
                    </h1>
                    <p style={{ margin: '0 0 12px', fontSize: '14.5px', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                      Instant Indian income tax &amp; monthly take-home calculator — verified for{' '}
                      <strong>{FY_CONFIGS[fy].label}</strong> with Section 87A zero-tax up to{' '}
                      <strong className="tabular-nums">{formatINRCompact(FY_CONFIGS[fy].zeroTaxGrossSalary)}</strong>,
                      marginal relief, surcharge, and Employer NPS.
                    </p>

                    <div className="hero-badges-row" style={{ fontSize: '12px', fontWeight: 600 }}>
                      <span
                        className="tabular-nums"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: 'var(--bg-subtle)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-primary)',
                          padding: '5px 11px',
                          borderRadius: '999px',
                        }}
                      >
                        <CheckCircle2 size={13} color="var(--emerald-text)" />
                        {employmentType === 'salaried'
                          ? `${formatINR(result.standardDeduction)} Std Deduction`
                          : '₹0 Std Ded (Non-Salaried)'}
                      </span>
                      <span
                        className="tabular-nums"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: 'var(--bg-subtle)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-primary)',
                          padding: '5px 11px',
                          borderRadius: '999px',
                        }}
                      >
                        <ShieldCheck size={13} color="var(--brand-text)" />
                        Sec 87A Zero Tax ≤ {formatINRCompact(FY_CONFIGS[fy].zeroTaxGrossSalary)}
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: 'var(--bg-subtle)',
                          border: '1px solid var(--border)',
                          color: 'var(--text-primary)',
                          padding: '5px 11px',
                          borderRadius: '999px',
                        }}
                      >
                        <Sparkles size={13} color="var(--violet-text)" />
                        {result.regime === 'old' ? '10%' : '14%'} Employer NPS (80CCD-2)
                      </span>
                    </div>
                  </div>

                  <div className="no-print hero-actions-row" style={{ alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '7px',
                        background: 'var(--bg-subtle)',
                        border: '1px solid var(--border)',
                        borderRadius: '999px',
                        padding: '10px 15px',
                        fontSize: '13.5px',
                        fontWeight: 600,
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                      }}
                    >
                      <Printer size={15} color="var(--text-secondary)" />
                      <span>PDF</span>
                    </button>
                    <button
                      type="button"
                      className="elite-cta-btn"
                      onClick={() => setIsShareOpen(true)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        background: 'linear-gradient(135deg, var(--xv-brand) 0%, var(--xv-brand-hover) 100%)',
                        border: 'none',
                        borderRadius: '999px',
                        padding: '10px 18px',
                        fontSize: '13.5px',
                        fontWeight: 700,
                        color: '#ffffff',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-brand)',
                      }}
                    >
                      <Share2 size={15} />
                      <span>{t.shareBtn}</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

        {/* Main 2-Column Calculator */}
        <section id="calculator" className="grid-2">
          {/* Left Input Card */}
          <div className="card calc-card calc-input-card" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {/* Regime Selection Strip */}
            <div>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '8px' }}>
                Regime Selection
              </div>
              <div className="regime-grid">
                {(
                  [
                    { key: 'new', title: 'New Regime', sub: `Zero tax ≤ ${formatINRCompact(FY_CONFIGS[fy].zeroTaxGrossSalary)}` },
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
                        border: selected ? '1.5px solid var(--xv-brand)' : '1px solid var(--border)',
                        background: selected ? 'var(--brand-soft)' : 'var(--bg-card)',
                        borderRadius: '12px',
                        padding: '8px 10px',
                        textAlign: 'left',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ fontSize: '13px', fontWeight: 700, color: selected ? 'var(--brand-text)' : 'var(--text-primary)' }}>
                        {opt.title}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{opt.sub}</div>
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
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                background: 'var(--bg-subtle)',
                padding: '4px',
                borderRadius: '14px',
                gap: '4px',
              }}
            >
              {(
                [
                  { key: 'salary', label: 'Salary & CTC', icon: <Briefcase size={13} /> },
                  { key: 'income', label: 'Profile & Income', icon: <Globe2 size={13} /> },
                  { key: 'deductions', label: 'Old Deductions', icon: <SlidersHorizontal size={13} /> },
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
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 4px',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      background: active ? 'var(--bg-card)' : 'transparent',
                      color: active ? 'var(--brand-text)' : 'var(--text-muted)',
                      boxShadow: active ? 'var(--shadow-sm)' : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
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

                {/* Predefined Annual CTC Buttons & Quick Step Adjusters */}
                <div>
                  <div
                    className="spotlight-header-row"
                    style={{ marginBottom: '8px' }}
                  >
                    <div
                      className="quick-presets-label"
                      style={{
                        fontSize: '12px',
                        fontWeight: 700,
                        color: 'var(--text-muted)',
                        textTransform: 'uppercase',
                      }}
                    >
                      {t.quickPresets}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                      {[
                        { label: '−₹1L', delta: -1_00_000 },
                        { label: '+₹50K', delta: 50_000 },
                        { label: '+₹1L', delta: 1_00_000 },
                        { label: '+₹5L', delta: 5_00_000 },
                      ].map((step) => (
                        <button
                          key={step.label}
                          type="button"
                          onClick={() => handleCtcChange(Math.max(0, ctc + step.delta))}
                          style={{
                            border: '1px solid var(--brand-border)',
                            background: 'var(--brand-soft)',
                            color: 'var(--brand-text)',
                            borderRadius: '999px',
                            padding: '3px 9px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {step.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="quick-presets-list">
                    {getQuickPresets(fy).map((preset) => {
                      const selected = ctc === preset.ctc;
                      return (
                        <button
                          key={preset.ctc}
                          type="button"
                          onClick={() => handleCtcChange(preset.ctc)}
                          style={{
                            border: selected ? '1px solid var(--xv-brand)' : '1px solid var(--border)',
                            background: selected ? 'var(--xv-brand)' : 'var(--bg-subtle)',
                            color: selected ? '#ffffff' : 'var(--text-secondary)',
                            borderRadius: '999px',
                            padding: '6px 11px',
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

                {/* Gross Salary Input + Range (Salaried) */}
                {employmentType === 'salaried' && (
                  <SliderField
                    id="gross-salary"
                    label="Gross Salary (₹)"
                    value={result.grossSalary}
                    min={0}
                    max={3_00_00_000}
                    step={10_000}
                    compactBounds
                    onChange={handleGrossSalaryChange}
                    infoText="Gross Salary equals Annual CTC minus Employer PF & Gratuity. Updating Gross Salary automatically adjusts your Annual CTC while keeping employer retirals intact."
                    helperRight={
                      result.employerComponentsRemoved > 0
                        ? `CTC − ${formatINRCompact(result.employerComponentsRemoved)} ER retirals`
                        : `${formatINRCompact(result.grossSalary)} (matches CTC)`
                    }
                  />
                )}

                {/* Auto-Applied Standard Deduction */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    background: 'var(--emerald-soft)',
                    border: '1px solid var(--emerald-border)',
                    borderRadius: '12px',
                    padding: '12px 14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CheckCircle2 size={18} color="var(--emerald-text)" />
                    <div>
                      <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--emerald-text)' }}>
                        {t.stdDeductionLabel}:{' '}
                        {employmentType === 'salaried' ? formatINR(result.standardDeduction) : '₹0 (Non-Salaried)'}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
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
                      color: 'var(--emerald-text)',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--emerald-border)',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {t.autoApplied}
                  </span>
                </div>

                {employmentType !== 'salaried' ? (
                  <div
                    style={{
                      background: 'var(--amber-soft)',
                      border: '1px solid var(--amber-border)',
                      borderRadius: '12px',
                      padding: '12px 14px',
                      fontSize: '12.5px',
                      color: 'var(--amber-text)',
                      lineHeight: 1.5,
                    }}
                  >
                    <strong>Non-Salaried Mode ({employmentType}):</strong> Employer NPS u/s 80CCD(2), EPF, Gratuity,
                    and Professional Tax apply to salaried taxpayers only. Use{' '}
                    <button
                      type="button"
                      onClick={() => setActiveTab('income')}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        padding: 0,
                        fontWeight: 700,
                        color: 'inherit',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      Profile &amp; Income
                    </button>{' '}
                    to enter business, freelance, rental, or interest income.
                  </div>
                ) : (
                  <>
                {/* Monthly Employer NPS */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <SliderField
                    id="monthly-emp-nps"
                    label={t.monthlyEmpNps}
                    value={monthlyEmployerNps}
                    min={0}
                    max={Math.max(500, maxMonthlyNps)}
                    step={500}
                    onChange={setMonthlyEmployerNps}
                    infoText="Employer contribution to NPS under Section 80CCD(2) is tax-free up to 14% of Basic Salary under the New Tax Regime (10% under Old Regime)."
                    helperRight={`${result.regime === 'old' ? '10% Old' : '14% New'} cap: ${formatINR(Math.round(result.basicSalary * npsCapPct))}/yr`}
                    warningText={
                      result.excessEmployerNps > 0
                        ? `Yearly Employer NPS (${formatINR(result.yearlyEmployerNps)}) exceeds the ${result.regime === 'new' ? '14%' : '10%'} Basic cap (${formatINR(result.maxAllowableEmployerNps)}). Deduction is capped at ${formatINR(result.allowableEmployerNps)}.`
                        : undefined
                    }
                  />
                  {result.regime === 'new' && maxMonthlyNps > 0 && monthlyEmployerNps < maxMonthlyNps && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {maxNpsTaxSavings > 0
                          ? `Max 14% Employer NPS saves ${formatINR(maxNpsTaxSavings)} in tax`
                          : 'Optimize with Section 80CCD(2) Employer NPS'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setMonthlyEmployerNps(maxMonthlyNps)}
                        style={{
                          border: '1px solid var(--brand-border)',
                          background: 'var(--brand-soft)',
                          color: 'var(--brand-text)',
                          borderRadius: '999px',
                          padding: '4px 11px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        Apply Max 14% ({formatINR(maxMonthlyNps)}/mo)
                      </button>
                    </div>
                  )}
                </div>

                {/* PF, Gratuity & Professional Tax Group */}
                <div
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    padding: '14px 16px',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div className="spotlight-header-row">
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                        {t.pfGratuityGroup}
                      </div>
                      <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {t.basicSalaryLabel}: <strong style={{ color: 'var(--text-primary)' }}>{formatINR(result.basicSalary)}</strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={handleResetComponents}
                        title="Reset PF, gratuity & professional tax to ₹0"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          border: '1px solid var(--border)',
                          background: 'var(--bg-card)',
                          color: 'var(--text-muted)',
                          borderRadius: '999px',
                          padding: '5px 10px',
                          fontSize: '11.5px',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <RotateCcw size={11} />
                        Reset to ₹0
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsComponentsOpen((v) => !v)}
                        aria-expanded={isComponentsOpen}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          border: '1px solid var(--brand-border)',
                          background: isComponentsOpen ? 'var(--xv-brand)' : 'var(--brand-soft)',
                          color: isComponentsOpen ? '#ffffff' : 'var(--brand-text)',
                          borderRadius: '999px',
                          padding: '5px 11px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        <span>{isComponentsOpen ? 'Done' : 'Customize'}</span>
                        {isComponentsOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </button>
                    </div>
                  </div>

                  {!isComponentsOpen && (
                    <div className="mini-component-grid">
                      {[
                        { label: 'Employee PF', value: employeePf },
                        { label: 'Employer PF', value: employerPf },
                        { label: 'Gratuity', value: gratuity },
                        { label: 'Prof. Tax', value: professionalTax },
                      ].map((chip) => (
                        <button
                          key={chip.label}
                          type="button"
                          onClick={() => setIsComponentsOpen(true)}
                          style={{
                            border: '1px solid var(--border)',
                            background: 'var(--bg-card)',
                            borderRadius: '10px',
                            padding: '8px 10px',
                            textAlign: 'left',
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>{chip.label}</div>
                          <div className="tabular-nums" style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                            {formatINRCompact(chip.value)}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {isComponentsOpen && (
                    <>
                      <SliderField
                        id="employee-pf"
                        label={t.employeePf}
                        value={employeePf}
                        min={0}
                        max={Math.max(100, maxPf24)}
                        step={100}
                        onChange={setEmployeePf}
                        helperRight={`Standard 12%: ${formatINR(Math.round(result.basicSalary * 0.12))}`}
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
                        helperRight={`Standard 12%: ${formatINR(Math.round(result.basicSalary * 0.12))}`}
                      />

                      <SliderField
                        id="gratuity"
                        label={t.gratuity}
                        value={gratuity}
                        min={0}
                        max={Math.max(100, maxGratuity)}
                        step={100}
                        onChange={setGratuity}
                        helperRight={`Standard 4.81%: ${formatINR(Math.round(result.basicSalary * 0.0481))}`}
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
                    </>
                  )}
                </div>
                  </>
                )}
              </div>
            )}

            {/* Tab 2: Taxpayer Profile & Additional Income */}
            {activeTab === 'income' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
                  <div>
                    <label htmlFor="taxpayer-type" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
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
                        border: '1px solid var(--border-strong)',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="resident">Resident</option>
                      <option value="nri">NRI (Non-Resident)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="age-group" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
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
                        border: '1px solid var(--border-strong)',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <option value="below60">Below 60</option>
                      <option value="senior">Senior (60–80)</option>
                      <option value="superSenior">Super Senior (80+)</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="employment-type" style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '6px' }}>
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
                        border: '1px solid var(--border-strong)',
                        fontSize: '13px',
                        fontWeight: 600,
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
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
                      background: 'var(--amber-soft)',
                      border: '1px solid var(--amber-border)',
                      borderRadius: '10px',
                      padding: '10px 12px',
                      fontSize: '12.5px',
                      color: 'var(--amber-text)',
                    }}
                  >
                    <strong>NRI Rule Applied:</strong> NRIs do not qualify for Section 87A tax rebate or senior-citizen
                    Old Regime exemption slabs (₹2.5L basic exemption applies).
                  </div>
                )}

                <div
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    padding: '16px',
                    background: 'var(--bg-subtle)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '14px',
                  }}
                >
                  <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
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
                      background: 'var(--brand-soft)',
                      border: '1px solid var(--brand-border)',
                      borderRadius: '12px',
                      padding: '10px 12px',
                      fontSize: '12.5px',
                      color: 'var(--brand-text-strong)',
                    }}
                  >
                    <span>These deductions apply in Old Regime &amp; Comparison mode.</span>
                    <button
                      type="button"
                      onClick={() => setRegimeMode('compare')}
                      style={{
                        border: 'none',
                        background: 'var(--xv-brand)',
                        color: '#ffffff',
                        borderRadius: '999px',
                        padding: '6px 14px',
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
                    border: '1px solid var(--border)',
                    borderRadius: '14px',
                    padding: '16px',
                    background: 'var(--bg-subtle)',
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

          {/* Right Output Column */}
          <div className="calc-sticky-col" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="mobile-top-output" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Side-by-Side Comparison Card when Compare Both is active */}
            {regimeMode === 'compare' && (
              <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    <Scale size={17} color="var(--xv-brand)" />
                    Old vs New Regime Comparison
                  </div>
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: 'var(--emerald-soft)',
                      color: 'var(--emerald-text)',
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
                          border: isInspecting ? '2px solid var(--xv-brand)' : '1px solid var(--border)',
                          background: isWinner ? 'var(--emerald-soft)' : 'var(--bg-subtle)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)' }}>{item.title}</span>
                          {isWinner && <Award size={15} color="var(--emerald-text)" />}
                        </div>
                        <div className="tabular-nums" style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
                          {formatINR(item.data.totalTax)}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {isInspecting ? 'Showing breakdown below' : 'Click to inspect'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="card calc-card elite-output-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Dark Obsidian-Navy Spotlight Hero */}
              <div className="spotlight-panel">
                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div className="spotlight-header-row">
                    <span style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.07em' }}>
                      {result.fyConfig.shortLabel} {result.regime === 'new' ? 'NEW TAX REGIME' : 'OLD TAX REGIME'} •{' '}
                      {taxpayerType.toUpperCase()}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span
                        className="tabular-nums"
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 9px',
                          borderRadius: '999px',
                          background: 'rgb(255 255 255 / 0.1)',
                          border: '1px solid rgb(255 255 255 / 0.14)',
                          color: '#e2e8f0',
                        }}
                      >
                        {Math.round(marginalSlabRate * 100)}% Marginal
                      </span>
                      <span
                        className="tabular-nums"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '11.5px',
                          fontWeight: 700,
                          padding: '3px 10px',
                          borderRadius: '999px',
                          background: result.totalTax === 0 ? 'rgb(16 185 129 / 0.22)' : 'rgb(239 68 68 / 0.2)',
                          border: `1px solid ${result.totalTax === 0 ? 'rgb(52 211 153 / 0.4)' : 'rgb(248 113 113 / 0.4)'}`,
                          color: result.totalTax === 0 ? '#6ee7b7' : '#fca5a5',
                        }}
                      >
                        {result.totalTax === 0 ? (
                          <>
                            <ShieldCheck size={13} /> {t.zeroTaxBadge}
                          </>
                        ) : (
                          `${formatPercent(result.effectiveTaxRate)} Effective`
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Dual Hero Metrics: Total Tax Payable (Red) + Monthly In-Hand (Green) */}
                  <div className="spotlight-metrics">
                    <div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.06em' }}>
                        {t.totalTaxPayable}
                      </div>
                      <div className="spotlight-tax-value-row">
                        <span
                          data-testid="total-tax-display"
                          className="tabular-nums"
                          style={{
                            fontSize: 'clamp(28px, 3.5vw, 34px)',
                            fontWeight: 800,
                            letterSpacing: '-0.03em',
                            lineHeight: 1.1,
                            color: result.totalTax === 0 ? '#34d399' : '#f87171',
                          }}
                        >
                          {result.totalTax >= 1_00_000 ? formatINRCompact(result.totalTax) : formatINR(result.totalTax)}
                        </span>
                        {result.totalTax >= 1_00_000 && (
                          <span className="tabular-nums" style={{ fontSize: '13.5px', fontWeight: 600, color: '#fca5a5' }}>
                            ({formatINR(result.totalTax)})
                          </span>
                        )}
                      </div>
                      <div className="tabular-nums" style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '4px' }}>
                        TDS (Apr–Feb):{' '}
                        <strong style={{ color: result.totalTax === 0 ? '#6ee7b7' : '#fca5a5' }}>
                          {formatINR(result.monthlyTds)}/mo
                        </strong>
                      </div>
                    </div>

                    <div className="spotlight-divider-col">
                      <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                        Monthly In-Hand
                      </div>
                      <div className="tabular-nums" style={{ fontSize: 'clamp(28px, 3.5vw, 34px)', fontWeight: 800, letterSpacing: '-0.03em', color: '#34d399', marginTop: '3px', lineHeight: 1.1 }}>
                        {formatINR(result.inHandMonthly)}
                        <span style={{ fontSize: '14px', fontWeight: 600, color: '#94a3b8' }}>/mo</span>
                      </div>
                      <div className="tabular-nums" style={{ fontSize: '12px', color: '#cbd5e1', marginTop: '4px' }}>
                        Take-home share: <strong style={{ color: '#6ee7b7' }}>{formatPercent(result.inHandPercent, 1)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Inline Regime Advantage Teaser when in single-regime mode */}
              {regimeMode === 'new' && comparison.savings > 0 && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap',
                    padding: '9px 12px',
                    borderRadius: '11px',
                    background: comparison.recommended === 'new' ? 'var(--emerald-soft)' : 'var(--amber-soft)',
                    border: `1px solid ${comparison.recommended === 'new' ? 'var(--emerald-border)' : 'var(--amber-border)'}`,
                    fontSize: '12.5px',
                    color: comparison.recommended === 'new' ? 'var(--emerald-text)' : 'var(--amber-text)',
                  }}
                >
                  <span className="tabular-nums" style={{ fontWeight: 600 }}>
                    {comparison.recommended === 'new'
                      ? `New Regime saves ${formatINR(comparison.savings)}/yr vs Old Regime`
                      : `Old Regime saves ${formatINR(comparison.savings)}/yr with your deductions`}
                  </span>
                  <button
                    type="button"
                    onClick={() => setRegimeMode('compare')}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      border: 'none',
                      background: 'var(--bg-card)',
                      color: 'var(--text-primary)',
                      borderRadius: '999px',
                      padding: '4px 10px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                  >
                    <span>Compare</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              )}

              {/* Zero-Tax Celebration Callout or Relief Note */}
              {result.totalTax === 0 && result.totalGrossIncomeAllSources > 0 ? (
                <div
                  style={{
                    background: 'var(--emerald-soft)',
                    border: '1px solid var(--emerald-border)',
                    borderRadius: '13px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      background: '#10b981',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Sparkles size={19} />
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '12.5px', color: 'var(--emerald-text)', lineHeight: 1.5 }}>
                    <strong>Zero Income Tax!</strong>{' '}
                    {result.isZeroTaxByRebate
                      ? `Taxable income (${formatINR(result.taxableIncome)}) qualifies for full Sec 87A rebate (${formatINR(result.rebate87A)} saved).`
                      : `Taxable income (${formatINR(result.taxableIncome)}) falls within the 0% nil tax slab.`}
                    {result.regime === 'new' &&
                      taxpayerType === 'resident' &&
                      result.normalTaxableIncome < result.fyConfig.rebateLimit && (
                        <span>
                          {' '}
                          Headroom remaining: <strong>{formatINR(result.fyConfig.rebateLimit - result.normalTaxableIncome)}</strong>{' '}
                          before {formatINRCompact(result.fyConfig.rebateLimit)}.
                        </span>
                      )}
                  </div>
                </div>
              ) : result.marginalRelief87A > 0 ? (
                <div
                  className="tabular-nums"
                  style={{
                    background: 'var(--brand-soft)',
                    border: '1px solid var(--brand-border)',
                    borderRadius: '13px',
                    padding: '11px 14px',
                    fontSize: '12.5px',
                    color: 'var(--brand-text-strong)',
                  }}
                >
                  <strong>Marginal Relief Applied:</strong> Saved{' '}
                  <strong>{formatINR(result.marginalRelief87A)}</strong> so base tax does not exceed your income
                  above {formatINR(result.fyConfig.rebateLimit)}.
                </div>
              ) : null}

              {/* 4 Summary Tiles */}
              <div className="summary-tiles">
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '12px', padding: '11px 13px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{t.inHandYearly}</div>
                  <div className="tabular-nums" style={{ fontSize: '16.5px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '3px' }}>
                    {formatINR(result.inHandYearly)}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '12px', padding: '11px 13px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{t.taxableIncome}</div>
                  <div className="tabular-nums" style={{ fontSize: '16.5px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '3px' }}>
                    {formatINR(result.taxableIncome)}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '12px', padding: '11px 13px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{t.standardDeduction}</div>
                  <div className="tabular-nums" style={{ fontSize: '16.5px', fontWeight: 800, color: 'var(--emerald-text)', marginTop: '3px' }}>
                    {formatINR(result.standardDeduction)}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '12px', padding: '11px 13px' }}>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {result.regime === 'old' ? 'Old Regime Deductions' : t.empNpsDeduction}
                  </div>
                  <div className="tabular-nums" style={{ fontSize: '16.5px', fontWeight: 800, color: 'var(--brand-text)', marginTop: '3px' }}>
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

            {/* Tax Calculation Summary Card (directly below Spotlight KPIs on desktop, below inputs on mobile) */}
            <div className="card calc-card calc-summary-card" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '15.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {result.regime === 'new' ? t.calcSummaryTitle : 'Old Regime Tax Calculation Summary'}
                </h2>
                <span className="tabular-nums" style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-muted)' }}>
                  {result.fyConfig.shortLabel}
                </span>
              </div>
              <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '13.5px' }}>
                {[
                  { label: 'Annual Salary / CTC', value: formatINR(result.ctc), bold: true },
                  ...(result.employerComponentsRemoved > 0
                    ? [
                        {
                          label: 'Less: Employer PF & Gratuity',
                          value: `−${formatINR(result.employerComponentsRemoved)}`,
                          color: 'var(--text-secondary)',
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
                          color: 'var(--text-secondary)',
                        },
                      ]
                    : []),
                  {
                    label: 'Less: Standard Deduction (Sec 16)',
                    value: `−${formatINR(result.standardDeduction)}`,
                    color: 'var(--emerald-text)',
                  },
                  ...(result.allowableEmployerNps > 0
                    ? [
                        {
                          label: 'Less: Employer NPS (Sec 80CCD-2)',
                          value: `−${formatINR(result.allowableEmployerNps)}`,
                          color: 'var(--emerald-text)',
                        },
                      ]
                    : []),
                  ...(result.chapter6ADeductions > 0
                    ? [
                        {
                          label: 'Less: Chapter VI-A, HRA, LTA & Sec 24b',
                          value: `−${formatINR(result.chapter6ADeductions)}`,
                          color: 'var(--emerald-text)',
                        },
                      ]
                    : []),
                  ...(result.cryptoIncome > 0
                    ? [
                        {
                          label: 'Add: Crypto / VDA Income (30% u/s 115BBH)',
                          value: `+${formatINR(result.cryptoIncome)}`,
                          color: 'var(--text-secondary)',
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
                          color: 'var(--emerald-text)',
                        },
                      ]
                    : []),
                  ...(result.marginalRelief87A > 0
                    ? [
                        {
                          label: 'Less: Section 87A Marginal Relief',
                          value: `−${formatINR(result.marginalRelief87A)}`,
                          color: 'var(--emerald-text)',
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
                          color: 'var(--text-muted)',
                        },
                      ]
                    : []),
                  {
                    label: 'Total Income Tax Payable',
                    value: formatINR(result.totalTax),
                    bold: true,
                    divider: true,
                    color: result.totalTax === 0 ? 'var(--emerald-text)' : 'var(--text-primary)',
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                      paddingTop: row.divider ? '8px' : '1px',
                      borderTop: row.divider ? '1px solid var(--border)' : 'none',
                      fontWeight: row.bold ? 700 : 500,
                      color: row.color ?? 'var(--text-primary)',
                    }}
                  >
                    <span>{row.label}</span>
                    <span style={{ flexShrink: 0 }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Breakdown Row (2 Balanced Columns) */}
        <section className="grid-2 grid-2-equal" style={{ marginTop: '24px' }}>
          {/* Left Column: Monthly CTC -> In-Hand Payslip + CTC Distribution */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="card calc-card" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                  <Receipt size={17} color="var(--xv-brand)" />
                  <span>Monthly CTC → In-Hand Payslip</span>
                </h2>
                <span className="tabular-nums" style={{ fontSize: '11.5px', fontWeight: 700, color: 'var(--brand-text)', background: 'var(--brand-soft)', padding: '3px 9px', borderRadius: '999px' }}>
                  Monthly / Annual
                </span>
              </div>

              <div className="tabular-nums" style={{ display: 'flex', flexDirection: 'column', gap: '9px', fontSize: '13.5px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Monthly Gross CTC</span>
                  <div style={{ textAlign: 'right' }}>
                    <strong style={{ color: 'var(--text-primary)' }}>{formatINR(Math.round(result.ctc / 12))}/mo</strong>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{formatINR(result.ctc)}/yr</div>
                  </div>
                </div>

                {result.totalGrossIncomeAllSources > result.ctc && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Add: Other Income (Rental, Interest, etc.)</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontWeight: 600, color: 'var(--emerald-text)' }}>
                        +{formatINR(Math.round((result.totalGrossIncomeAllSources - result.ctc) / 12))}/mo
                      </span>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        +{formatINR(result.totalGrossIncomeAllSources - result.ctc)}/yr
                      </div>
                    </div>
                  </div>
                )}

                {result.employerComponentsRemoved > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Less: Employer PF &amp; Gratuity</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        −{formatINR(Math.round(result.employerComponentsRemoved / 12))}/mo
                      </span>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        −{formatINR(result.employerComponentsRemoved)}/yr
                      </div>
                    </div>
                  </div>
                )}

                {result.employeePf > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Less: Employee PF (Your Share)</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        −{formatINR(Math.round(result.employeePf / 12))}/mo
                      </span>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        −{formatINR(result.employeePf)}/yr
                      </div>
                    </div>
                  </div>
                )}

                {result.yearlyEmployerNps > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Less: Employer NPS (Sec 80CCD-2)</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        −{formatINR(Math.round(result.yearlyEmployerNps / 12))}/mo
                      </span>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        −{formatINR(result.yearlyEmployerNps)}/yr
                      </div>
                    </div>
                  </div>
                )}

                {result.professionalTax > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>Less: Professional Tax</span>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        −{formatINR(Math.round(result.professionalTax / 12))}/mo
                      </span>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                        −{formatINR(result.professionalTax)}/yr
                      </div>
                    </div>
                  </div>
                )}

                {result.totalRetirementAndPt === 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>PF, Gratuity, NPS &amp; Prof. Tax</span>
                    <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>₹0/mo</span>
                  </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <div>
                    <span style={{ color: 'var(--text-secondary)' }}>Less: Income Tax (TDS)</span>
                    {result.totalTax > 0 && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                        Total Tax ÷ 11 mos (Apr–Feb; ₹0 in March)
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 700, color: result.totalTax === 0 ? 'var(--emerald-text)' : 'var(--red-text)' }}>
                      {result.totalTax === 0 ? '₹0/mo' : `−${formatINR(result.monthlyTds)}/mo`}
                    </span>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      {result.totalTax === 0 ? '₹0/yr' : `−${formatINR(result.totalTax)}/yr`}
                    </div>
                  </div>
                </div>
              </div>

              <div
                className="tabular-nums"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '13px 15px',
                  borderRadius: '12px',
                  background: 'var(--emerald-soft)',
                  border: '1px solid var(--emerald-border)',
                }}
              >
                <div>
                  <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--emerald-text)' }}>
                    Net Monthly Take-Home
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    {formatINR(result.inHandYearly)}/yr ({formatPercent(result.inHandPercent, 1)} of income)
                  </div>
                </div>
                <div style={{ fontSize: '21px', fontWeight: 800, color: 'var(--emerald-text)' }}>
                  {formatINR(result.inHandMonthly)}
                  <span style={{ fontSize: '12.5px', fontWeight: 600 }}>/mo</span>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '10px', padding: '9px 11px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Tax-Free Shield</div>
                  <div className="tabular-nums" style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                    {formatINR(result.standardDeduction + result.allowableEmployerNps + result.chapter6ADeductions)}/yr
                  </div>
                </div>
                <div style={{ background: 'var(--bg-subtle)', border: '1px solid var(--border)', borderRadius: '10px', padding: '9px 11px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>Daily Take-Home</div>
                  <div className="tabular-nums" style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--emerald-text)', marginTop: '2px' }}>
                    {formatINR(Math.round(result.inHandYearly / 365))}/day
                  </div>
                </div>
              </div>
            </div>

            {/* Distribution Chart Card (flex-1 so Left & Right Breakdown Columns align flush at bottom) */}
            <div className="card calc-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                  <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {t.distributionTitle}
                  </h2>
                  <span className="tabular-nums" style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>
                    {formatINRCompact(result.totalGrossIncomeAllSources)}/yr
                  </span>
                </div>
                {result.totalGrossIncomeAllSources > 0 && (
                  <div className="alloc-bar-track" aria-hidden="true">
                    <div style={{ width: `${result.inHandPercent}%`, background: '#10b981', transition: 'width 0.25s ease' }} />
                    <div style={{ width: `${result.retirementPercent}%`, background: '#3b82f6', transition: 'width 0.25s ease' }} />
                    <div style={{ width: `${result.taxPercent}%`, background: '#ef4444', transition: 'width 0.25s ease' }} />
                  </div>
                )}
                <DonutChart
                  compact
                  centerTitle={result.totalGrossIncomeAllSources > result.ctc ? 'Total Income' : 'Annual CTC'}
                  ctc={result.totalGrossIncomeAllSources}
                  inHandYearly={result.inHandYearly}
                  retirementAndPt={result.totalRetirementAndPt}
                  totalTax={result.totalTax}
                  inHandPercent={result.inHandPercent}
                  retirementPercent={result.retirementPercent}
                  taxPercent={result.taxPercent}
                />
              </div>

              <div
                className="tabular-nums"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: '8px',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border-subtle)',
                  textAlign: 'center',
                }}
              >
                <div style={{ background: 'var(--emerald-soft)', borderRadius: '10px', padding: '7px 6px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--emerald-text)' }}>Take-Home</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--emerald-text)' }}>
                    {formatPercent(result.inHandPercent, 1)}
                  </div>
                </div>
                <div style={{ background: 'var(--brand-soft)', borderRadius: '10px', padding: '7px 6px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--brand-text)' }}>Retirals</div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--brand-text)' }}>
                    {formatPercent(result.retirementPercent, 1)}
                  </div>
                </div>
                <div style={{ background: result.totalTax === 0 ? 'var(--emerald-soft)' : 'var(--red-soft)', borderRadius: '10px', padding: '7px 6px' }}>
                  <div style={{ fontSize: '10.5px', fontWeight: 600, color: result.totalTax === 0 ? 'var(--emerald-text)' : 'var(--red-text)' }}>
                    Tax Rate
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: result.totalTax === 0 ? 'var(--emerald-text)' : 'var(--red-text)' }}>
                    {formatPercent(result.taxPercent, 1)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Precision Slab-wise Tax Breakdown Ladder */}
          <div className="card calc-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {t.slabBreakdownTitle} ({result.regime === 'new' ? 'New' : 'Old'})
                  </h2>
                  <div className="tabular-nums" style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>
                    Taxable Income: <strong style={{ color: 'var(--text-primary)' }}>{formatINR(result.normalTaxableIncome)}</strong>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span
                    className="tabular-nums"
                    style={{
                      display: 'inline-block',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      background: marginalSlabRate === 0 ? 'var(--emerald-soft)' : 'var(--brand-soft)',
                      color: marginalSlabRate === 0 ? 'var(--emerald-text)' : 'var(--brand-text)',
                    }}
                  >
                    {Math.round(marginalSlabRate * 100)}% Bracket • {formatINR(result.slabTax)}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                {result.slabBreakdown.map((row, idx) => {
                  const active = row.taxableAmount > 0;
                  const isTopActive = active && idx === highestActiveSlabIndex;
                  const slabDef = activeSlabs[idx];
                  const fillPct = !active
                    ? 0
                    : slabDef && Number.isFinite(slabDef.max)
                      ? Math.min(100, Math.round((row.taxableAmount / Math.max(1, slabDef.max - slabDef.min)) * 100))
                      : 100;
                  const ratePct = Math.round(row.rate * 100);
                  const badgeBg =
                    ratePct === 0
                      ? 'var(--emerald-soft)'
                      : ratePct >= 25
                        ? 'var(--amber-soft)'
                        : 'var(--brand-soft)';
                  const badgeColor =
                    ratePct === 0
                      ? 'var(--emerald-text)'
                      : ratePct >= 25
                        ? 'var(--amber-text)'
                        : 'var(--brand-text)';
                  return (
                    <div
                      key={row.label}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '8px 11px',
                        borderRadius: '11px',
                        background: isTopActive ? 'var(--brand-soft)' : active ? 'var(--bg-subtle)' : 'var(--bg-card)',
                        border: `1px solid ${isTopActive ? 'var(--brand-border)' : active ? 'var(--border)' : 'var(--border-subtle)'}`,
                        opacity: active ? 1 : 0.62,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <span
                            className="slab-rate-pill tabular-nums"
                            style={{ background: badgeBg, color: badgeColor }}
                          >
                            {ratePct}%
                          </span>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span>{row.label}</span>
                              {isTopActive && (
                                <span
                                  style={{
                                    fontSize: '10.5px',
                                    fontWeight: 700,
                                    padding: '1px 7px',
                                    borderRadius: '999px',
                                    background: 'var(--xv-brand)',
                                    color: '#ffffff',
                                  }}
                                >
                                  Current Slab
                                </span>
                              )}
                            </div>
                            <div className="tabular-nums" style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                              {row.rate === 0 ? '0% Nil' : `${ratePct}%`} on {formatINR(row.taxableAmount)}
                              {active && slabDef && Number.isFinite(slabDef.max) ? ` (${fillPct}% of slab)` : ''}
                            </div>
                          </div>
                        </div>
                        <div className="tabular-nums" style={{ fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)', flexShrink: 0 }}>
                          {formatINR(row.taxAmount)}
                        </div>
                      </div>
                      <div className="slab-bar-track">
                        <div
                          className="slab-bar-fill"
                          style={{
                            width: `${fillPct}%`,
                            background: row.rate === 0 ? '#10b981' : ratePct >= 25 ? '#f59e0b' : 'var(--xv-brand)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                className="tabular-nums"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border)',
                  fontSize: '12.5px',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>
                  Slab Tax <strong style={{ color: 'var(--text-primary)' }}>{formatINR(result.slabTax)}</strong>
                  {result.cryptoTax > 0 ? ` + VDA ${formatINR(result.cryptoTax)}` : ''}
                  {result.rebate87A > 0 ? ` − Rebate ${formatINR(result.rebate87A)}` : ''}
                  {result.marginalRelief87A > 0 ? ` − Relief ${formatINR(result.marginalRelief87A)}` : ''}
                  {result.surcharge > 0 ? ` + Surcharge ${formatINR(result.surcharge)}` : ''}
                  {` + Cess ${formatINR(result.cess)}`}
                  {result.roundingAdjustment !== 0
                    ? ` ${result.roundingAdjustment > 0 ? '+' : '−'} ₹${Math.abs(result.roundingAdjustment)} (288B)`
                    : ''}
                </span>
                <strong style={{ color: result.totalTax === 0 ? 'var(--emerald-text)' : 'var(--text-primary)', fontSize: '13.5px' }}>
                  = {formatINR(result.totalTax)}
                </strong>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '10px',
                  background: 'var(--brand-soft)',
                  border: '1px solid var(--brand-border)',
                  borderRadius: '12px',
                  padding: '11px 12px',
                  fontSize: '12.5px',
                  color: 'var(--brand-text-strong)',
                }}
              >
                <Info size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>
                  {taxpayerType === 'nri'
                    ? 'NRI taxpayer selected: Section 87A rebate is not applicable to Non-Resident Indians.'
                    : result.regime === 'new'
                      ? `Under Section 87A for ${result.fyConfig.shortLabel}, resident individuals with normal taxable income up to ${formatINR(result.fyConfig.rebateLimit)} receive a rebate up to ${formatINR(result.fyConfig.maxRebate)}.`
                      : 'Under the Old Regime, resident individuals with taxable income up to ₹5,00,000 receive a Section 87A rebate up to ₹12,500.'}
                </span>
              </div>
            </div>
          </div>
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
          </>
        )}
      </main>

      <Footer
        lang={lang}
        fy={fy}
        brand={t.brand}
        onOpenHome={openHome}
        onOpenCalculator={openCalculator}
        onJumpToSection={scrollToSection}
        onOpenShare={() => setIsShareOpen(true)}
        onSelectFy={setFy}
      />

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
          openCalculator({ ctc: presetCtc, fy: nextFy });
        }}
        onJumpToSection={scrollToSection}
      />
    </div>
  );
}

export default App;
