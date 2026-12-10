import {
  ArrowRight,
  Check,
  Coffee,
  Film,
  Megaphone,
  PlayCircle,
  RotateCcw,
  Sunrise,
} from 'lucide-react';
import type { ProductionMode } from '../types/studio';

export type SamplePresetId = 'sample_ad_cold_brew' | 'sample_reel_morning_focus';

interface WelcomeScreenProps {
  onSelectMode: (mode: ProductionMode) => void;
  onStartSample: (preset: SamplePresetId) => void;
  hasInProgressProject: boolean;
  savedProjectSummary: string;
  currentMode: ProductionMode;
  highestUnlockedStageLabel: string;
  onResumeProject: () => void;
  onResetProject: () => void;
}

const MODE_1_CHECKLIST = [
  'Product-consistent Flow Ingredients prompts',
  'High-converting Hook-to-CTA commercial script',
  'Scene-by-scene Veo camera & SFX shot cards',
];

const MODE_2_CHECKLIST = [
  'Consistent main character & visual anchor prompts',
  'Retention-focused storytelling or educational script',
  'Pacing, transitions, and Veo camera direction',
];

export function WelcomeScreen({
  onSelectMode,
  onStartSample,
  hasInProgressProject,
  savedProjectSummary,
  currentMode,
  highestUnlockedStageLabel,
  onResumeProject,
  onResetProject,
}: WelcomeScreenProps) {
  return (
    <div className="space-y-6">
      {/* Conditional Slim Resume Draft Banner */}
      {hasInProgressProject && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/80 dark:bg-blue-950/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0 text-xs sm:text-sm">
            <span className="font-semibold text-blue-700 dark:text-blue-300 whitespace-nowrap">
              Saved Draft ({currentMode === 'ad' ? 'Ad' : 'Reel'} · {highestUnlockedStageLabel}):
            </span>
            <span className="text-slate-700 dark:text-slate-200 truncate max-w-md">
              {savedProjectSummary}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onResumeProject}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PlayCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Resume Your Saved Project</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
            <button
              type="button"
              onClick={onResetProject}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 shrink-0" />
              <span>Start Fresh</span>
            </button>
          </div>
        </div>
      )}

      {/* Compact Hero Header & 1-Click Sample Projects */}
      <section className="max-w-4xl space-y-3.5">
        <div className="inline-flex items-center px-3 py-1 rounded-full border border-blue-200/90 dark:border-blue-800/80 bg-blue-50/80 dark:bg-blue-950/50 text-[11px] font-semibold tracking-wider text-blue-700 dark:text-blue-300">
          POWERED BY GEMINI • BUILT FOR GOOGLE FLOW
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.14]">
            From Idea to Production-Ready AI Video
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            Plan commercial ads and viral reels in minutes—complete with live web trends, visual
            storyboards, downloadable reference assets, and copy-paste Veo prompts.
          </p>
        </div>

        {/* Compact Instant Demo Action Bar */}
        <div className="pt-1 flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            New here? Test with a 1-click sample:
          </span>
          <button
            type="button"
            onClick={() => onStartSample('sample_ad_cold_brew')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131926] hover:border-blue-500 dark:hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-300 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Coffee className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Sample Ad: Cold Brew Coffee (15s)</span>
          </button>
          <button
            type="button"
            onClick={() => onStartSample('sample_reel_morning_focus')}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#131926] hover:border-purple-500 dark:hover:border-purple-400 hover:text-purple-600 dark:hover:text-purple-300 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Sunrise className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 shrink-0" />
            <span>Sample Reel: 3 Morning Focus Habits (30s)</span>
          </button>
        </div>
      </section>

      {/* Clean, Image-Free Interactive Mode Cards (Above the Fold) */}
      <section
        aria-label="Choose your production mode"
        className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch"
      >
        {/* MODE 1: AI ADVERTISEMENT CREATOR */}
        <button
          type="button"
          onClick={() => onSelectMode('ad')}
          className="group text-left flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] overflow-hidden hover:-translate-y-1 hover:border-blue-500 dark:hover:border-blue-500 hover:shadow-xl hover:shadow-slate-900/5 dark:hover:shadow-black/40 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="p-6 space-y-5 flex-1">
            {/* Top Row: 48x48 Icon Badge + MODE 1 Pill & Category Eyebrow */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                <Megaphone className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-700 dark:text-blue-300 text-[11px] font-bold tracking-wide">
                  MODE 1
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Product Ads • Brand Campaigns • Social Promos
                </p>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-1.5">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                MODE 1: AI ADVERTISEMENT CREATOR
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                Built for product ads, service promotions, and brand campaigns. Guides you from
                customer benefit and CTA to product-consistent Flow prompts.
              </p>
            </div>

            {/* Structured What You Get Checklist */}
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500">
                What you get
              </div>
              <ul className="space-y-2">
                {MODE_1_CHECKLIST.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Full-Width Action Footer */}
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 group-hover:bg-blue-600 transition-colors flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400 group-hover:text-white">
            <span>Start Advertisement Workflow</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>

        {/* MODE 2: AI REEL PRODUCTION CREATOR */}
        <button
          type="button"
          onClick={() => onSelectMode('reel')}
          className="group text-left flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] overflow-hidden hover:-translate-y-1 hover:border-purple-500 dark:hover:border-purple-500 hover:shadow-xl hover:shadow-slate-900/5 dark:hover:shadow-black/40 transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-600"
        >
          <div className="p-6 space-y-5 flex-1">
            {/* Top Row: 48x48 Icon Badge + MODE 2 Pill & Category Eyebrow */}
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
                <Film className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-purple-500/10 text-purple-700 dark:text-purple-300 text-[11px] font-bold tracking-wide">
                  MODE 2
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Cinematic Storytelling • Educational • Social Reels
                </p>
              </div>
            </div>

            {/* Title & Description */}
            <div className="space-y-1.5">
              <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                MODE 2: AI REEL PRODUCTION CREATOR
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                Built for cinematic storytelling, educational explainers, and shareable reels.
                Structures your hook, visual anchor, pacing, and Veo direction.
              </p>
            </div>

            {/* Structured What You Get Checklist */}
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-semibold tracking-wide text-slate-400 dark:text-slate-500">
                What you get
              </div>
              <ul className="space-y-2">
                {MODE_2_CHECKLIST.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200"
                  >
                    <Check className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom Full-Width Action Footer */}
          <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 group-hover:bg-purple-600 transition-colors flex items-center justify-between text-sm font-semibold text-purple-600 dark:text-purple-400 group-hover:text-white">
            <span>Start Reel Production Workflow</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </button>
      </section>

      {/* Compact 4-Step Workflow Strip & Google Flow Capability Note */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-5 sm:p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="space-y-1">
            <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              01 · Guided Brief & Trends
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Answer 8 simple questions
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Pick quick-start options and weave in live web trends or stay evergreen.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              02 · Concept & Script
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Approve direction before writing
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Choose from 3 creative angles, refine freely, and edit your time-coded script inline.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              03 · Storyboard & Flow Prompts
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Zero prompt engineering
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Get Ingredients image prompts, clean Veo shot cards, camera controls, and SFX cues.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              04 · Refine & Export Pack
            </div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Tweak single scenes cleanly
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Adjust any single scene without breaking continuity, then copy or download your pack.
            </p>
          </div>
        </div>

        <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <strong className="font-semibold text-slate-700 dark:text-slate-200">
            How this works with Google Flow:
          </strong>{' '}
          This studio creates production plans, reference assets, and Flow-ready prompts. Final
          video generation, timeline editing, and export happen inside Google Flow.
        </div>
      </section>
    </div>
  );
}
