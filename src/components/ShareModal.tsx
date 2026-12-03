import { Check, Copy, Download, MessageCircle, Printer, Sparkles, X } from 'lucide-react';
import { useState } from 'react';
import { formatINR, formatINRCompact, formatPercent } from '../lib/formatters';
import type { TaxCalculationResult } from '../lib/taxEngine';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: TaxCalculationResult;
  shareUrl: string;
}

export function ShareModal({ isOpen, onClose, result, shareUrl }: ShareModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const whatsappText = encodeURIComponent(
    `New Tax Regime (${result.fyConfig.label}) Calculation:\n` +
      `• Annual CTC: ${formatINR(result.ctc)}\n` +
      `• Taxable Income: ${formatINR(result.taxableIncome)}\n` +
      `• Total Income Tax: ${formatINR(result.totalTax)} (${formatPercent(result.effectiveTaxRate)})\n` +
      `• Monthly In-Hand: ${formatINR(result.inHandMonthly)}/mo\n` +
      `View breakdown: ${shareUrl}`,
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadCard() {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 1200, 675);

    // Main Card
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(48, 48, 1104, 579, 24);
    ctx.fill();
    ctx.stroke();

    // Header bar
    ctx.fillStyle = '#2563eb';
    ctx.font = '700 26px Inter, sans-serif';
    ctx.fillText('FinCalculator', 92, 110);

    ctx.fillStyle = '#64748b';
    ctx.font = '600 20px Inter, sans-serif';
    ctx.fillText(result.fyConfig.label + ' • New Tax Regime', 92, 148);

    // Big Tax Number
    ctx.fillStyle = '#475569';
    ctx.font = '700 18px Inter, sans-serif';
    ctx.fillText('TOTAL INCOME TAX PAYABLE', 92, 220);

    ctx.fillStyle = result.totalTax === 0 ? '#059669' : '#0f172a';
    ctx.font = '800 68px Inter, sans-serif';
    ctx.fillText(formatINR(result.totalTax), 92, 295);

    ctx.fillStyle = '#475569';
    ctx.font = '500 22px Inter, sans-serif';
    ctx.fillText(
      `Effective Rate: ${formatPercent(result.effectiveTaxRate)}   |   Monthly TDS: ${formatINR(result.monthlyTds)}/mo`,
      92,
      340,
    );

    // 4 Stat boxes
    const boxes = [
      { label: 'Annual CTC', val: formatINR(result.ctc) },
      { label: 'Taxable Income', val: formatINR(result.taxableIncome) },
      { label: 'In-Hand (Monthly)', val: `${formatINR(result.inHandMonthly)}/mo` },
      { label: 'In-Hand (Yearly)', val: formatINRCompact(result.inHandYearly) },
    ];
    boxes.forEach((box, idx) => {
      const x = 92 + idx * 260;
      const y = 395;
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(x, y, 240, 130, 16);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#64748b';
      ctx.font = '600 16px Inter, sans-serif';
      ctx.fillText(box.label, x + 20, y + 44);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 26px Inter, sans-serif';
      ctx.fillText(box.val, x + 20, y + 92);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 16px Inter, sans-serif';
    ctx.fillText('Generated with New Tax Regime Calculator (Sec 87A & ₹75,000 Standard Deduction)', 92, 585);

    const link = document.createElement('a');
    link.download = `tax-summary-${result.fyConfig.fy}-${result.ctc}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share and Export Calculation"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        background: 'rgb(15 23 42 / 0.55)',
        backdropFilter: 'blur(3px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '540px',
          background: '#ffffff',
          borderRadius: '20px',
          padding: '24px',
          boxShadow: '0 24px 48px -12px rgb(15 23 42 / 0.25)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                background: '#eff6ff',
                color: '#2563eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Sparkles size={20} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                Share & Export Calculation
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: '13px', color: '#64748b' }}>
                1-Click WhatsApp, Visual Card or Print PDF
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              border: 'none',
              background: 'transparent',
              color: '#64748b',
              cursor: 'pointer',
              padding: '4px',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginTop: '22px',
          }}
        >
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              background: '#059669',
              color: '#ffffff',
              textDecoration: 'none',
              padding: '12px 14px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: 600,
            }}
          >
            <MessageCircle size={17} />
            Share on WhatsApp
          </a>

          <button
            type="button"
            onClick={handleDownloadCard}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              background: '#2563eb',
              color: '#ffffff',
              border: 'none',
              padding: '12px 14px',
              borderRadius: '12px',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Download size={17} />
            Download Image Card
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            onClose();
            setTimeout(() => window.print(), 100);
          }}
          style={{
            marginTop: '12px',
            width: '100%',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            background: '#f8fafc',
            color: '#0f172a',
            border: '1px solid #e2e8f0',
            padding: '11px 14px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Printer size={17} />
          Print or Save clean A4 PDF
        </button>

        <div style={{ marginTop: '20px' }}>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#334155', marginBottom: '8px' }}>
            Direct Link (with all current inputs pre-filled):
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              readOnly
              value={shareUrl}
              style={{
                flex: 1,
                border: '1px solid #cbd5e1',
                borderRadius: '10px',
                padding: '9px 12px',
                fontSize: '13px',
                color: '#475569',
                background: '#f8fafc',
                outline: 'none',
              }}
            />
            <button
              type="button"
              onClick={handleCopy}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                background: '#0f172a',
                color: '#ffffff',
                border: 'none',
                borderRadius: '10px',
                padding: '9px 16px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
