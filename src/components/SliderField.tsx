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
          <label htmlFor={id} style={{ fontSize: '14px', fontWeight: 600, color: '#1e293b' }}>
            {label}
          </label>
          {infoText && (
            <button
              type="button"
              onClick={() => setShowInfo((v) => !v)}
              aria-label={`More info about ${label}`}
              style={{
                border: 'none',
                background: showInfo ? '#dbeafe' : '#f1f5f9',
                color: showInfo ? '#2563eb' : '#64748b',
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
            background: '#f8fafc',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            padding: '6px 10px',
            minWidth: '150px',
          }}
        >
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#64748b', marginRight: '6px' }}>₹</span>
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
              color: '#0f172a',
              textAlign: 'right',
            }}
          />
        </div>
      </div>

      {showInfo && infoText && (
        <div
          style={{
            fontSize: '12px',
            color: '#334155',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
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
          background: `linear-gradient(to right, #2563eb 0%, #2563eb ${fillPercent}%, #e2e8f0 ${fillPercent}%, #e2e8f0 100%)`,
        }}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '12px',
          color: '#64748b',
        }}
      >
        <span>{compactBounds ? formatINRCompact(min) : formatINR(min)}</span>
        {helperRight && <span style={{ color: '#475569', fontWeight: 500 }}>{helperRight}</span>}
        <span>{compactBounds ? formatINRCompact(max) : formatINR(max)}</span>
      </div>

      {warningText && (
        <div
          style={{
            fontSize: '12px',
            color: '#92400e',
            background: '#fffbeb',
            border: '1px solid #fde68a',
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
