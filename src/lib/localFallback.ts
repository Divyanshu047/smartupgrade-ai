import type {
  AnalysisResult,
  ModelChoice,
  ModelFinancialBreakdown,
  OfferInputs,
  UsageProfile,
} from '../types/analyzer.ts';
import { formatINR } from './financialEngine.ts';

export function computeLocalFitScores(
  usage: UsageProfile,
  iqoo16: ModelFinancialBreakdown,
  iqoo16s: ModelFinancialBreakdown
): { score16: number; score16s: number; recommended: ModelChoice } {
  // Pure deterministic heuristic used both for instant live preview and safe API fallback
  const gamingNorm = usage.gamingHoursPerDay / 6; // 0..1
  const codingNorm = (usage.codingMultitaskingPriority - 1) / 4; // 0..1
  const cameraNorm = (usage.cameraPriority - 1) / 4; // 0..1
  const batteryBonus16s =
    usage.commuteBatteryAnxiety === 'High'
      ? 9
      : usage.commuteBatteryAnxiety === 'Medium'
        ? 4
        : 0;
  const batteryBonus16 =
    usage.commuteBatteryAnxiety === 'High' ? 5 : usage.commuteBatteryAnxiety === 'Medium' ? 3 : 1;

  const priceGap = Math.max(0, iqoo16.trueEffectiveCost - iqoo16s.trueEffectiveCost);
  const pricePenalty16 = priceGap > 16000 ? 11 : priceGap > 11000 ? 7 : 3;

  const raw16 =
    54 +
    gamingNorm * 22 +
    cameraNorm * 24 +
    codingNorm * 11 +
    batteryBonus16 -
    pricePenalty16;

  const raw16s =
    66 +
    gamingNorm * 13 +
    codingNorm * 12 +
    batteryBonus16s +
    (1 - cameraNorm) * 6 +
    (priceGap >= 10000 ? 7 : 3);

  const score16 = Math.round(Math.max(42, Math.min(97, raw16)));
  const score16s = Math.round(Math.max(45, Math.min(97, raw16s)));
  const recommended: ModelChoice = score16 > score16s ? 'iQOO 16' : 'iQOO 16s';

  return { score16, score16s, recommended };
}

export function buildLocalFallbackAnalysis(
  usage: UsageProfile,
  offer: OfferInputs,
  iqoo16: ModelFinancialBreakdown,
  iqoo16s: ModelFinancialBreakdown,
  hasUploadedImage: boolean
): AnalysisResult {
  const { score16, score16s, recommended } = computeLocalFitScores(usage, iqoo16, iqoo16s);
  const priceDiff = Math.max(0, iqoo16.trueEffectiveCost - iqoo16s.trueEffectiveCost);
  const chosen = recommended === 'iQOO 16' ? iqoo16 : iqoo16s;
  const lowerText = (offer.finePrintText || '').toLowerCase();

  const warnings: string[] = [];
  if (offer.paymentMode === 'emi') {
    warnings.push(
      `18% GST on EMI interest and the ${formatINR(offer.processingFee)} processing fee add ${formatINR(
        chosen.totalHiddenEmiCosts
      )} in extra charges over the listed price.`
    );
  }
  if (lowerText.includes('exchange') || offer.exchangeValue > 0) {
    warnings.push(
      `Exchange quote of ${formatINR(
        offer.exchangeValue
      )} typically drops ₹1,200–₹2,500 at doorstep inspection if the frame has scuffs or the original box is missing.`
    );
  }
  if (
    lowerText.includes('min') ||
    lowerText.includes('cart') ||
    lowerText.includes('clubbed') ||
    lowerText.includes('foreclosure')
  ) {
    warnings.push(
      'Check minimum cart value after exchange and non-clubbing rules before checkout so the bank discount is not dropped.'
    );
  }
  if (warnings.length < 2) {
    warnings.push(
      'Verify final bank statement total before confirming—instant card discounts rarely stack with campus coupon codes.'
    );
  }
  if (hasUploadedImage && warnings.length < 3) {
    warnings.push(
      'Uploaded banner image could not be read remotely right now; double-check tenure caps and card exclusions on the banner.'
    );
  }

  let keyReason = '';
  if (recommended === 'iQOO 16') {
    keyReason =
      usage.cameraPriority >= 4
        ? `Your high camera priority (${usage.cameraPriority}/5) justifies stretching ${formatINR(
            priceDiff
          )} for the iQOO 16’s stronger optics and flagship thermal headroom.`
        : `At ${usage.gamingHoursPerDay} hrs/day of gaming, the iQOO 16’s flagship cooling and frame stability earn the ${formatINR(
            priceDiff
          )} premium over the 16s.`;
  } else {
    keyReason = `The iQOO 16s covers your ${usage.gamingHoursPerDay} hrs/day gaming and ${usage.commuteBatteryAnxiety.toLowerCase()} commute battery needs while saving ${formatINR(
      priceDiff
    )} upfront.`;
  }

  const studentVerdict =
    recommended === 'iQOO 16'
      ? `Worth the upgrade if you keep this phone for 3+ years of campus shoots and heavy gaming. ${
          offer.paymentMode === 'emi'
            ? `Pay cash if possible to avoid ${formatINR(chosen.totalHiddenEmiCosts)} in hidden EMI taxes.`
            : `Paying full cash avoids all hidden EMI GST charges.`
        }`
      : `Smartest value pick for a student budget—you keep ${formatINR(
          priceDiff
        )} in your pocket without losing daily speed. ${
          offer.paymentMode === 'emi'
            ? `If paying in full is feasible, you also save ${formatINR(chosen.totalHiddenEmiCosts)} in EMI GST and fees.`
            : `Full payment locks in the cleanest net cost at ${formatINR(chosen.trueEffectiveCost)}.`
        }`;

  return {
    recommended_model: recommended,
    fit_score_iqoo16: score16,
    fit_score_iqoo16s: score16s,
    key_reason: keyReason,
    fine_print_warnings: warnings.slice(0, 3),
    student_verdict: studentVerdict,
  };
}
