# Income Tax Calculator (FY 2026-27 / AY 2027-28) — New & Old Regimes

Interactive Indian Income Tax & In-Hand Salary Calculator combining the instant CTC breakdown of `fincalculator.in` with full **Old vs New Regime Comparison**, **Resident & NRI support**, **Age-Group Slabs**, **Multi-Source Income**, and **Chapter VI-A Deductions**.

## Features

- **3 Regime Modes**: **New Regime** (Zero Tax up to ₹12.75L), **Compare Both (Recommended)** side-by-side comparison, and **Old Regime**.
- **Multi-FY Support**: Switch between **FY 2026-27 (AY 2027-28)**, **FY 2025-26 (AY 2026-27)**, and **FY 2024-25 (AY 2025-26)**.
- **Resident & NRI + Age Groups**: Supports Resident vs NRI (Sec 87A & basic exemption rules), Below 60, Senior (60–80, ₹3L Old Regime nil slab), and Super Senior (80+, ₹5L Old Regime nil slab), plus Salaried / Self-employed / Business / Freelancer.
- **Complete Indian Tax Rules**:
  - 7-tier New Regime slabs (0%–30%) & Old Regime slabs
  - Section 87A Rebate (up to ₹60,000 New / ₹12,500 Old for Residents) & Marginal Relief
  - Surcharge tiers (10%, 15%, 25% capped in New; up to 37% in Old) with marginal relief
  - 4% Health & Education Cess + Section 288A/288B nearest-₹10 rounding
  - Employer NPS Section 80CCD(2) (14% New / 10% Old cap) + Employee/Employer PF, Gratuity & Professional Tax
  - Additional income sources (Rental u/s 24a, Savings/FD Interest, Freelance/Business, and Crypto/VDA at flat 30% u/s 115BBH)
  - Old Regime deductions (`80C`, `80D`, `HRA`, `LTA`, `Sec 24b` Home Loan Interest, `80CCD-1B`, `80E`, `80G`, `80TTA/80TTB`)
- **Comparison Guides & Reference Tables**: Side-by-side Slab Rates, Deductions Matrix, Salary-Wise Savings table, Ms. Riya worked example, Surcharge comparison, and FAQs.
- **Share & Export**: Pre-filled URL query state, WhatsApp sharing, downloadable PNG summary card, and clean A4 print/PDF layout.

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Type-check and build production bundle (`dist/`)
- `npm test` — Run Vitest unit test suite for the tax engine

## GitHub Pages Deployment

This repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml` configured for Vite (`base: './'`):

1. Push the `main` branch to GitHub.
2. In your GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The workflow automatically runs tests, builds `dist/`, and deploys on every push to `main`.
