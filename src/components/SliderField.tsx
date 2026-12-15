import { Info } from 'lucide-react';
import { useState } from 'react';
import { formatINR, formatINRCompact } from '../lib/formatters';

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
  infoText?: string;
  helperRight?: string;
  warningText?: string;
  compactBounds?: boolean;
}

export function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  infoText,
  helperRight,
  warningText,
  compactBounds = false,
}: SliderFieldProps) {
  const [showInfo, setShowInfo] = useState(false);

  const clampedForSlider = Math.min(max, Math.max(min, value));
  const fillPercent = max > min ? ((clampedForSlider - min) / (max - min)) * 100 : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <label htmlFor={id} style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
            {label}
          </label>
          {infoText && (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-label={`More info about ${label}`}
              style={{
                border: 'none',
                background: showInfo ? 'var(--brand-soft)' : 'var(--bg-subtle)',
                color: showInfo ? 'var(--brand-text)' : 'var(--text-muted)',
                width: '20px',
                height: '20px',
                borderRadius: '999px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <Info size={12} />
            </button>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            background: 'var(--bg-input)',
            border: '1px solid var(--border-strong)',
            borderRadius: '10px',
            padding: '6px 10px',
            minWidth: '150px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)', marginRight: '6px' }}>₹</span>
          <input
            id={id}
            type="number"
            className="no-spinners"
            min={min}
            value={value}
            onChange={(e) => {
              const raw = e.target.value;
              if (raw === '') {
                onChange(0);
                return;
              }
              const parsed = Number(raw);
              if (!Number.isNaN(parsed)) {
                onChange(Math.max(0, Math.round(parsed)));
              }
            }}
            style={{
              width: '100%',
              border: 'none',
              background: 'transparent',
              outline: 'none',
              fontSize: '15px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              textAlign: 'right',
            }}
          />
        </div>
      </div>

      {showInfo && infoText && (
        <div
          style={{
            fontSize: '12px',
            color: 'var(--brand-text-strong)',
            background: 'var(--brand-soft)',
            border: '1px solid var(--brand-border)',
            borderRadius: '8px',
            padding: '8px 10px',
          }}
        >
          {infoText}
        </div>
      )}

      <input
        type="range"
        aria-label={`${label} slider`}
        className="fin-slider"
        min={min}
        max={max}
        step={step}
        value={clampedForSlider}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{
          background: `linear-gradient(to right, var(--xv-brand) 0%, var(--xv-brand) ${fillPercent}%, var(--border) ${fillPercent}%, var(--border) 100%)`,
        }}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: 'var(--text-muted)',
        }}
      >
        <span>{compactBounds ? formatINRCompact(min) : formatINR(min)}</span>
        {helperRight && <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{helperRight}</span>}
        <span>{compactBounds ? formatINRCompact(max) : formatINR(max)}</span>
      </div>

      {warningText && (
        <div
          style={{
            fontSize: '12px',
            color: 'var(--amber-text)',
            background: 'var(--amber-soft)',
            border: '1px solid var(--amber-border)',
            borderRadius: '8px',
            padding: '7px 10px',
          }}
        >
          {warningText}
        </div>
      )}
    </div>
  );
}
