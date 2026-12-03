import { Search, X } from 'lucide-react';
import { useState } from 'react';
import type { FinancialYear } from '../lib/taxEngine';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPreset: (ctc: number, fy?: FinancialYear) => void;
  onJumpToSection: (sectionId: string) => void;
}

const SEARCH_ITEMS = [
  { title: '₹12.75L Zero Tax Preset (FY 2026-27)', category: 'Preset', ctc: 12_75_000, fy: '2026-27' as FinancialYear },
  { title: '₹7.75L Zero Tax Preset (FY 2024-25)', category: 'Preset', ctc: 7_75_000, fy: '2024-25' as FinancialYear },
  { title: '₹15L CTC Calculation', category: 'Preset', ctc: 15_00_000 },
  { title: '₹20L CTC Calculation', category: 'Preset', ctc: 20_00_000 },
  { title: '₹30L CTC Calculation', category: 'Preset', ctc: 30_00_000 },
  { title: '₹50L CTC Calculation', category: 'Preset', ctc: 50_00_000 },
  { title: 'Tax Slabs Table (FY 2026-27)', category: 'Section', sectionId: 'slab-table' },
  { title: 'Worked Examples (₹12.75L, ₹12.85L Marginal Relief, ₹15L)', category: 'Section', sectionId: 'worked-examples' },
  { title: 'New Regime Tax Formula & Section 288A/288B', category: 'Section', sectionId: 'tax-formula' },
  { title: 'New Tax Regime FAQs', category: 'Section', sectionId: 'faqs' },
];

export function SearchModal({ isOpen, onClose, onSelectPreset, onJumpToSection }: SearchModalProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const filtered = SEARCH_ITEMS.filter((item) =>
    item.title.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick search"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgb(15 23 42 / 0.5)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: '72px 16px 16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          background: '#ffffff',
          borderRadius: '16px',
          boxShadow: '0 24px 48px -12px rgb(15 23 42 / 0.25)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 16px',
            borderBottom: '1px solid #e2e8f0',
          }}
        >
          <Search size={18} color="#64748b" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search presets (12.75L, 20L), tax slabs, formula, FAQs..."
            style={{
              flex: 1,
              border: 'none',
              outline: 'none',
              fontSize: '14px',
              color: '#0f172a',
            }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#64748b' }}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ maxHeight: '340px', overflowY: 'auto', padding: '8px' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', fontSize: '13px', color: '#64748b' }}>
              No matching presets or sections found.
            </div>
          ) : (
            filtered.map((item) => (
              <button
                key={item.title}
                type="button"
                onClick={() => {
                  if (item.ctc !== undefined) {
                    onSelectPreset(item.ctc, item.fy);
                  } else if (item.sectionId) {
                    onJumpToSection(item.sectionId);
                  }
                  onClose();
                }}
                style={{
                  width: '100%',
                  textAlign: 'left',
                  border: 'none',
                  background: 'transparent',
                  padding: '10px 12px',
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: '#0f172a',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <span style={{ fontWeight: 500 }}>{item.title}</span>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 600,
                    padding: '2px 8px',
                    borderRadius: '999px',
                    background: item.category === 'Preset' ? '#eff6ff' : '#f1f5f9',
                    color: item.category === 'Preset' ? '#2563eb' : '#475569',
                  }}
                >
                  {item.category}
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
