export type Language = 'en' | 'hi';

export const UI_COPY: Record<
  Language,
  {
    brand: string;
    navHome: string;
    navCalculator: string;
    breadcrumbHome: string;
    breadcrumbCategory: string;
    shareBtn: string;
    annualCtc: string;
    quickPresets: string;
    stdDeductionLabel: string;
    autoApplied: string;
    monthlyEmpNps: string;
    pfGratuityGroup: string;
    basicSalaryLabel: string;
    employeePf: string;
    employerPf: string;
    gratuity: string;
    professionalTax: string;
    totalTaxPayable: string;
    zeroTaxBadge: string;
    inHandMonthly: string;
    inHandYearly: string;
    taxableIncome: string;
    standardDeduction: string;
    empNpsDeduction: string;
    calcSummaryTitle: string;
    slabBreakdownTitle: string;
    distributionTitle: string;
    workedExamplesTitle: string;
    formulaTitle: string;
    slabTableTitle: string;
    faqTitle: string;
  }
> = {
  en: {
    brand: 'XivCalculator',
    navHome: 'Home',
    navCalculator: 'Calculator',
    breadcrumbHome: 'Home',
    breadcrumbCategory: 'Tax & Salary',
    shareBtn: 'Share Calculation',
    annualCtc: 'Annual CTC (₹)',
    quickPresets: 'Quick CTC Presets',
    stdDeductionLabel: 'Standard Deduction',
    autoApplied: 'Auto-Applied',
    monthlyEmpNps: 'Monthly Employer NPS Contribution (₹)',
    pfGratuityGroup: 'PF, gratuity & professional tax (yearly)',
    basicSalaryLabel: 'Basic Salary (50% of CTC)',
    employeePf: 'Employee PF, your share (yearly)',
    employerPf: "Employer PF, company's share (yearly)",
    gratuity: 'Gratuity (yearly)',
    professionalTax: 'Professional Tax (yearly)',
    totalTaxPayable: 'TOTAL INCOME TAX PAYABLE',
    zeroTaxBadge: 'Zero Tax (Sec 87A)',
    inHandMonthly: 'In-Hand (Monthly, after PF, PT & tax)',
    inHandYearly: 'In-Hand Salary (Yearly)',
    taxableIncome: 'Taxable Income',
    standardDeduction: 'Standard Deduction',
    empNpsDeduction: 'Employer NPS Deduction (Sec 80CCD-2)',
    calcSummaryTitle: 'New Regime Tax Calculation Summary',
    slabBreakdownTitle: 'Slab-wise Tax Breakdown',
    distributionTitle: 'CTC & Take-Home Salary Distribution',
    workedExamplesTitle: 'How to calculate income tax on salary: worked examples',
    formulaTitle: 'New regime tax formula, with your numbers',
    slabTableTitle: 'New Tax Regime Slabs',
    faqTitle: 'New Tax Regime FAQs',
  },
  hi: {
    brand: 'XivCalculator',
    navHome: 'होम',
    navCalculator: 'कैलकुलेटर',
    breadcrumbHome: 'होम',
    breadcrumbCategory: 'टैक्स और सैलरी',
    shareBtn: 'गणना शेयर करें',
    annualCtc: 'वार्षिक CTC (₹)',
    quickPresets: 'त्वरित CTC प्रीसेट',
    stdDeductionLabel: 'स्टैंडर्ड डिडक्शन',
    autoApplied: 'स्वतः लागू',
    monthlyEmpNps: 'मासिक नियोक्ता NPS योगदान (₹)',
    pfGratuityGroup: 'PF, ग्रेच्युटी और प्रोफेशनल टैक्स (वार्षिक)',
    basicSalaryLabel: 'बेसिक सैलरी (CTC का 50%)',
    employeePf: 'कर्मचारी PF, आपका हिस्सा (वार्षिक)',
    employerPf: 'नियोक्ता PF, कंपनी का हिस्सा (वार्षिक)',
    gratuity: 'ग्रेच्युटी (वार्षिक)',
    professionalTax: 'प्रोफेशनल टैक्स (वार्षिक)',
    totalTaxPayable: 'कुल देय आयकर (TAX PAYABLE)',
    zeroTaxBadge: 'शून्य टैक्स (Sec 87A)',
    inHandMonthly: 'इन-हैंड सैलरी (मासिक, PF, PT और टैक्स के बाद)',
    inHandYearly: 'इन-हैंड सैलरी (वार्षिक)',
    taxableIncome: 'कर योग्य आय (Taxable Income)',
    standardDeduction: 'स्टैंडर्ड डिडक्शन',
    empNpsDeduction: 'नियोक्ता NPS कटौती (Sec 80CCD-2)',
    calcSummaryTitle: 'न्यू टैक्स रिजीम गणना सारांश',
    slabBreakdownTitle: 'स्लैब-वार टैक्स विवरण',
    distributionTitle: 'CTC और टेक-होम सैलरी वितरण',
    workedExamplesTitle: 'सैलरी पर आयकर की गणना कैसे करें: उदाहरण',
    formulaTitle: 'न्यू रिजीम टैक्स फॉर्मूला (आपके नंबरों के साथ)',
    slabTableTitle: 'न्यू टैक्स रिजीम स्लैब',
    faqTitle: 'न्यू टैक्स रिजीम अक्सर पूछे जाने वाले प्रश्न (FAQs)',
  },
};
