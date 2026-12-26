import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ChevronDown,
  ChevronUp,
  Info,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import type {
  AnalysisResult,
  EmiTenure,
  ModelChoice,
  ModelFinancialBreakdown,
  PaymentMode,
} from '../types/analyzer.ts';
import { MODEL_HIGHLIGHTS } from '../lib/presets.ts';
import {
  calculateModelFinancials,
  formatINR,
  formatINRPrecise,
} from '../lib/financialEngine.ts';

const COMPARATIVE_TENURES: EmiTenure[] = [3, 6, 9, 12];

interface AnalysisDashboardProps {
  analysis: AnalysisResult;
  analysisSource: 'gemini' | 'fallback' | 'live-preview';
  fallbackNotice: string | null;
  iqoo16: ModelFinancialBreakdown;
  iqoo16s: ModelFinancialBreakdown;
  paymentMode: PaymentMode;
  emiMonths: EmiTenure;
  annualInterestRate: number;
  processingFee: number;
  isAnalyzing: boolean;
  onRetryAnalyze: () => void;
  onSelectEmiTenure: (months: EmiTenure) => void;
}

const MODEL_IMAGES: Record<ModelChoice, string> = {
  'iQOO 16': '/src/assets/images/iqoo_16_flagship_1798292092081.jpg',
  'iQOO 16s': '/src/assets/images/iqoo_16s_value_1798292093450.jpg',
};

export function AnalysisDashboard({
  analysis,
  analysisSource,
  fallbackNotice,
  iqoo16,
  iqoo16s,
  paymentMode,
  emiMonths,
  annualInterestRate,
  processingFee,
  isAnalyzing,
  onRetryAnalyze,
  onSelectEmiTenure,
}: AnalysisDashboardProps) {
  const [selectedBreakdownModel, setSelectedBreakdownModel] = useState<'recommended' | ModelChoice>(
    'recommended'
  );
  const [showSchedule, setShowSchedule] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const winner: ModelChoice = analysis.recommended_model;
  const activeBreakdownModel: ModelChoice =
    selectedBreakdownModel === 'recommended' ? winner : selectedBreakdownModel;
  const activeFin = activeBreakdownModel === 'iQOO 16' ? iqoo16 : iqoo16s;
  const winnerFin = winner === 'iQOO 16' ? iqoo16 : iqoo16s;
  const runnerUpFin = winner === 'iQOO 16' ? iqoo16s : iqoo16;
  const savingsDelta = Math.abs(iqoo16.trueEffectiveCost - iqoo16s.trueEffectiveCost);

  const imgSrc = MODEL_IMAGES[winner];
  const imgFailed = Boolean(failedImages[winner]);

  const netPct =
    activeFin.trueEffectiveCost > 0
      ? (activeFin.netListedPrice / activeFin.trueEffectiveCost) * 100
      : 100;
  const feePct =
    activeFin.trueEffectiveCost > 0
      ? ((activeFin.processingFee + activeFin.processingFeeGst) /
          activeFin.trueEffectiveCost) *
        100
      : 0;
  const gstInterestPct =
    activeFin.trueEffectiveCost > 0
      ? (activeFin.totalGstOnInterest / activeFin.trueEffectiveCost) * 100
      : 0;

  const tenureComparisons = COMPARATIVE_TENURES.map((months) =>
    calculateModelFinancials({
      model: activeBreakdownModel,
      basePrice: activeFin.basePrice,
      instantDiscount: activeFin.instantDiscount,
      exchangeValue: activeFin.exchangeValue,
      paymentMode: 'emi',
      emiMonths: months,
      annualInterestRate,
      processingFee,
    })
  );
  const maxHiddenAcrossTenures = Math.max(
    1,
    ...tenureComparisons.map((item) => item.totalHiddenEmiCosts)
  );

  return (
    <div className="space-y-5">
      {/* 1. Hero Recommendation Card */}
      <section className="glass-panel overflow-hidden rounded-2xl">
        <div
          className={`transition-opacity duration-200 ${
            isAnalyzing ? 'opacity-65' : 'opacity-100'
          }`}
        >
          <div className="grid grid-cols-1 items-stretch sm:grid-cols-12">
            {/* Visual Product Render */}
            <div className="relative min-h-[210px] bg-[#0B0D12] sm:col-span-5 sm:min-h-full">
              {!imgFailed ? (
                <img
                  src={imgSrc}
                  alt={`${winner} studio hardware render`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [winner]: true }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[210px] flex-col items-center justify-center bg-gradient-to-br from-[#191F2E] to-[#0B0D12] p-6 text-center">
                  <Smartphone className="h-12 w-12 text-[#F5C518]/80" />
                  <span className="mt-3 font-display text-lg font-semibold text-white">
                    {winner}
                  </span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#131722]/90 via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:via-transparent sm:to-[#131722]/75" />
            </div>

            {/* Recommendation Copy */}
            <div className="flex flex-col justify-between p-5 sm:col-span-7 sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-[#F5C518]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Recommended Pick</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {analysisSource === 'gemini'
                      ? 'Gemini AI verdict'
                      : analysisSource === 'fallback'
                        ? 'Local fallback'
                        : 'Instant live preview'}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-3xl font-bold tracking-tight text-white">
                    {winner}
                  </h2>
                  <span className="font-mono-num text-xl font-semibold text-[#F5C518]">
                    {formatINR(winnerFin.trueEffectiveCost)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {MODEL_HIGHLIGHTS[winner].subtitle} · True effective cost
                  {winner === 'iQOO 16s' && savingsDelta > 0
                    ? ` · Saves ${formatINR(savingsDelta)} vs iQOO 16`
                    : ''}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-slate-200">
                  {analysis.key_reason}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-800/80 pt-3.5">
                <p className="text-xs font-medium text-slate-400">Honest student verdict</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-300">
                  {analysis.student_verdict}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Fallback notice only when live Gemini failed */}
        {analysisSource === 'fallback' && fallbackNotice && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 bg-[#0B0D12]/65 px-5 py-2.5 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2">
              <Info className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{fallbackNotice}</span>
            </span>
            <button
              type="button"
              onClick={onRetryAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-1.5 font-medium text-[#F5C518] hover:text-[#FFD23F] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Retry AI</span>
            </button>
          </div>
        )}
      </section>

      {/* 2. Fit Score Comparison */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-white">
            Routine Fit Comparison
          </h3>
          <span className="text-xs text-slate-400">Score out of 100</span>
        </div>

        <div className="mt-5 space-y-4">
          {(['iQOO 16', 'iQOO 16s'] as ModelChoice[]).map((model) => {
            const score =
              model === 'iQOO 16'
                ? analysis.fit_score_iqoo16
                : analysis.fit_score_iqoo16s;
            const isWinner = model === winner;
            const modelFin = model === 'iQOO 16' ? iqoo16 : iqoo16s;

            return (
              <div key={model}>
                <div className="mb-1.5 flex items-baseline justify-between gap-3">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-sm font-semibold text-white">
                      {model}
                    </span>
                    <span className="text-xs text-slate-400">
                      {MODEL_HIGHLIGHTS[model].specs.slice(0, 2).join(' · ')}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3 shrink-0">
                    <span className="hidden sm:inline font-mono-num text-xs text-slate-400">
                      {formatINR(modelFin.trueEffectiveCost)}
                    </span>
                    <span
                      className={`font-mono-num text-base font-bold ${
                        isWinner ? 'text-[#F5C518]' : 'text-slate-300'
                      }`}
                    >
                      {score}
                      <span className="text-xs font-normal text-slate-500">/100</span>
                    </span>
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#0B0D12]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ease-out ${
                      isWinner ? 'bg-[#F5C518]' : 'bg-slate-600'
                    }`}
                    style={{ width: `${Math.max(6, Math.min(100, score))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Deterministic INR Financial Breakdown */}
      <section id="breakdown-section" className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              True Cost Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              {paymentMode === 'emi'
                ? `${emiMonths}-month No-Cost EMI at ${annualInterestRate}% p.a. reducing balance + 18% GST`
                : 'One-time full payment · Zero hidden EMI charges'}
            </p>
          </div>

          <div className="inline-flex self-start rounded-xl bg-[#0B0D12] p-1">
            {(['iQOO 16', 'iQOO 16s'] as ModelChoice[]).map((model) => {
              const active = activeBreakdownModel === model;
              return (
                <button
                  key={model}
                  type="button"
                  onClick={() => setSelectedBreakdownModel(model)}
                  className={`min-h-[36px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1D2436] text-[#F5C518]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {model}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4 Headline Metrics separated by subtle hairline dividers */}
        <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-y border-slate-800/80 py-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-slate-400">Net Listed Price</p>
            <p className="mt-1 font-mono-num text-lg font-semibold text-white">
              {formatINR(activeFin.netListedPrice)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              After disc. &amp; exchange
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">Hidden EMI Costs</p>
            <p
              className={`mt-1 font-mono-num text-lg font-semibold ${
                activeFin.totalHiddenEmiCosts > 0 ? 'text-rose-400' : 'text-emerald-400'
              }`}
            >
              {activeFin.totalHiddenEmiCosts > 0 ? '+' : ''}
              {formatINR(activeFin.totalHiddenEmiCosts)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {paymentMode === 'emi'
                ? `+${activeFin.effectiveExtraPct.toFixed(1)}% above listed`
                : 'Avoided via cash'}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">True Effective Cost</p>
            <p className="mt-1 font-mono-num text-lg font-bold text-[#F5C518]">
              {formatINR(activeFin.trueEffectiveCost)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Total out-of-pocket
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">
              {paymentMode === 'emi' ? 'Month 1 Outflow' : 'Cash Savings'}
            </p>
            <p className="mt-1 font-mono-num text-lg font-semibold text-white">
              {paymentMode === 'emi'
                ? formatINR(activeFin.monthOneOutflow)
                : formatINR(iqoo16.basePrice - activeFin.netListedPrice)}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {paymentMode === 'emi'
                ? `Avg ${formatINR(activeFin.averageMonthlyOutflow)}/mo`
                : 'Below iQOO 16 MRP'}
            </p>
          </div>
        </div>

        {/* Cost Composition Bar */}
        <div className="mt-4">
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#0B0D12]">
            <div
              className="bg-slate-200 transition-all duration-300"
              style={{ width: `${Math.max(0, netPct)}%` }}
              title="Net Listed Price"
            />
            {feePct > 0 && (
              <div
                className="bg-amber-400 transition-all duration-300"
                style={{ width: `${Math.max(1, feePct)}%` }}
                title="Processing Fee + GST"
              />
            )}
            {gstInterestPct > 0 && (
              <div
                className="bg-rose-400 transition-all duration-300"
                style={{ width: `${Math.max(1, gstInterestPct)}%` }}
                title="18% GST on EMI Interest"
              />
            )}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
            <span>Net price {formatINR(activeFin.netListedPrice)}</span>
            {paymentMode === 'emi' && (
              <>
                <span className="text-amber-300">
                  Fee + 18% GST {formatINR(activeFin.processingFee + activeFin.processingFeeGst)}
                </span>
                <span className="text-rose-300">
                  18% GST on interest {formatINR(activeFin.totalGstOnInterest)}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Line-item Ledger */}
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2 pr-3 font-medium">Component</th>
                <th className="py-2 px-3 text-right font-medium">iQOO 16</th>
                <th className="py-2 pl-3 text-right font-medium">iQOO 16s</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono-num text-slate-200">
              <tr>
                <td className="py-2.5 pr-3 font-sans text-slate-300">Base price</td>
                <td className="py-2.5 px-3 text-right">{formatINR(iqoo16.basePrice)}</td>
                <td className="py-2.5 pl-3 text-right">{formatINR(iqoo16s.basePrice)}</td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-sans text-slate-300">
                  Instant bank discount
                </td>
                <td className="py-2.5 px-3 text-right text-emerald-400">
                  −{formatINR(iqoo16.instantDiscount)}
                </td>
                <td className="py-2.5 pl-3 text-right text-emerald-400">
                  −{formatINR(iqoo16s.instantDiscount)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-sans text-slate-300">Exchange trade-in</td>
                <td className="py-2.5 px-3 text-right text-emerald-400">
                  −{formatINR(iqoo16.exchangeValue)}
                </td>
                <td className="py-2.5 pl-3 text-right text-emerald-400">
                  −{formatINR(iqoo16s.exchangeValue)}
                </td>
              </tr>
              <tr>
                <td className="py-2.5 pr-3 font-sans text-slate-300">Net listed price</td>
                <td className="py-2.5 px-3 text-right">{formatINR(iqoo16.netListedPrice)}</td>
                <td className="py-2.5 pl-3 text-right">{formatINR(iqoo16s.netListedPrice)}</td>
              </tr>
              {paymentMode === 'emi' && (
                <>
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-slate-300">
                      Processing fee + 18% GST
                    </td>
                    <td className="py-2.5 px-3 text-right text-amber-300">
                      +{formatINR(iqoo16.processingFee + iqoo16.processingFeeGst)}
                    </td>
                    <td className="py-2.5 pl-3 text-right text-amber-300">
                      +{formatINR(iqoo16s.processingFee + iqoo16s.processingFeeGst)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-slate-300">
                      18% GST on EMI interest
                    </td>
                    <td className="py-2.5 px-3 text-right text-rose-400">
                      +{formatINR(iqoo16.totalGstOnInterest)}
                    </td>
                    <td className="py-2.5 pl-3 text-right text-rose-400">
                      +{formatINR(iqoo16s.totalGstOnInterest)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-sans text-slate-400">
                      Pay-in-full cash savings
                    </td>
                    <td className="py-2.5 px-3 text-right text-emerald-400">
                      {formatINR(iqoo16.cashSavingsVsEmi)}
                    </td>
                    <td className="py-2.5 pl-3 text-right text-emerald-400">
                      {formatINR(iqoo16s.cashSavingsVsEmi)}
                    </td>
                  </tr>
                </>
              )}
              <tr className="bg-[#0B0D12]/55 font-semibold">
                <td className="py-3 pr-3 font-sans text-white">True effective cost</td>
                <td
                  className={`py-3 px-3 text-right ${
                    winner === 'iQOO 16' ? 'text-[#F5C518]' : 'text-white'
                  }`}
                >
                  {formatINR(iqoo16.trueEffectiveCost)}
                </td>
                <td
                  className={`py-3 pl-3 text-right ${
                    winner === 'iQOO 16s' ? 'text-[#F5C518]' : 'text-white'
                  }`}
                >
                  {formatINR(iqoo16s.trueEffectiveCost)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Upfront Subvention + Expandable Amortization Schedule */}
        {paymentMode === 'emi' && activeFin.schedule.length > 0 && (
          <div className="mt-4 border-t border-slate-800/80 pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-slate-400">
                Financed principal:{' '}
                <span className="font-mono-num text-slate-200">
                  {formatINR(activeFin.financedPrincipal)}
                </span>{' '}
                · Upfront interest discount:{' '}
                <span className="font-mono-num text-slate-200">
                  {formatINR(activeFin.upfrontInterestSubvention)}
                </span>
              </p>

              <button
                type="button"
                onClick={() => setShowSchedule((prev) => !prev)}
                className="inline-flex min-h-[36px] items-center gap-1 text-xs font-semibold text-[#F5C518] hover:text-[#FFD23F] cursor-pointer whitespace-nowrap"
              >
                <span>
                  {showSchedule ? 'Hide' : 'View'} {emiMonths}-month EMI schedule
                </span>
                {showSchedule ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {showSchedule && (
              <div className="mt-3 overflow-x-auto rounded-xl bg-[#0B0D12]/80 p-3">
                <table className="w-full min-w-[460px] text-left text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-1.5 pr-2 font-medium">Mo</th>
                      <th className="py-1.5 px-2 text-right font-medium">Principal</th>
                      <th className="py-1.5 px-2 text-right font-medium">Interest</th>
                      <th className="py-1.5 px-2 text-right font-medium">GST (18%)</th>
                      <th className="py-1.5 px-2 text-right font-medium">Fee + GST</th>
                      <th className="py-1.5 pl-2 text-right font-medium">Bill Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50 font-mono-num text-slate-300">
                    {activeFin.schedule.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-800/30">
                        <td className="py-2 pr-2 text-slate-400">{row.month}</td>
                        <td className="py-2 px-2 text-right">
                          {formatINRPrecise(row.principalComponent)}
                        </td>
                        <td className="py-2 px-2 text-right text-slate-400">
                          {formatINRPrecise(row.interestComponent)}
                        </td>
                        <td className="py-2 px-2 text-right text-rose-400">
                          {formatINRPrecise(row.gstOnInterest)}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-300">
                          {row.processingFeeCharge > 0
                            ? formatINRPrecise(row.processingFeeCharge + row.processingFeeGst)
                            : '—'}
                        </td>
                        <td className="py-2 pl-2 text-right font-medium text-white">
                          {formatINRPrecise(row.totalMonthlyOutflow)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Quick Runner-Up Difference Callout */}
        {savingsDelta > 0 && (
          <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
            <ArrowDownRight className="h-3.5 w-3.5 shrink-0 text-[#F5C518]" />
            <span>
              Switching from{' '}
              <strong className="font-medium text-slate-200">
                {runnerUpFin.model}
              </strong>{' '}
              ({formatINR(runnerUpFin.trueEffectiveCost)}) to{' '}
              <strong className="font-medium text-slate-200">
                {winnerFin.model}
              </strong>{' '}
              ({formatINR(winnerFin.trueEffectiveCost)}) is a{' '}
              <span className="font-mono-num text-white">
                {formatINR(savingsDelta)}
              </span>{' '}
              {winnerFin.trueEffectiveCost < runnerUpFin.trueEffectiveCost
                ? 'saving'
                : 'step-up'}
              .
            </span>
          </div>
        )}
      </section>

      {/* 3b. Comparative EMI Tenure Breakdown (3, 6, 9, 12 Months) */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Tenure Comparison: Monthly Outflow vs Hidden GST
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {activeBreakdownModel} · {annualInterestRate}% p.a. reducing balance · Click any row to apply tenure
            </p>
          </div>
          <div className="inline-flex self-start rounded-xl bg-[#0B0D12] p-1">
            {(['iQOO 16', 'iQOO 16s'] as ModelChoice[]).map((model) => {
              const active = activeBreakdownModel === model;
              return (
                <button
                  key={model}
                  type="button"
                  onClick={() => setSelectedBreakdownModel(model)}
                  className={`min-h-[34px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#1D2436] text-[#F5C518]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {model}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="py-2.5 pr-3 font-medium">Tenure</th>
                <th className="py-2.5 px-3 text-right font-medium">Month 1 Outflow</th>
                <th className="py-2.5 px-3 text-right font-medium">Avg / Month</th>
                <th className="py-2.5 px-3 text-right font-medium">GST on Interest</th>
                <th className="py-2.5 px-3 text-right font-medium">Total Hidden</th>
                <th className="py-2.5 pl-3 text-right font-medium">Effective Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono-num">
              {tenureComparisons.map((row, idx) => {
                const tenure = COMPARATIVE_TENURES[idx];
                const isSelected = paymentMode === 'emi' && emiMonths === tenure;
                const barWidth = Math.max(
                  10,
                  Math.round((row.totalHiddenEmiCosts / maxHiddenAcrossTenures) * 100)
                );

                return (
                  <tr
                    key={tenure}
                    onClick={() => onSelectEmiTenure(tenure)}
                    className={`group transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#F5C518]/10 text-white'
                        : 'text-slate-200 hover:bg-[#191F2E]/75'
                    }`}
                  >
                    <td className="py-3 pr-3 font-sans">
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-semibold whitespace-nowrap ${
                            isSelected ? 'text-[#F5C518]' : 'text-white'
                          }`}
                        >
                          {tenure} months
                        </span>
                        {isSelected && (
                          <span className="text-[11px] font-medium text-[#F5C518]/85 whitespace-nowrap">
                            · Active
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {formatINR(row.monthOneOutflow)}
                    </td>
                    <td className="py-3 px-3 text-right text-slate-300">
                      {formatINR(row.averageMonthlyOutflow)}
                    </td>
                    <td className="py-3 px-3 text-right text-rose-400">
                      +{formatINR(row.totalGstOnInterest)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-amber-300">
                          +{formatINR(row.totalHiddenEmiCosts)}
                        </span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[#0B0D12]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isSelected ? 'bg-[#F5C518]' : 'bg-rose-400/80'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td
                      className={`py-3 pl-3 text-right font-semibold ${
                        isSelected ? 'text-[#F5C518]' : 'text-white'
                      }`}
                    >
                      {formatINR(row.trueEffectiveCost)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-[11px] text-slate-500">
          Total Hidden includes {formatINR(processingFee)} processing fee,{' '}
          {formatINR(processingFee * 0.18)} GST on the fee, and 18% monthly GST on the reducing-balance interest component.
          {tenureComparisons.length === 4 && (
            <>
              {' '}
              Going from 3 to 12 months lowers avg monthly outflow by{' '}
              <span className="font-mono-num text-slate-300">
                {formatINR(
                  tenureComparisons[0].averageMonthlyOutflow -
                    tenureComparisons[3].averageMonthlyOutflow
                )}
              </span>{' '}
              but adds{' '}
              <span className="font-mono-num text-rose-300">
                {formatINR(
                  tenureComparisons[3].totalHiddenEmiCosts -
                    tenureComparisons[0].totalHiddenEmiCosts
                )}
              </span>{' '}
              more in hidden GST costs.
            </>
          )}
        </p>
      </section>

      {/* 4. Fine-Print Warnings */}
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-semibold text-white">
            Fine-Print Warnings
          </h3>
          <span className="text-xs text-slate-400">
            {analysis.fine_print_warnings.length} key checks
          </span>
        </div>

        <ul className="mt-4 divide-y divide-slate-800/70">
          {analysis.fine_print_warnings.map((warning, index) => (
            <li
              key={`${index}-${warning.slice(0, 16)}`}
              className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <p className="text-sm leading-relaxed text-slate-200">{warning}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
