import { Code2, Gamepad2, Video } from 'lucide-react';
import type { StudentPreset } from '../types/analyzer.ts';

interface PresetBarProps {
  presets: StudentPreset[];
  activePresetId: string | null;
  onSelectPreset: (preset: StudentPreset) => void;
}

const PRESET_ICONS: Record<string, typeof Gamepad2> = {
  bgmi_grinder: Gamepad2,
  metro_coder: Code2,
  campus_creator: Video,
};

export function PresetBar({ presets, activePresetId, onSelectPreset }: PresetBarProps) {
  return (
    <section
      id="presets-section"
      aria-label="Quick student presets"
      className="mx-auto max-w-[1400px] px-4 pt-5 pb-2 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px] text-balance">
            iQOO 16 vs iQOO 16s Launch Analyzer
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Student launch-offer calculator with reducing-balance No-Cost EMI GST math and AI fine-print checks.
          </p>
        </div>
        <div className="text-xs text-slate-500 whitespace-nowrap shrink-0">
          India launch · Est. street prices · Live INR math
        </div>
      </div>

      {/* Interactive preset selector strip */}
      <div className="mt-4 flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
        {presets.map((preset) => {
          const Icon = PRESET_ICONS[preset.id] ?? Gamepad2;
          const isActive = preset.id === activePresetId;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onSelectPreset(preset)}
              className={`group flex min-h-[44px] items-center gap-2.5 rounded-xl px-4 py-2 text-left text-sm transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5C518]/60 ${
                isActive
                  ? 'border-[#F5C518]/70 bg-[#F5C518]/12 text-white'
                  : 'border-slate-800 bg-[#131722]/75 text-slate-300 hover:border-slate-700 hover:bg-[#191F2E]'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 transition-colors ${
                  isActive ? 'text-[#F5C518]' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              />
              <span className="font-medium">{preset.label}</span>
              <span
                className={`hidden sm:inline text-xs ${
                  isActive ? 'text-[#F5C518]/85' : 'text-slate-500'
                }`}
              >
                · {preset.shortTag}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
