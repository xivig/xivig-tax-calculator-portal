# New Tax Regime Calculator (FY 2026-27 / AY 2027-28)

Interactive Indian Income Tax & In-Hand Salary Calculator modeled after [fincalculator.in/new-regime-income-tax-calculator/2026-27](https://fincalculator.in/new-regime-income-tax-calculator/2026-27), built with React, TypeScript, and Vite.

## Features

- **Multi-FY Support**: Switch between **FY 2026-27 (AY 2027-28)**, **FY 2025-26 (AY 2026-27)**, and **FY 2024-25 (AY 2025-26)**.
- **Zero Tax up to ₹12.75L**: Automatic ₹75,000 Standard Deduction + Section 87A rebate (up to ₹60,000 on taxable income ≤ ₹12,00,000).
- **Complete Indian Tax Rules**:
  - Updated 7-tier New Regime tax slabs (0%, 5%, 10%, 15%, 20%, 25%, 30%)
  - Section 87A Marginal Relief just above ₹12,00,000
  - Surcharge tiers (10%, 15%, 25%) with surcharge marginal relief
  - 4% Health & Education Cess + Section 288A/288B nearest-₹10 rounding
  - Employer NPS Section 80CCD(2) deduction with 14% of Basic Salary cap & validation warning
- **CTC & Take-Home Breakdown**: Paired numeric + slider inputs for Annual CTC, Employer NPS, Employee PF, Employer PF, Gratuity, and Professional Tax, plus an interactive SVG Donut Chart.
- **Share & Export**: Pre-filled URL query state, WhatsApp sharing, downloadable PNG summary card, and clean A4 print/PDF layout.
- **Bilingual & Quick Search**: English / हिन्दी toggle and `Ctrl + K` (`⌘K`) quick search modal.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Type-check and build production bundle (`dist/`)
- `npm test` — Run Vitest unit test suite for the tax engine
