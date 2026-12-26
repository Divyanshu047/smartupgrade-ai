import { useRef } from 'react';
import {
  Camera,
  Code2,
  CreditCard,
  FileText,
  Gamepad2,
  ImagePlus,
  Loader2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  BatteryAnxietyLevel,
  EmiTenure,
  OfferInputs,
  UploadedBannerImage,
  UsageProfile,
} from '../types/analyzer.ts';
import { EXCHANGE_DEVICES, SAMPLE_FINE_PRINT_SNIPPET } from '../lib/presets.ts';
import { formatINR } from '../lib/financialEngine.ts';

interface InputPanelProps {
  usage: UsageProfile;
  offer: OfferInputs;
  bannerImage: UploadedBannerImage | null;
  isAnalyzing: boolean;
  onChangeUsage: (next: UsageProfile) => void;
  onChangeOffer: (next: OfferInputs) => void;
  onUploadBanner: (image: UploadedBannerImage | null) => void;
  onAnalyze: () => void;
}

const ANXIETY_LEVELS: BatteryAnxietyLevel[] = ['Low', 'Medium', 'High'];
const EMI_TENURES: EmiTenure[] = [3, 6, 9, 12];
const SCALE_STEPS = [1, 2, 3, 4, 5];

export function InputPanel({
  usage,
  offer,
  bannerImage,
  isAnalyzing,
  onChangeUsage,
  onChangeOffer,
  onUploadBanner,
  onAnalyze,
}: InputPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleExchangeDeviceChange = (deviceId: string) => {
    const matched = EXCHANGE_DEVICES.find((d) => d.id === deviceId);
    onChangeOffer({
      ...offer,
      exchangePhoneId: deviceId,
      exchangeValue:
        deviceId === 'custom'
          ? offer.exchangeValue
          : (matched?.estimatedValue ?? 0),
    });
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 6 * 1024 * 1024) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64Data = result.includes(',') ? result.split(',')[1] : '';
      if (base64Data) {
        onUploadBanner({
          name: file.name,
          mimeType: file.type,
          base64Data,
          previewUrl: result,
        });
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <div id="profile-section" className="glass-panel rounded-2xl p-5 sm:p-6">
      {/* Section 1: Daily Usage Profile */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            01. Daily Usage Profile
          </h2>
          <span className="text-xs text-slate-400">Adjust to match your semester</span>
        </div>

        <div className="mt-5 space-y-5">
          {/* Heavy Gaming Slider */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="gaming-hours-slider"
                className="flex items-center gap-2 text-sm font-medium text-slate-200"
              >
                <Gamepad2 className="h-4 w-4 text-[#F5C518]" />
                <span>Heavy Gaming</span>
              </label>
              <span className="font-mono-num text-sm font-semibold text-[#F5C518]">
                {usage.gamingHoursPerDay.toFixed(1)} hrs/day
              </span>
            </div>
            <input
              id="gaming-hours-slider"
              type="range"
              min={0}
              max={6}
              step={0.5}
              value={usage.gamingHoursPerDay}
              onChange={(e) =>
                onChangeUsage({
                  ...usage,
                  gamingHoursPerDay: parseFloat(e.target.value),
                })
              }
              className="smart-slider"
              style={{
                background: `linear-gradient(to right, #F5C518 ${(usage.gamingHoursPerDay / 6) * 100}%, #232938 ${(usage.gamingHoursPerDay / 6) * 100}%)`,
              }}
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-500 font-mono-num">
              <span>0h casual</span>
              <span>3h regular</span>
              <span>6h esports</span>
            </div>
          </div>

          {/* Commute & Battery Anxiety */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">
                Commute &amp; Battery Anxiety
              </span>
              <span className="text-xs text-slate-400">{usage.commuteBatteryAnxiety}</span>
            </div>
            <div
              role="group"
              aria-label="Commute and battery anxiety level"
              className="grid grid-cols-3 gap-1 rounded-xl bg-[#0B0D12] p-1"
            >
              {ANXIETY_LEVELS.map((level) => {
                const active = usage.commuteBatteryAnxiety === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() =>
                      onChangeUsage({ ...usage, commuteBatteryAnxiety: level })
                    }
                    className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-all duration-150 whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#1D2436] text-[#F5C518]'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coding & Multitasking + Camera Priority */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-200">
                  <Code2 className="h-3.5 w-3.5 text-slate-400" />
                  <span>Coding &amp; Dev</span>
                </span>
                <span className="font-mono-num text-xs font-semibold text-[#F5C518]">
                  {usage.codingMultitaskingPriority}/5
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1 rounded-xl bg-[#0B0D12] p-1">
                {SCALE_STEPS.map((val) => {
                  const active = usage.codingMultitaskingPriority === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onChangeUsage({ ...usage, codingMultitaskingPriority: val })
                      }
                      className={`min-h-[38px] rounded-lg font-mono-num text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5C518] text-[#0B0D12]'
                          : 'text-slate-400 hover:bg-[#191F2E] hover:text-white'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-200">
                  <Camera className="h-3.5 w-3.5 text-slate-400" />
                  <span>Camera Priority</span>
                </span>
                <span className="font-mono-num text-xs font-semibold text-[#F5C518]">
                  {usage.cameraPriority}/5
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1 rounded-xl bg-[#0B0D12] p-1">
                {SCALE_STEPS.map((val) => {
                  const active = usage.cameraPriority === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() =>
                        onChangeUsage({ ...usage, cameraPriority: val })
                      }
                      className={`min-h-[38px] rounded-lg font-mono-num text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5C518] text-[#0B0D12]'
                          : 'text-slate-400 hover:bg-[#191F2E] hover:text-white'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hairline divider */}
      <hr className="my-6 border-slate-800/80" />

      {/* Section 2: Device & Budget Inputs */}
      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            02. Device &amp; Offer Terms
          </h2>
          <span className="text-xs text-slate-400">Exact INR inputs</span>
        </div>

        <div className="mt-4 space-y-4">
          {/* Base prices */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="iqoo16-price"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                iQOO 16 Base Price (₹)
              </label>
              <input
                id="iqoo16-price"
                type="number"
                min={0}
                step={500}
                value={offer.iqoo16BasePrice}
                onChange={(e) =>
                  onChangeOffer({
                    ...offer,
                    iqoo16BasePrice: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="h-11 w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 font-mono-num text-sm text-white focus:border-[#F5C518]/65 focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="iqoo16s-price"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                iQOO 16s Base Price (₹)
              </label>
              <input
                id="iqoo16s-price"
                type="number"
                min={0}
                step={500}
                value={offer.iqoo16sBasePrice}
                onChange={(e) =>
                  onChangeOffer({
                    ...offer,
                    iqoo16sBasePrice: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="h-11 w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 font-mono-num text-sm text-white focus:border-[#F5C518]/65 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Exchange Device Dropdown + Custom ₹ */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="sm:col-span-7">
              <label
                htmlFor="exchange-device"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                Current Phone for Exchange
              </label>
              <select
                id="exchange-device"
                value={offer.exchangePhoneId}
                onChange={(e) => handleExchangeDeviceChange(e.target.value)}
                className="h-11 w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3 text-sm text-white focus:border-[#F5C518]/65 focus:outline-none transition-colors cursor-pointer"
              >
                {EXCHANGE_DEVICES.map((device) => (
                  <option key={device.id} value={device.id} className="bg-[#131722] text-white">
                    {device.label}
                    {device.id !== 'none' && device.id !== 'custom'
                      ? ` (${formatINR(device.estimatedValue)})`
                      : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label
                htmlFor="exchange-value"
                className="mb-1.5 block text-xs font-medium text-slate-400"
              >
                Trade-In Value (₹)
              </label>
              <input
                id="exchange-value"
                type="number"
                min={0}
                step={500}
                value={offer.exchangeValue}
                onChange={(e) =>
                  onChangeOffer({
                    ...offer,
                    exchangePhoneId: 'custom',
                    exchangeValue: Math.max(0, Number(e.target.value) || 0),
                  })
                }
                className="h-11 w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 font-mono-num text-sm text-white focus:border-[#F5C518]/65 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Instant Bank / Student Discount */}
          <div>
            <label
              htmlFor="instant-discount"
              className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-400"
            >
              <span>Instant Bank / Student Discount (₹)</span>
              <span className="font-mono-num text-slate-500">Applied before EMI</span>
            </label>
            <input
              id="instant-discount"
              type="number"
              min={0}
              step={250}
              value={offer.instantDiscount}
              onChange={(e) =>
                onChangeOffer({
                  ...offer,
                  instantDiscount: Math.max(0, Number(e.target.value) || 0),
                })
              }
              className="h-11 w-full rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 font-mono-num text-sm text-white focus:border-[#F5C518]/65 focus:outline-none transition-colors"
            />
          </div>

          {/* Payment Mode Toggle */}
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-400">
              <CreditCard className="h-3.5 w-3.5" />
              <span>Payment Mode</span>
            </div>
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#0B0D12] p-1">
              <button
                type="button"
                onClick={() => onChangeOffer({ ...offer, paymentMode: 'full' })}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  offer.paymentMode === 'full'
                    ? 'bg-[#1D2436] text-[#F5C518]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Full Payment
              </button>
              <button
                type="button"
                onClick={() => onChangeOffer({ ...offer, paymentMode: 'emi' })}
                className={`min-h-[40px] rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  offer.paymentMode === 'emi'
                    ? 'bg-[#1D2436] text-[#F5C518]'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                &ldquo;No-Cost&rdquo; EMI
              </button>
            </div>
          </div>

          {/* Conditional EMI Inputs */}
          {offer.paymentMode === 'emi' && (
            <div className="space-y-3 rounded-xl bg-[#0B0D12]/80 p-3.5">
              <div>
                <span className="mb-1.5 block text-xs font-medium text-slate-400">
                  EMI Tenure (months)
                </span>
                <div className="grid grid-cols-4 gap-1.5">
                  {EMI_TENURES.map((months) => {
                    const active = offer.emiMonths === months;
                    return (
                      <button
                        key={months}
                        type="button"
                        onClick={() => onChangeOffer({ ...offer, emiMonths: months })}
                        className={`min-h-[38px] rounded-lg font-mono-num text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F5C518] text-[#0B0D12]'
                            : 'bg-[#151A28] text-slate-300 hover:bg-[#1E2538]'
                        }`}
                      >
                        {months} mo
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="interest-rate"
                    className="mb-1 block text-xs text-slate-400"
                  >
                    Bank Rate (% p.a.)
                  </label>
                  <input
                    id="interest-rate"
                    type="number"
                    min={0}
                    max={48}
                    step={0.5}
                    value={offer.annualInterestRate}
                    onChange={(e) =>
                      onChangeOffer({
                        ...offer,
                        annualInterestRate: Math.max(0, Math.min(48, Number(e.target.value) || 0)),
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-800 bg-[#131722] px-3 font-mono-num text-sm text-white focus:border-[#F5C518]/65 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="processing-fee"
                    className="mb-1 block text-xs text-slate-400"
                  >
                    Processing Fee (₹)
                  </label>
                  <input
                    id="processing-fee"
                    type="number"
                    min={0}
                    step={50}
                    value={offer.processingFee}
                    onChange={(e) =>
                      onChangeOffer({
                        ...offer,
                        processingFee: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                    className="h-10 w-full rounded-lg border border-slate-800 bg-[#131722] px-3 font-mono-num text-sm text-white focus:border-[#F5C518]/65 focus:outline-none"
                  />
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-500">
                18% GST applies to both the processing fee and each month&rsquo;s reducing-balance interest component.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Hairline divider */}
      <hr className="my-6 border-slate-800/80" />

      {/* Section 3: Fine-Print Decoder Box */}
      <div id="fine-print-section">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-white">
            03. Fine-Print Decoder
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() =>
                onChangeOffer({ ...offer, finePrintText: SAMPLE_FINE_PRINT_SNIPPET })
              }
              className="inline-flex items-center gap-1 font-medium text-[#F5C518] hover:text-[#FFD23F] transition-colors cursor-pointer whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Sample T&amp;Cs</span>
            </button>
            {offer.finePrintText && (
              <button
                type="button"
                onClick={() => onChangeOffer({ ...offer, finePrintText: '' })}
                className="text-slate-500 hover:text-slate-300 transition-colors cursor-pointer whitespace-nowrap"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <label htmlFor="fine-print-textarea" className="sr-only">
          Paste launch offer terms and conditions
        </label>
        <textarea
          id="fine-print-textarea"
          rows={4}
          value={offer.finePrintText}
          onChange={(e) => onChangeOffer({ ...offer, finePrintText: e.target.value })}
          placeholder="Paste bank discount T&Cs, No-Cost EMI disclaimers, or exchange rules here..."
          className="mt-3 w-full resize-y rounded-xl border border-slate-800 bg-[#0B0D12] px-3.5 py-3 text-xs leading-relaxed text-slate-200 placeholder:text-slate-600 focus:border-[#F5C518]/65 focus:outline-none transition-colors"
        />

        {/* Optional Banner Image Upload */}
        <div className="mt-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {bannerImage ? (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#0B0D12] p-2.5">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={bannerImage.previewUrl}
                  alt="Uploaded bank offer banner"
                  className="h-11 w-14 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-200">
                    {bannerImage.name}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Banner attached · Ready for AI scan
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onUploadBanner(null)}
                aria-label="Remove uploaded banner"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-700/90 bg-[#0B0D12]/50 px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:border-[#F5C518]/60 hover:text-white cursor-pointer"
            >
              <ImagePlus className="h-4 w-4 text-[#F5C518]" />
              <span>Upload Bank / EMI Offer Banner Screenshot (Optional)</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Action CTA inside workbench */}
      <div className="mt-6">
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F5C518] px-5 text-sm font-bold text-[#0B0D12] transition-all duration-150 hover:bg-[#FFD23F] active:scale-[0.99] disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[#131722]"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing Offer &amp; Fine Print...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Analyze Upgrade</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
