import {
  ArrowRight,
  Briefcase,
  Calculator,
  ChevronDown,
  Globe,
  Menu,
  Moon,
  PiggyBank,
  Scale,
  Search,
  Share2,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import xivigLogo from '../assets/logo.png';
import { FY_CONFIGS, type FinancialYear, type RegimeMode } from '../lib/taxEngine';
import type { Language } from '../lib/translations';

export type ThemeMode = 'light' | 'dark';
type InputTab = 'salary' | 'income' | 'deductions';

interface HeaderProps {
  activeView: 'home' | 'calculator';
  fy: FinancialYear;
  lang: Language;
  theme: ThemeMode;
  brand: string;
  navHomeLabel: string;
  navCalculatorLabel: string;
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  onOpenHome: () => void;
  onOpenCalculator: (options?: {
    ctc?: number;
    fy?: FinancialYear;
    regimeMode?: RegimeMode;
    tab?: InputTab;
    sectionId?: string;
  }) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenSearch: () => void;
  onOpenShare: () => void;
  onToggleLang: () => void;
  onToggleTheme: () => void;
}

const SECTION_LINKS = {
  en: [
    { label: 'Tax Slabs', mobileLabel: 'Tax Slabs', id: 'slab-table' },
    { label: 'Old vs New', mobileLabel: 'Old vs New Guide', id: 'regime-comparison-guide' },
  ],
  hi: [
    { label: 'टैक्स स्लैब', mobileLabel: 'टैक्स स्लैब', id: 'slab-table' },
    { label: 'ओल्ड vs न्यू', mobileLabel: 'ओल्ड बनाम न्यू गाइड', id: 'regime-comparison-guide' },
  ],
} as const;

const MENU_COPY = {
  en: {
    eyebrow: 'XivCalculator Suite',
    badge: '4 Modules',
    quickLabel: 'Quick CTC',
    items: [
      {
        title: 'New Regime Calculator',
        desc: '7-tier slabs, ₹75K standard deduction & Sec 87A',
        tone: 'indigo' as const,
        options: { regimeMode: 'new' as RegimeMode, tab: 'salary' as InputTab },
      },
      {
        title: 'Compare Old vs New',
        desc: 'Side-by-side tax & take-home optimizer',
        tone: 'violet' as const,
        options: { regimeMode: 'compare' as RegimeMode, tab: 'salary' as InputTab },
      },
      {
        title: 'Salary, PF & Employer NPS',
        desc: 'Configure Basic, EPF, Gratuity & 80CCD(2) 14% cap',
        tone: 'cyan' as const,
        options: { tab: 'salary' as InputTab },
      },
      {
        title: 'Old Regime Deductions',
        desc: 'Claim 80C, 80D, HRA, LTA & Sec 24(b) home loan',
        tone: 'emerald' as const,
        options: { regimeMode: 'compare' as RegimeMode, tab: 'deductions' as InputTab },
      },
    ],
  },
  hi: {
    eyebrow: 'XivCalculator सूट',
    badge: '4 मॉड्यूल',
    quickLabel: 'त्वरित CTC',
    items: [
      {
        title: 'न्यू रिजीम कैलकुलेटर',
        desc: '7 स्लैब, ₹75K स्टैंडर्ड डिडक्शन और Sec 87A',
        tone: 'indigo' as const,
        options: { regimeMode: 'new' as RegimeMode, tab: 'salary' as InputTab },
      },
      {
        title: 'ओल्ड बनाम न्यू तुलना',
        desc: 'दोनों रिजीम की टैक्स और टेक-होम तुलना',
        tone: 'violet' as const,
        options: { regimeMode: 'compare' as RegimeMode, tab: 'salary' as InputTab },
      },
      {
        title: 'सैलरी, PF और नियोक्ता NPS',
        desc: 'बेसिक, EPF, ग्रेच्युटी और 80CCD(2) 14% सीमा',
        tone: 'cyan' as const,
        options: { tab: 'salary' as InputTab },
      },
      {
        title: 'ओल्ड रिजीम कटौतियां',
        desc: '80C, 80D, HRA, LTA और Sec 24(b) होम लोन ब्याज',
        tone: 'emerald' as const,
        options: { regimeMode: 'compare' as RegimeMode, tab: 'deductions' as InputTab },
      },
    ],
  },
} as const;

const QUICK_MENU_PRESETS = [
  { label: '₹10L', ctc: 10_00_000 },
  { label: '₹12.75L', ctc: 12_75_000 },
  { label: '₹20L', ctc: 20_00_000 },
  { label: '₹30L', ctc: 30_00_000 },
];

export function Header({
  activeView,
  fy,
  lang,
  theme,
  brand,
  navHomeLabel,
  navCalculatorLabel,
  isMobileMenuOpen,
  onToggleMobileMenu,
  onOpenHome,
  onOpenCalculator,
  onJumpToSection,
  onOpenSearch,
  onOpenShare,
  onToggleLang,
  onToggleTheme,
}: HeaderProps) {
  const [isCalcMenuOpen, setIsCalcMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sectionLinks = SECTION_LINKS[lang];
  const menuCopy = MENU_COPY[lang];

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsCalcMenuOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCalcMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, []);

  function renderMenuIcon(tone: 'indigo' | 'violet' | 'cyan' | 'emerald') {
    if (tone === 'indigo') return <Calculator size={17} />;
    if (tone === 'violet') return <Scale size={17} />;
    if (tone === 'cyan') return <Briefcase size={17} />;
    return <PiggyBank size={17} />;
  }

  return (
    <>
    <header
      className="no-print portal-header"
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      <a href="#top" className="skip-to-content">
        {lang === 'en' ? 'Skip to main content' : 'मुख्य सामग्री पर जाएं'}
      </a>

      <div
        className="container header-inner"
        style={{
          height: '66px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0 }}>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setIsCalcMenuOpen(false);
              onOpenHome();
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none',
              color: 'var(--text-primary)',
              fontWeight: 800,
              fontSize: 'clamp(16px, 4.2vw, 18.5px)',
              letterSpacing: '-0.025em',
              whiteSpace: 'nowrap',
            }}
          >
            <img
              src={xivigLogo}
              alt={brand}
              width={32}
              height={32}
              style={{
                width: '30px',
                height: '30px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 2px 8px rgba(64, 89, 232, 0.42))',
              }}
            />
            <span>
              {brand}
              <span style={{ color: 'var(--xv-brand)' }}>.</span>
            </span>
            <span
              className="header-fy-pill"
              style={{
                fontSize: '10.5px',
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: '999px',
                background: 'var(--brand-soft)',
                color: 'var(--brand-text)',
                border: '1px solid var(--brand-border)',
              }}
            >
              {FY_CONFIGS[fy].shortLabel}
            </span>
          </a>

          <nav
            aria-label="Primary sections"
            className="desktop-nav"
            style={{ display: 'none', gap: '4px', alignItems: 'center' }}
          >
            <button
              type="button"
              onClick={() => {
                setIsCalcMenuOpen(false);
                onOpenHome();
              }}
              aria-current={activeView === 'home' ? 'page' : undefined}
              className={`elite-nav-pill ${activeView === 'home' ? 'is-active' : ''}`}
            >
              {navHomeLabel}
            </button>

            <div
              ref={dropdownRef}
              className={`elite-split-group ${activeView === 'calculator' ? 'is-active' : ''} ${isCalcMenuOpen ? 'is-open' : ''}`}
              onMouseEnter={() => setIsCalcMenuOpen(true)}
              onMouseLeave={() => setIsCalcMenuOpen(false)}
            >
              <button
                type="button"
                className="elite-split-link"
                onClick={() => {
                  setIsCalcMenuOpen(false);
                  onOpenCalculator();
                }}
                aria-current={activeView === 'calculator' ? 'page' : undefined}
              >
                {navCalculatorLabel}
              </button>
              <button
                type="button"
                className="elite-split-toggle"
                onClick={() => setIsCalcMenuOpen((prev) => !prev)}
                aria-expanded={isCalcMenuOpen}
                aria-haspopup="true"
                aria-label="Calculator modules menu"
              >
                <ChevronDown size={14} className="elite-split-chevron" />
              </button>

              <div className="elite-menu" role="menu" aria-label="Calculator modules">
                <div className="elite-menu__header">
                  <span className="elite-menu__eyebrow">{menuCopy.eyebrow}</span>
                  <span className="elite-menu__badge">{menuCopy.badge}</span>
                </div>

                {menuCopy.items.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    role="menuitem"
                    className="elite-menu__item"
                    onClick={() => {
                      setIsCalcMenuOpen(false);
                      onOpenCalculator(item.options);
                    }}
                  >
                    <span className={`elite-menu__icon elite-menu__icon--${item.tone}`} aria-hidden="true">
                      {renderMenuIcon(item.tone)}
                    </span>
                    <span className="elite-menu__copy">
                      <span className="elite-menu__title">{item.title}</span>
                      <span className="elite-menu__desc">{item.desc}</span>
                    </span>
                    <ArrowRight size={15} className="elite-menu__arrow" aria-hidden="true" />
                  </button>
                ))}

                <div className="elite-menu__footer">
                  <span className="elite-menu__footer-label">{menuCopy.quickLabel}</span>
                  <div className="elite-menu__tracks">
                    {QUICK_MENU_PRESETS.map((preset) => (
                      <button
                        key={preset.ctc}
                        type="button"
                        className="elite-menu__track"
                        onClick={() => {
                          setIsCalcMenuOpen(false);
                          onOpenCalculator({ ctc: preset.ctc, fy, regimeMode: 'compare' });
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {sectionLinks.map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setIsCalcMenuOpen(false);
                  onJumpToSection(nav.id);
                }}
                className="elite-nav-pill"
              >
                {nav.label}
              </button>
            ))}
          </nav>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
          <button
            type="button"
            className="elite-header-chip"
            onClick={onOpenSearch}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              border: '1px solid var(--border)',
              background: 'var(--bg-input)',
              color: 'var(--text-muted)',
              borderRadius: '999px',
              padding: '7px 10px',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Search size={14} />
            <span className="header-search-text">{lang === 'en' ? 'Search' : 'खोजें'}</span>
            <kbd
              className="header-kbd"
              style={{
                fontSize: '10.5px',
                padding: '1px 6px',
                borderRadius: '999px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-card)',
                color: 'var(--text-secondary)',
                whiteSpace: 'nowrap',
              }}
            >
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            className="elite-header-chip"
            onClick={onToggleLang}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              borderRadius: '999px',
              padding: '7px 10px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            <Globe size={14} />
            <span className="header-lang-full">{lang === 'en' ? 'English' : 'हिन्दी'}</span>
            <span className="header-lang-short">{lang === 'en' ? 'EN' : 'HI'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="theme-toggle-eye"
            title={theme === 'dark' ? 'Switch to Light Mode (Porcelain)' : 'Switch to Dark Mode (Obsidian)'}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-pressed={theme === 'dark'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {activeView === 'home' ? (
            <button
              type="button"
              className="header-cta-desktop elite-cta-btn"
              onClick={() => onOpenCalculator()}
              style={{
                display: 'none',
                alignItems: 'center',
                gap: '6px',
                border: 'none',
                background: 'linear-gradient(135deg, var(--xv-brand) 0%, var(--xv-brand-hover) 100%)',
                color: '#ffffff',
                borderRadius: '999px',
                padding: '8px 16px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                boxShadow: 'var(--shadow-brand)',
              }}
            >
              <span>{lang === 'en' ? 'Open Calculator' : 'कैलकुलेटर खोलें'}</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              className="header-cta-desktop elite-header-chip"
              onClick={onOpenShare}
              style={{
                display: 'none',
                alignItems: 'center',
                gap: '6px',
                border: '1px solid var(--border-strong)',
                background: 'var(--bg-card)',
                color: 'var(--text-primary)',
                borderRadius: '999px',
                padding: '7px 14px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Share2 size={14} color="var(--xv-brand)" />
              <span>{lang === 'en' ? 'Share' : 'शेयर'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMobileMenu}
            aria-label="Toggle navigation menu"
            aria-expanded={isMobileMenuOpen}
            className={`mobile-menu-btn elite-header-chip ${isMobileMenuOpen ? 'is-open' : ''}`}
            style={{
              border: '1px solid var(--border)',
              background: 'var(--bg-card)',
              borderRadius: '999px',
              padding: '7px',
              cursor: 'pointer',
              color: 'var(--text-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
    </header>

      {isMobileMenuOpen && (
        <div
          className="no-print elite-mobile-backdrop"
          onClick={onToggleMobileMenu}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
        >
          <div className="elite-mobile-sheet" onClick={(e) => e.stopPropagation()}>
            {/* Header Strip */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', paddingBottom: '10px', borderBottom: '1px solid var(--border-subtle)' }}>
              <span className="elite-menu__eyebrow">{menuCopy.eyebrow}</span>
              <span className="elite-menu__badge">{FY_CONFIGS[fy].shortLabel}</span>
            </div>

            {/* Primary Navigation Grid (Centered) */}
            <div className="elite-mobile-nav-grid">
              <button
                type="button"
                onClick={onOpenHome}
                style={{
                  border: activeView === 'home' ? '1px solid var(--brand-border)' : '1px solid var(--border)',
                  background: activeView === 'home' ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                  textAlign: 'center',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: activeView === 'home' ? 'var(--brand-text)' : 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                {navHomeLabel}
              </button>
              <button
                type="button"
                onClick={() => onOpenCalculator()}
                style={{
                  border: activeView === 'calculator' ? '1px solid var(--brand-border)' : '1px solid var(--border)',
                  background: activeView === 'calculator' ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                  textAlign: 'center',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  color: activeView === 'calculator' ? 'var(--brand-text)' : 'var(--text-primary)',
                  cursor: 'pointer',
                }}
              >
                {navCalculatorLabel}
              </button>
              {sectionLinks.map((nav) => (
                <button
                  key={nav.id}
                  type="button"
                  onClick={() => onJumpToSection(nav.id)}
                  style={{
                    border: '1px solid var(--border)',
                    background: 'var(--bg-subtle)',
                    textAlign: 'center',
                    padding: '10px 12px',
                    borderRadius: '12px',
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    cursor: 'pointer',
                  }}
                >
                  {nav.mobileLabel}
                </button>
              ))}
            </div>

            {/* Calculator Modules 2x2 Grid (Centered) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span className="elite-menu__eyebrow">{menuCopy.badge}</span>
              <div className="elite-mobile-modules-grid">
                {menuCopy.items.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    className="elite-mobile-module-card"
                    onClick={() => onOpenCalculator(item.options)}
                  >
                    <span className={`elite-menu__icon elite-menu__icon--${item.tone}`} aria-hidden="true">
                      {renderMenuIcon(item.tone)}
                    </span>
                    <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.25 }}>
                      {item.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick CTC Presets (Centered) */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', paddingTop: '10px', borderTop: '1px solid var(--border-subtle)' }}>
              <span className="elite-menu__eyebrow">{menuCopy.quickLabel}</span>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
                {QUICK_MENU_PRESETS.map((preset) => (
                  <button
                    key={preset.ctc}
                    type="button"
                    className="elite-menu__track"
                    onClick={() => onOpenCalculator({ ctc: preset.ctc, fy, regimeMode: 'new' })}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Share CTA + Quick Theme/Lang Row */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
              <button
                type="button"
                className="elite-cta-btn"
                onClick={() => {
                  onToggleMobileMenu();
                  onOpenShare();
                }}
                style={{
                  width: '100%',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  border: 'none',
                  borderRadius: '999px',
                  padding: '11px 16px',
                  background: 'linear-gradient(135deg, var(--xv-brand) 0%, var(--xv-brand-hover) 100%)',
                  color: '#ffffff',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-brand)',
                }}
              >
                <Share2 size={15} />
                <span>{lang === 'en' ? 'Share & Export Calculation' : 'गणना शेयर और एक्सपोर्ट करें'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
