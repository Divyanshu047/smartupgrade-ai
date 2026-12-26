import type { ExchangeDeviceOption, StudentPreset } from '../types/analyzer.ts';

export const EXCHANGE_DEVICES: ExchangeDeviceOption[] = [
  { id: 'none', label: 'No Exchange (Keep current phone)', estimatedValue: 0 },
  { id: 'iqoo_neo_7', label: 'iQOO Neo 7 (128GB)', estimatedValue: 11500 },
  { id: 'iqoo_z7_pro', label: 'iQOO Z7 Pro (128GB)', estimatedValue: 9500 },
  { id: 'poco_f5', label: 'POCO F5 (256GB)', estimatedValue: 10800 },
  { id: 'oneplus_nord_3', label: 'OnePlus Nord 3 (128GB)', estimatedValue: 12000 },
  { id: 'oneplus_11r', label: 'OnePlus 11R (128GB)', estimatedValue: 16500 },
  { id: 'redmi_note_12_pro', label: 'Redmi Note 12 Pro (128GB)', estimatedValue: 7500 },
  { id: 'samsung_a54', label: 'Samsung Galaxy A54 (128GB)', estimatedValue: 11000 },
  { id: 'realme_gt_2', label: 'Realme GT 2 (128GB)', estimatedValue: 9200 },
  { id: 'custom', label: 'Custom Trade-In Value', estimatedValue: 0 },
];

export const SAMPLE_FINE_PRINT_SNIPPET =
  'Launch Offer T&Cs: Flat ₹4,000 instant bank discount on select credit cards (minimum cart value ₹39,999 after exchange). No-Cost EMI available for 3, 6, and 9 months only; bank levies 18% GST on the monthly interest component and ₹199 + GST processing fee on statement 1. Up to ₹3,000 exchange bonus valid only on phones with zero screen cracks, working fingerprint sensor, and original box/charger; minor frame scuffs deduct ₹1,200–₹2,500 at pickup. Offer cannot be clubbed with student corporate coupon. Valid while launch stocks last.';

export const STUDENT_PRESETS: StudentPreset[] = [
  {
    id: 'bgmi_grinder',
    label: 'BGMI Grinder on a Budget',
    shortTag: 'Heavy Gaming',
    summary: '4.5 hrs/day competitive matches, hostel Wi-Fi, strict pocket-money ceiling',
    usage: {
      gamingHoursPerDay: 4.5,
      commuteBatteryAnxiety: 'High',
      codingMultitaskingPriority: 2,
      cameraPriority: 2,
    },
    offer: {
      iqoo16BasePrice: 59999,
      iqoo16sBasePrice: 44999,
      exchangePhoneId: 'poco_f5',
      exchangeValue: 10800,
      instantDiscount: 4000,
      paymentMode: 'emi',
      emiMonths: 9,
      annualInterestRate: 15,
      processingFee: 199,
      finePrintText: SAMPLE_FINE_PRINT_SNIPPET,
    },
  },
  {
    id: 'metro_coder',
    label: 'Daily Metro Commuter + Coder',
    shortTag: 'Battery + Dev',
    summary: '90-min daily commute, Termux/VS Code docs, Android emulators, balanced budget',
    usage: {
      gamingHoursPerDay: 1.5,
      commuteBatteryAnxiety: 'High',
      codingMultitaskingPriority: 5,
      cameraPriority: 3,
    },
    offer: {
      iqoo16BasePrice: 59999,
      iqoo16sBasePrice: 44999,
      exchangePhoneId: 'iqoo_z7_pro',
      exchangeValue: 9500,
      instantDiscount: 3500,
      paymentMode: 'emi',
      emiMonths: 6,
      annualInterestRate: 15,
      processingFee: 199,
      finePrintText:
        'Student Upgrade Offer: ₹3,500 instant discount on ICICI/HDFC Credit Card EMI (min transaction ₹34,999). 6-month No-Cost EMI carries 15% p.a. reducing interest discount; 18% GST applies on interest each billing cycle plus ₹199 + 18% GST one-time fee. Exchange quote assumes intact AMOLED panel with no burn-in; doorstep partner may revise value downwards on verification.',
    },
  },
  {
    id: 'campus_creator',
    label: 'Content & Campus Creator',
    shortTag: 'Camera + Edit',
    summary: '4K60 fest reels, CapCut/Lightroom exports, weekend shoots, willing to stretch',
    usage: {
      gamingHoursPerDay: 2,
      commuteBatteryAnxiety: 'Medium',
      codingMultitaskingPriority: 3,
      cameraPriority: 5,
    },
    offer: {
      iqoo16BasePrice: 59999,
      iqoo16sBasePrice: 44999,
      exchangePhoneId: 'oneplus_11r',
      exchangeValue: 16500,
      instantDiscount: 5000,
      paymentMode: 'emi',
      emiMonths: 12,
      annualInterestRate: 15.5,
      processingFee: 249,
      finePrintText:
        'Creator Launch Bundle: ₹5,000 instant card discount + ₹2,000 bonus exchange strictly for flagship devices above ₹15,000 trade-in value. 12-month EMI is NOT zero-GST: interest subvention applies before GST, so 18% GST is billed monthly plus ₹249 + GST processing fee. Foreclosure before 6 months attracts a 3% fee on remaining principal.',
    },
  },
];

export const MODEL_HIGHLIGHTS = {
  'iQOO 16': {
    subtitle: 'Flagship gaming & pro optics tier',
    specs: ['Top-tier flagship SoC', 'Pro OIS telephoto camera', 'Vapor chamber cooling', 'Fastest flagship storage'],
  },
  'iQOO 16s': {
    subtitle: 'Value performance & battery sweet spot',
    specs: ['Sub-flagship speed tier', 'All-day high-capacity cell', '120W+ rapid top-up', 'Strong ₹15k price advantage'],
  },
} as const;
