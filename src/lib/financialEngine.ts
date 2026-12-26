import type {
  AmortizationRow,
  EmiTenure,
  ModelChoice,
  ModelFinancialBreakdown,
  PaymentMode,
} from '../types/analyzer.ts';

const GST_RATE = 0.18;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimalFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatINR(value: number): string {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return inrFormatter.format(safe);
}

export function formatINRPrecise(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return inrDecimalFormatter.format(safe);
}

export interface FinancialCalcParams {
  model: ModelChoice;
  basePrice: number;
  instantDiscount: number;
  exchangeValue: number;
  paymentMode: PaymentMode;
  emiMonths: EmiTenure;
  annualInterestRate: number;
  processingFee: number;
}

/**
 * Pure deterministic Indian "No-Cost" EMI reducing-balance calculator.
 *
 * How Indian banks (HDFC, ICICI, Axis, SBI Card) bill a No-Cost EMI:
 * 1. Merchant gives an upfront discount equal to the total interest component
 *    so that monthly Base EMI * tenure = Net Listed Price (C).
 * 2. The bank converts a lower principal P into a reducing-balance loan such that
 *    EMI(P, r, n) = C / n.
 * 3. Every billing cycle, 18% GST is charged on that month's interest component,
 *    plus a one-time processing fee and 18% GST on the processing fee.
 */
export function calculateModelFinancials(
  params: FinancialCalcParams
): ModelFinancialBreakdown {
  const basePrice = Math.max(0, Number(params.basePrice) || 0);
  const instantDiscount = Math.max(0, Number(params.instantDiscount) || 0);
  const exchangeValue = Math.max(0, Number(params.exchangeValue) || 0);
  const netListedPrice = Math.max(0, basePrice - instantDiscount - exchangeValue);

  if (params.paymentMode === 'full' || netListedPrice === 0) {
    return {
      model: params.model,
      basePrice,
      instantDiscount,
      exchangeValue,
      netListedPrice,
      financedPrincipal: netListedPrice,
      upfrontInterestSubvention: 0,
      processingFee: 0,
      processingFeeGst: 0,
      totalInterestComponent: 0,
      totalGstOnInterest: 0,
      totalHiddenEmiCosts: 0,
      trueEffectiveCost: netListedPrice,
      monthlyBaseEmi: 0,
      monthOneOutflow: netListedPrice,
      averageMonthlyOutflow: 0,
      cashSavingsVsEmi: 0,
      effectiveExtraPct: 0,
      schedule: [],
    };
  }

  const n = params.emiMonths;
  const annualRate = Math.max(0, Number(params.annualInterestRate) || 0);
  const processingFee = Math.max(0, Number(params.processingFee) || 0);
  const processingFeeGst = processingFee * GST_RATE;
  const r = annualRate / 12 / 100;
  const baseEmi = netListedPrice / n;

  // Compute discounted principal P where EMI(P, r, n) = netListedPrice / n
  let financedPrincipal = netListedPrice;
  if (r > 0) {
    const compound = Math.pow(1 + r, n);
    financedPrincipal = baseEmi * ((compound - 1) / (r * compound));
  }

  const upfrontInterestSubvention = Math.max(0, netListedPrice - financedPrincipal);

  let balance = financedPrincipal;
  let totalInterestComponent = 0;
  let totalGstOnInterest = 0;
  const schedule: AmortizationRow[] = [];

  for (let month = 1; month <= n; month++) {
    const openingBalance = balance;
    const interestComponent = r > 0 ? openingBalance * r : 0;
    const isLast = month === n;
    const principalComponent = isLast
      ? openingBalance
      : Math.max(0, baseEmi - interestComponent);
    const actualBaseEmi = isLast ? principalComponent + interestComponent : baseEmi;
    const gstOnInterest = interestComponent * GST_RATE;
    const feeThisMonth = month === 1 ? processingFee : 0;
    const feeGstThisMonth = month === 1 ? processingFeeGst : 0;
    const totalMonthlyOutflow =
      actualBaseEmi + gstOnInterest + feeThisMonth + feeGstThisMonth;
    const closingBalance = Math.max(0, openingBalance - principalComponent);

    totalInterestComponent += interestComponent;
    totalGstOnInterest += gstOnInterest;

    schedule.push({
      month,
      openingBalance,
      baseEmi: actualBaseEmi,
      principalComponent,
      interestComponent,
      gstOnInterest,
      processingFeeCharge: feeThisMonth,
      processingFeeGst: feeGstThisMonth,
      totalMonthlyOutflow,
      closingBalance,
    });

    balance = closingBalance;
  }

  const totalHiddenEmiCosts = processingFee + processingFeeGst + totalGstOnInterest;
  const trueEffectiveCost = netListedPrice + totalHiddenEmiCosts;
  const monthOneOutflow = schedule[0]?.totalMonthlyOutflow ?? 0;
  const averageMonthlyOutflow = trueEffectiveCost / n;
  const effectiveExtraPct =
    netListedPrice > 0 ? (totalHiddenEmiCosts / netListedPrice) * 100 : 0;

  return {
    model: params.model,
    basePrice,
    instantDiscount,
    exchangeValue,
    netListedPrice,
    financedPrincipal,
    upfrontInterestSubvention,
    processingFee,
    processingFeeGst,
    totalInterestComponent,
    totalGstOnInterest,
    totalHiddenEmiCosts,
    trueEffectiveCost,
    monthlyBaseEmi: baseEmi,
    monthOneOutflow,
    averageMonthlyOutflow,
    cashSavingsVsEmi: totalHiddenEmiCosts,
    effectiveExtraPct,
    schedule,
  };
}
