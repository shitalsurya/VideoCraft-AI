import { useState } from 'react';
import { ArrowRight, Clapperboard, Film, PlayCircle } from 'lucide-react';
import type { ProductionMode, StageId } from '../types/studio';

interface WelcomeScreenProps {
  onSelectMode: (mode: ProductionMode) => void;
  hasInProgressProject: boolean;
  currentMode: ProductionMode;
  highestUnlockedStageLabel: string;
  onResumeProject: () => void;
  onJumpToStage?: (stage: StageId) => void;
}

const AD_IMAGE_PATH = '/src/assets/images/mode_ad_studio_1796809029715.jpg';
const REEL_IMAGE_PATH = '/src/assets/images/mode_reel_studio_1796809029672.jpg';

export function WelcomeScreen({
  onSelectMode,
  hasInProgressProject,
  currentMode,
  highestUnlockedStageLabel,
  onResumeProject,
}: WelcomeScreenProps) {
  const [adImgFailed, setAdImgFailed] = useState(false);
  const [reelImgFailed, setReelImgFailed] = useState(false);

  return (
    <div className="space-y-10">
      {/* Hero Intro */}
      <section className="max-w-3xl space-y-4">
        <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
          From Idea to Production-Ready AI Video
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
          AI VIDEO CREATIVE STUDIO
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
          Turn a plain-English idea into a complete creative concept, time-coded script, visual
          storyboard, and copy-pasteable Google Flow shot pack — no prompt engineering required.
        </p>

        {hasInProgressProject && (
          <div className="pt-2">
            <button
              type="button"
              onClick={onResumeProject}
              className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <PlayCircle className="w-4 h-4 shrink-0" />
              <span>
                Resume Your {currentMode === 'ad' ? 'Advertisement' : 'Reel'} Project (
                {highestUnlockedStageLabel})
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </section>

      {/* Two Large Clickable Mode Cards */}
      <section aria-label="Choose your production mode" className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* MODE 1: AI ADVERTISEMENT CREATOR */}
        <button
          type="button"
          onClick={() => onSelectMode('ad')}
          className="group text-left flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] overflow-hidden hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
            {!adImgFailed ? (
              <img
                src={AD_IMAGE_PATH}
                alt="Minimalist commercial product film studio with stone plinth and cinema lens"
                referrerPolicy="no-referrer"
                onError={() => setAdImgFailed(true)}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400">
                <Clapperboard className="w-10 h-10" />
                <span className="text-sm font-medium">Commercial Product Studio</span>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <span className="absolute bottom-3 left-4 text-xs font-medium text-white/95">
              Product Ads · Brand Campaigns · Social Promos
            </span>
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Mode 1
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                MODE 1: AI ADVERTISEMENT CREATOR
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Built for product ads, service promotions, brand campaigns, and high-converting
                social ads. Guides you from customer benefit and CTA to product-consistent Flow
                Ingredients.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400">
              <span>Start Advertisement Workflow</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>

        {/* MODE 2: AI REEL PRODUCTION CREATOR */}
        <button
          type="button"
          onClick={() => onSelectMode('reel')}
          className="group text-left flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] overflow-hidden hover:border-blue-500 dark:hover:border-blue-500 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
            {!reelImgFailed ? (
              <img
                src={REEL_IMAGE_PATH}
                alt="Cinematic documentary camera monitor framing a golden hour urban avenue"
                referrerPolicy="no-referrer"
                onError={() => setReelImgFailed(true)}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-500 dark:text-slate-400">
                <Film className="w-10 h-10" />
                <span className="text-sm font-medium">Storytelling & Reel Studio</span>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
            <span className="absolute bottom-3 left-4 text-xs font-medium text-white/95">
              Cinematic Storytelling · Educational · Social Reels
            </span>
          </div>

          <div className="p-6 flex-1 flex flex-col justify-between gap-5">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Mode 2
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                MODE 2: AI REEL PRODUCTION CREATOR
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Built for cinematic storytelling, educational explainers, and shareable social
                reels. Structures your hook, visual anchor, pacing, and scene-by-scene Veo camera
                direction.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-sm font-semibold text-blue-600 dark:text-blue-400">
              <span>Start Reel Production Workflow</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </button>
      </section>

      {/* Plain-English Workflow Overview + Capability Note */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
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
