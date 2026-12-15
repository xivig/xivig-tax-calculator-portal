import { useState } from 'react';
import { formatINR, formatINRCompact, formatPercent } from '../lib/formatters';

interface Segment {
  key: 'inHand' | 'retirement' | 'tax';
  label: string;
  shortLabel: string;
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
  compact?: boolean;
  centerTitle?: string;
}

export function DonutChart({
  ctc,
  inHandYearly,
  retirementAndPt,
  totalTax,
  inHandPercent,
  retirementPercent,
  taxPercent,
  compact = false,
  centerTitle = 'Annual CTC',
}: DonutChartProps) {
  const [hovered, setHovered] = useState<Segment['key'] | null>(null);

  const segments: Segment[] = [
    {
      key: 'inHand',
      label: 'In-Hand Salary',
      shortLabel: 'In-Hand',
      value: inHandYearly,
      percent: inHandPercent,
      color: '#10b981',
    },
    {
      key: 'retirement',
      label: 'PF, Gratuity, NPS & PT',
      shortLabel: 'Retirals & PT',
      value: retirementAndPt,
      percent: retirementPercent,
      color: '#3b82f6',
    },
    {
      key: 'tax',
      label: 'Total Income Tax',
      shortLabel: 'Income Tax',
      value: totalTax,
      percent: taxPercent,
      color: '#ef4444',
    },
  ];

  const size = compact ? 168 : 220;
  const center = size / 2;
  const radius = compact ? 58 : 74;
  const strokeWidth = compact ? 22 : 28;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const activeSegment = segments.find((s) => s.key === hovered);

  return (
    <div
      className={compact ? 'donut-grid-compact' : undefined}
      style={
        compact
          ? undefined
          : {
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '24px',
              alignItems: 'center',
            }
      }
    >
      <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label="CTC and Take-Home Salary Distribution Chart"
        >
          <circle
            cx={center}
            cy={center}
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
                  cx={center}
                  cy={center}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  transform={`rotate(-90 ${center} ${center})`}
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
            padding: compact ? '0 36px' : '0 44px',
          }}
        >
          <span
            style={{
              fontSize: compact ? '9.5px' : '11px',
              fontWeight: 700,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              lineHeight: 1.2,
              maxWidth: compact ? '84px' : '120px',
            }}
          >
            {activeSegment ? (compact ? activeSegment.shortLabel : activeSegment.label) : centerTitle}
          </span>
          <span className="tabular-nums" style={{ fontSize: compact ? '15.5px' : '18px', fontWeight: 800, color: 'var(--text-primary)', marginTop: '2px' }}>
            {activeSegment ? formatINRCompact(activeSegment.value) : formatINRCompact(ctc)}
          </span>
          {activeSegment && (
            <span className="tabular-nums" style={{ fontSize: '11.5px', fontWeight: 600, color: activeSegment.color }}>
              {formatPercent(activeSegment.percent, 1)}
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? '8px' : '12px', minWidth: 0 }}>
        {segments.map((seg) => (
          <div
            key={seg.key}
            onMouseEnter={() => setHovered(seg.key)}
            onMouseLeave={() => setHovered(null)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              padding: compact ? '9px 11px' : '12px 14px',
              borderRadius: '12px',
              background: hovered === seg.key ? 'var(--bg-subtle)' : 'var(--bg-card)',
              border: `1px solid ${hovered === seg.key ? seg.color : 'var(--border)'}`,
              transition: 'border-color 0.15s ease, background 0.15s ease',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '9px', minWidth: 0 }}>
              <span
                style={{
                  width: '10px',
                  height: '10px',
                  borderRadius: '999px',
                  backgroundColor: seg.color,
                  flexShrink: 0,
                }}
              />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: compact ? '13px' : '14px', fontWeight: 600, color: 'var(--text-primary)' }}>{seg.label}</div>
                <div className="tabular-nums" style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  {formatPercent(seg.percent, 1)} of income
                </div>
              </div>
            </div>
            <div className="tabular-nums" style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: compact ? '13.5px' : '15px', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatINRCompact(seg.value)}
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{formatINR(seg.value)}/yr</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
