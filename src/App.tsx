import { useMemo, useState } from 'react';
import { BarChart3, SlidersHorizontal } from 'lucide-react';
import { TopBar } from './components/TopBar.tsx';
import { PresetBar } from './components/PresetBar.tsx';
import { InputPanel } from './components/InputPanel.tsx';
import { AnalysisDashboard } from './components/AnalysisDashboard.tsx';
import { calculateModelFinancials } from './lib/financialEngine.ts';
import { buildLocalFallbackAnalysis } from './lib/localFallback.ts';
import { STUDENT_PRESETS } from './lib/presets.ts';
import type {
  AnalysisApiResponse,
  AnalysisResult,
  EmiTenure,
  OfferInputs,
  StudentPreset,
  UploadedBannerImage,
  UsageProfile,
} from './types/analyzer.ts';

type MobileTab = 'inputs' | 'dashboard';

const DEFAULT_PRESET = STUDENT_PRESETS[0];

export default function App() {
  const [activePresetId, setActivePresetId] = useState<string | null>(DEFAULT_PRESET.id);
  const [usage, setUsage] = useState<UsageProfile>(DEFAULT_PRESET.usage);
  const [offer, setOffer] = useState<OfferInputs>(DEFAULT_PRESET.offer);
  const [bannerImage, setBannerImage] = useState<UploadedBannerImage | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('inputs');

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisSource, setAnalysisSource] = useState<'gemini' | 'fallback' | 'live-preview'>(
    'live-preview'
  );
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  // Pure deterministic financial calculations (never LLM math)
  const iqoo16 = useMemo(
    () =>
      calculateModelFinancials({
        model: 'iQOO 16',
        basePrice: offer.iqoo16BasePrice,
        instantDiscount: offer.instantDiscount,
        exchangeValue: offer.exchangeValue,
        paymentMode: offer.paymentMode,
        emiMonths: offer.emiMonths,
        annualInterestRate: offer.annualInterestRate,
        processingFee: offer.processingFee,
      }),
    [offer]
  );

  const iqoo16s = useMemo(
    () =>
      calculateModelFinancials({
        model: 'iQOO 16s',
        basePrice: offer.iqoo16sBasePrice,
        instantDiscount: offer.instantDiscount,
        exchangeValue: offer.exchangeValue,
        paymentMode: offer.paymentMode,
        emiMonths: offer.emiMonths,
        annualInterestRate: offer.annualInterestRate,
        processingFee: offer.processingFee,
      }),
    [offer]
  );

  const liveLocalAnalysis = useMemo(
    () =>
      buildLocalFallbackAnalysis(
        usage,
        offer,
        iqoo16,
        iqoo16s,
        Boolean(bannerImage)
      ),
    [usage, offer, iqoo16, iqoo16s, bannerImage]
  );

  const displayedAnalysis = aiAnalysis ?? liveLocalAnalysis;

  const handleSelectPreset = (preset: StudentPreset) => {
    setActivePresetId(preset.id);
    setUsage(preset.usage);
    setOffer(preset.offer);
    setAiAnalysis(null);
    setAnalysisSource('live-preview');
    setFallbackNotice(null);
  };

  const handleUsageChange = (next: UsageProfile) => {
    setActivePresetId(null);
    setUsage(next);
    setAiAnalysis(null);
    setAnalysisSource('live-preview');
    setFallbackNotice(null);
  };

  const handleOfferChange = (next: OfferInputs) => {
    setActivePresetId(null);
    setOffer(next);
    setAiAnalysis(null);
    setAnalysisSource('live-preview');
    setFallbackNotice(null);
  };

  const handleBannerChange = (next: UploadedBannerImage | null) => {
    setBannerImage(next);
    setAiAnalysis(null);
    setAnalysisSource('live-preview');
    setFallbackNotice(null);
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setFallbackNotice(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          usage,
          offer,
          financials: { iqoo16, iqoo16s },
          bannerImage: bannerImage
            ? {
                mimeType: bannerImage.mimeType,
                base64Data: bannerImage.base64Data,
              }
            : null,
        }),
      });

      if (!response.ok) {
        throw new Error(`Analysis endpoint returned ${response.status}`);
      }

      const data = (await response.json()) as AnalysisApiResponse;
      setAiAnalysis(data.result);
      setAnalysisSource(data.source);
      setFallbackNotice(data.fallbackNotice ?? null);
    } catch {
      setAiAnalysis(liveLocalAnalysis);
      setAnalysisSource('fallback');
      setFallbackNotice(
        'Could not reach live AI analysis — showing safe local fallback so your comparison stays ready.'
      );
    } finally {
      setIsAnalyzing(false);
      // On mobile, switch straight to dashboard so the user sees the result immediately
      if (window.innerWidth < 1024) {
        setMobileTab('dashboard');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleJumpTo = (sectionId: string) => {
    if (window.innerWidth < 1024) {
      setMobileTab(sectionId === 'breakdown-section' ? 'dashboard' : 'inputs');
    }
    requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div id="top" className="min-h-screen bg-[#0B0D12] text-[#F1F5F9]">
      <TopBar
        isAnalyzing={isAnalyzing}
        onAnalyze={handleAnalyze}
        onJumpTo={handleJumpTo}
      />

      <main className="pb-12">
        <PresetBar
          presets={STUDENT_PRESETS}
          activePresetId={activePresetId}
          onSelectPreset={handleSelectPreset}
        />

        {/* Mobile Tab Switcher (kept non-sticky so sticky chrome stays <= 15% of viewport) */}
        <div className="mx-auto mt-3 max-w-[1400px] px-4 lg:hidden">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#131722] p-1 border border-slate-800/80">
            <button
              type="button"
              onClick={() => setMobileTab('inputs')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mobileTab === 'inputs'
                  ? 'bg-[#1F273B] text-[#F5C518]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Inputs</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('dashboard')}
              className={`flex min-h-[44px] items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                mobileTab === 'dashboard'
                  ? 'bg-[#1F273B] text-[#F5C518]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <BarChart3 className="h-4 w-4" />
              <span>Dashboard</span>
            </button>
          </div>
        </div>

        {/* Split-Pane Workbench */}
        <div className="mx-auto mt-5 grid max-w-[1400px] grid-cols-1 items-start gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div
            className={`lg:col-span-5 ${
              mobileTab === 'inputs' ? 'block' : 'hidden lg:block'
            }`}
          >
            <InputPanel
              usage={usage}
              offer={offer}
              bannerImage={bannerImage}
              isAnalyzing={isAnalyzing}
              onChangeUsage={handleUsageChange}
              onChangeOffer={handleOfferChange}
              onUploadBanner={handleBannerChange}
              onAnalyze={handleAnalyze}
            />
          </div>

          <div
            className={`lg:col-span-7 ${
              mobileTab === 'dashboard' ? 'block' : 'hidden lg:block'
            }`}
          >
            <AnalysisDashboard
              analysis={displayedAnalysis}
              analysisSource={analysisSource}
              fallbackNotice={fallbackNotice}
              iqoo16={iqoo16}
              iqoo16s={iqoo16s}
              paymentMode={offer.paymentMode}
              emiMonths={offer.emiMonths}
              annualInterestRate={offer.annualInterestRate}
              processingFee={offer.processingFee}
              isAnalyzing={isAnalyzing}
              onRetryAnalyze={handleAnalyze}
              onSelectEmiTenure={(months: EmiTenure) =>
                handleOfferChange({
                  ...offer,
                  paymentMode: 'emi',
                  emiMonths: months,
                })
              }
            />
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800/70 py-6">
        <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>SmartUpgrade AI · Independent student launch-offer calculator for India</span>
          <span>Estimated iQOO 16 / 16s launch pricing · Verify final bank checkout statement</span>
        </div>
      </footer>
    </div>
  );
}
