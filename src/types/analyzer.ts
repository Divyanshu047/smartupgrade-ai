export type BatteryAnxietyLevel = 'Low' | 'Medium' | 'High';
export type PaymentMode = 'full' | 'emi';
export type EmiTenure = 3 | 6 | 9 | 12;
export type ModelChoice = 'iQOO 16' | 'iQOO 16s';

export interface UsageProfile {
  gamingHoursPerDay: number; // 0-6
  commuteBatteryAnxiety: BatteryAnxietyLevel;
  codingMultitaskingPriority: number; // 1-5
  cameraPriority: number; // 1-5
}

export interface OfferInputs {
  iqoo16BasePrice: number;
  iqoo16sBasePrice: number;
  exchangePhoneId: string;
  exchangeValue: number;
  instantDiscount: number;
  paymentMode: PaymentMode;
  emiMonths: EmiTenure;
  annualInterestRate: number;
  processingFee: number;
  finePrintText: string;
}

export interface UploadedBannerImage {
  name: string;
  mimeType: string;
  base64Data: string;
  previewUrl: string;
}

export interface AmortizationRow {
  month: number;
  openingBalance: number;
  baseEmi: number;
  principalComponent: number;
  interestComponent: number;
  gstOnInterest: number;
  processingFeeCharge: number;
  processingFeeGst: number;
  totalMonthlyOutflow: number;
  closingBalance: number;
}

export interface ModelFinancialBreakdown {
  model: ModelChoice;
  basePrice: number;
  instantDiscount: number;
  exchangeValue: number;
  netListedPrice: number;
  financedPrincipal: number;
  upfrontInterestSubvention: number;
  processingFee: number;
  processingFeeGst: number;
  totalInterestComponent: number;
  totalGstOnInterest: number;
  totalHiddenEmiCosts: number;
  trueEffectiveCost: number;
  monthlyBaseEmi: number;
  monthOneOutflow: number;
  averageMonthlyOutflow: number;
  cashSavingsVsEmi: number;
  effectiveExtraPct: number;
  schedule: AmortizationRow[];
}

export interface AnalysisResult {
  recommended_model: ModelChoice;
  fit_score_iqoo16: number;
  fit_score_iqoo16s: number;
  key_reason: string;
  fine_print_warnings: string[];
  student_verdict: string;
}

export interface AnalysisApiResponse {
  result: AnalysisResult;
  source: 'gemini' | 'fallback';
  fallbackNotice?: string;
}

export interface StudentPreset {
  id: string;
  label: string;
  shortTag: string;
  summary: string;
  usage: UsageProfile;
  offer: OfferInputs;
}

export interface ExchangeDeviceOption {
  id: string;
  label: string;
  estimatedValue: number;
}
