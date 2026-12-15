import { ArrowUp, ShieldCheck } from 'lucide-react';
import xivigLogo from '../assets/logo.png';
import { FY_CONFIGS, type FinancialYear, type RegimeMode } from '../lib/taxEngine';
import type { Language } from '../lib/translations';

type InputTab = 'salary' | 'income' | 'deductions';

interface FooterProps {
  lang: Language;
  fy: FinancialYear;
  brand: string;
  onOpenHome: () => void;
  onOpenCalculator: (options?: {
    fy?: FinancialYear;
    regimeMode?: RegimeMode;
    tab?: InputTab;
    sectionId?: string;
  }) => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenShare: () => void;
  onSelectFy: (fy: FinancialYear) => void;
}

const FOOTER_COPY = {
  en: {
    tagline:
      'Interactive Indian Income Tax & In-Hand Salary Portal for Resident and NRI taxpayers — covering New & Old Regimes, Section 87A rebate, marginal relief, surcharge, and Chapter VI-A deductions.',
    privacyBadge: '100% Client-Side • Zero Data Stored',
    colPortal: 'Portal',
    colModules: 'Tax Modules',
    colGuides: 'Guides & Slabs',
    colYears: 'Financial Years',
    home: 'Home Overview',
    calculator: 'Tax Calculator',
    compare: 'Compare Old vs New',
    share: 'Share & Export Summary',
    modSalary: 'Salary & CTC Breakdown',
    modProfile: 'Resident, NRI & Age Slabs',
    modIncome: 'Rental, Interest & Crypto',
    modDeductions: 'Old Regime Deductions',
    guideSlabs: 'Income Tax Slabs',
    guideCompare: 'Old vs New Guide',
    guideExamples: 'Worked Examples',
    guideFormula: 'Tax Formula (Sec 288B)',
    guideFaqs: 'FAQs',
    copyright: 'XivCalculator • Income Tax Portal (Old & New Regime).',
    disclaimer:
      'Disclaimer: For informational & tax-planning purposes. Consult a CA for complex filings or DTAA claims.',
    backToTop: 'Top',
  },
  hi: {
    tagline:
      'निवासी और NRI करदाताओं के लिए भारतीय आयकर और इन-हैंड सैलरी पोर्टल — न्यू और ओल्ड रिजीम, Sec 87A छूट, मार्जिनल रिलीफ, सरचार्ज और Chapter VI-A कटौतियों के साथ।',
    privacyBadge: '100% क्लाइंट-साइड • कोई डेटा सेव नहीं',
    colPortal: 'पोर्टल',
    colModules: 'टैक्स मॉड्यूल',
    colGuides: 'गाइड और स्लैब',
    colYears: 'वित्तीय वर्ष',
    home: 'होम ओवरव्यू',
    calculator: 'टैक्स कैलकुलेटर',
    compare: 'ओल्ड बनाम न्यू तुलना',
    share: 'शेयर और एक्सपोर्ट',
    modSalary: 'सैलरी और CTC विवरण',
    modProfile: 'निवासी, NRI और आयु स्लैब',
    modIncome: 'रेंटल, ब्याज और क्रिप्टो',
    modDeductions: 'ओल्ड रिजीम कटौतियां',
    guideSlabs: 'आयकर स्लैब',
    guideCompare: 'ओल्ड बनाम न्यू गाइड',
    guideExamples: 'उदाहरण',
    guideFormula: 'टैक्स फॉर्मूला (Sec 288B)',
    guideFaqs: 'अक्सर पूछे जाने वाले प्रश्न',
    copyright: 'XivCalculator • आयकर पोर्टल (ओल्ड और न्यू रिजीम)।',
    disclaimer:
      'अस्वीकरण: यह केवल सूचना और टैक्स प्लानिंग के लिए है। जटिल रिटर्न या DTAA के लिए CA से सलाह लें।',
    backToTop: 'ऊपर',
  },
} as const;

export function Footer({
  lang,
  fy,
  brand,
  onOpenHome,
  onOpenCalculator,
  onJumpToSection,
  onOpenShare,
  onSelectFy,
}: FooterProps) {
  const copy = FOOTER_COPY[lang];

  return (
    <footer className="no-print portal-footer">
      <div className="container">
        <div className="portal-footer-grid">
          {/* Brand Column */}
          <div className="portal-footer-brand" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <a
              href="#top"
              className="portal-footer-brand-link"
              onClick={(e) => {
                e.preventDefault();
                onOpenHome();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                textDecoration: 'none',
                color: 'var(--footer-text)',
                fontWeight: 800,
                fontSize: '18px',
                letterSpacing: '-0.02em',
                alignSelf: 'flex-start',
              }}
            >
              <img
                src={xivigLogo}
                alt={brand}
                width={34}
                height={34}
                style={{
                  width: '34px',
                  height: '34px',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 2px 8px rgba(64, 89, 232, 0.4))',
                }}
              />
              <span>{brand}</span>
              <span
                style={{
                  fontSize: '11px',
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

            <p style={{ margin: 0, color: 'var(--footer-muted)', lineHeight: 1.6, maxWidth: '360px', fontSize: '13px' }}>
              {copy.tagline}
            </p>

            <div
              className="portal-footer-privacy"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                alignSelf: 'flex-start',
                padding: '6px 12px',
                borderRadius: '999px',
                background: 'var(--emerald-soft)',
                border: '1px solid var(--emerald-border)',
                color: 'var(--emerald-text)',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              <ShieldCheck size={14} />
              <span>{copy.privacyBadge}</span>
            </div>
          </div>

          {/* Portal Links */}
          <div>
            <h3 className="portal-footer-heading">{copy.colPortal}</h3>
            <ul className="portal-footer-list">
              <li>
                <button type="button" className="portal-footer-link" onClick={onOpenHome}>
                  {copy.home}
                </button>
              </li>
              <li>
                <button type="button" className="portal-footer-link" onClick={() => onOpenCalculator()}>
                  {copy.calculator}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onOpenCalculator({ regimeMode: 'compare' })}
                >
                  {copy.compare}
                </button>
              </li>
              <li>
                <button type="button" className="portal-footer-link" onClick={onOpenShare}>
                  {copy.share}
                </button>
              </li>
            </ul>
          </div>

          {/* Tax Modules */}
          <div>
            <h3 className="portal-footer-heading">{copy.colModules}</h3>
            <ul className="portal-footer-list">
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onOpenCalculator({ tab: 'salary' })}
                >
                  {copy.modSalary}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onOpenCalculator({ tab: 'income' })}
                >
                  {copy.modProfile}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onOpenCalculator({ tab: 'income' })}
                >
                  {copy.modIncome}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onOpenCalculator({ regimeMode: 'compare', tab: 'deductions' })}
                >
                  {copy.modDeductions}
                </button>
              </li>
            </ul>
          </div>

          {/* Guides & Slabs */}
          <div>
            <h3 className="portal-footer-heading">{copy.colGuides}</h3>
            <ul className="portal-footer-list">
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onJumpToSection('slab-table')}
                >
                  {copy.guideSlabs}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onJumpToSection('regime-comparison-guide')}
                >
                  {copy.guideCompare}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onJumpToSection('worked-examples')}
                >
                  {copy.guideExamples}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onJumpToSection('tax-formula')}
                >
                  {copy.guideFormula}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="portal-footer-link"
                  onClick={() => onJumpToSection('faqs')}
                >
                  {copy.guideFaqs}
                </button>
              </li>
            </ul>
          </div>

          {/* Financial Years */}
          <div>
            <h3 className="portal-footer-heading">{copy.colYears}</h3>
            <ul className="portal-footer-list">
              {(['2026-27', '2025-26', '2024-25'] as FinancialYear[]).map((fyKey) => {
                const isSelected = fy === fyKey;
                return (
                  <li key={fyKey}>
                    <button
                      type="button"
                      className="portal-footer-link"
                      onClick={() => {
                        onSelectFy(fyKey);
                        onOpenCalculator({ fy: fyKey });
                      }}
                      style={{
                        color: isSelected ? 'var(--xv-brand)' : undefined,
                        fontWeight: isSelected ? 700 : undefined,
                      }}
                    >
                      <span>{FY_CONFIGS[fyKey].label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Back to Top Bar */}
        <div
          style={{
            marginTop: '32px',
            paddingTop: '20px',
            borderTop: '1px solid var(--footer-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '12.5px',
            color: 'var(--footer-muted)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <div style={{ color: 'var(--footer-text)', fontWeight: 600 }}>
              &copy; {new Date().getFullYear()} {copy.copyright}
            </div>
            <div>{copy.disclaimer}</div>
          </div>

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              border: '1px solid var(--border-strong)',
              borderRadius: '999px',
              padding: '7px 14px',
              fontSize: '12.5px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <ArrowUp size={14} />
            <span>{copy.backToTop}</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
