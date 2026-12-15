import { useState } from 'react';
import { formatINR, formatINRCompact, formatPercent } from '../lib/formatters';

interface Segment {
  key: 'inHand' | 'retirement' | 'tax';
  label: string;
  value: number;
  percent: number;
  color: string;
}

interface DonutChartProps {
  ctc: number;
  inHandYearly: number;
  retirementAndPt: number;
  totalTax: number;
  inHandPercent: number;
  retirementPercent: number;
  taxPercent: number;
}

export function DonutChart({
  ctc,
  inHandYearly,
  retirementAndPt,
  totalTax,
  inHandPercent,
  retirementPercent,
  taxPercent,
}: DonutChartProps) {
  const [hovered, setHovered] = useState<Segment['key'] | null>(null);

  const segments: Segment[] = [
    {
      key: 'inHand',
      label: 'In-Hand Salary',
      value: inHandYearly,
      percent: inHandPercent,
      color: '#10b981',
    },
    {
      key: 'retirement',
      label: 'PF, Gratuity, NPS & PT',
      value: retirementAndPt,
      percent: retirementPercent,
      color: '#3b82f6',
    },
    {
      key: 'tax',
      label: 'Total Income Tax',
      value: totalTax,
      percent: taxPercent,
      color: '#ef4444',
    },
  ];

  const radius = 74;
  const strokeWidth = 28;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const activeSegment = segments.find((s) => s.key === hovered);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '24px',
        alignItems: 'center',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
        <svg
          width="220"
          height="220"
          viewBox="0 0 220 220"
          role="img"
          aria-label="CTC and Take-Home Salary Distribution Chart"
        >
          <circle
            cx="110"
            cy="110"
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />
          {ctc > 0 &&
            segments.map((seg) => {
              if (seg.value <= 0) return null;
              const dashLength = (seg.percent / 100) * circumference;
              const dashOffset = -((cumulativePercent / 100) * circumference);
              cumulativePercent += seg.percent;
              const isHovered = hovered === seg.key;
              return (
                <circle
                  key={seg.key}
                  cx="110"
                  cy="110"
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? strokeWidth + 5 : strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 110 110)"
                  style={{
                    transition: 'stroke-width 0.15s ease, opacity 0.15s ease',
                    opacity: hovered && !isHovered ? 0.55 : 1,
                    cursor: 'pointer',
                  }}
                  onMouseEnter={() => setHovered(seg.key)}
                  onMouseLeave={() => setHovered(null)}
                />
              );
            })}
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none',
            textAlign: 'center',
            padding: '0 44px',
          }}
        >
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
            {activeSegment ? activeSegment.label : 'Annual CTC'}
          </span>
          <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
            {activeSegment ? formatINRCompact(activeSegment.value) : formatINRCompact(ctc)}
          </span>
          {activeSegment && (
            <span style={{ fontSize: '12px', fontWeight: 600, color: activeSegment.color }}>
              {formatPercent(activeSegment.percent, 1)}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {segments.map((seg) => (
          <div
            key={seg.key}
            onMouseEnter={() => setHovered(seg.key)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              borderRadius: '12px',
              background: hovered === seg.key ? 'var(--bg-subtle)' : 'var(--bg-card)',
              border: `1px solid ${hovered === seg.key ? seg.color : 'var(--border)'}`,
              transition: 'border-color 0.15s ease, background 0.15s ease',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '999px',
                  backgroundColor: seg.color,
                  flexShrink: 0,
                }}
              />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{seg.label}</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  {formatPercent(seg.percent, 1)} of CTC
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatINRCompact(seg.value)}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{formatINR(seg.value)}/yr</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
