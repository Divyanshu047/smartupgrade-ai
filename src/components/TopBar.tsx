import { Loader2, Sparkles } from 'lucide-react';

interface TopBarProps {
  isAnalyzing: boolean;
  onAnalyze: () => void;
  onJumpTo: (sectionId: string) => void;
}

export function TopBar({ isAnalyzing, onAnalyze, onJumpTo }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-800/80 bg-[#0B0D12]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1400px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518]/60 rounded"
        >
          SmartUpgrade <span className="text-[#F5C518]">AI</span>
        </a>

        {/* Zone 2: Clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <button
            type="button"
            onClick={() => onJumpTo('presets-section')}
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors cursor-pointer"
          >
            Presets
          </button>
          <button
            type="button"
            onClick={() => onJumpTo('profile-section')}
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors cursor-pointer"
          >
            Profile
          </button>
          <button
            type="button"
            onClick={() => onJumpTo('breakdown-section')}
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors cursor-pointer"
          >
            Breakdown
          </button>
          <button
            type="button"
            onClick={() => onJumpTo('fine-print-section')}
            className="whitespace-nowrap shrink-0 hover:text-white transition-colors cursor-pointer"
          >
            Fine Print
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <button
          type="button"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5C518] px-4 text-xs font-semibold text-[#0B0D12] transition-all duration-150 hover:bg-[#FFD23F] active:scale-[0.98] disabled:opacity-65 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518]/60 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B0D12]"
        >
          {isAnalyzing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
          <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Upgrade'}</span>
        </button>
      </div>
    </header>
  );
}
