import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import type { FlowProductionData } from '../types/studio';
import { IngredientCard, ShotCardView } from './FlowCards';

interface FlowPromptsStageProps {
  flowData: FlowProductionData | null;
  aspectRatio: string;
  loading: boolean;
  error: string | null;
  onGenerateFlowPrompts: () => void;
  onAttachLocalPhoto: (ingredientId: string, dataUrl: string | undefined) => void;
  onProceedToRefine: () => void;
  onJumpToPack: () => void;
  onBack: () => void;
}

export function FlowPromptsStage({
  flowData,
  aspectRatio,
  loading,
  error,
  onGenerateFlowPrompts,
  onAttachLocalPhoto,
  onProceedToRefine,
  onJumpToPack,
  onBack,
}: FlowPromptsStageProps) {
  useEffect(() => {
    if (!flowData && !loading && !error) {
      onGenerateFlowPrompts();
    }
  }, [flowData, loading, error, onGenerateFlowPrompts]);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="font-medium text-blue-600 dark:text-blue-400">Step 5</span>
            <span aria-hidden="true">·</span>
            <span>Google Flow Ready</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{aspectRatio}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Google Flow Asset & Scene Prompts
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Copy your Section A reference prompts to prepare your Ingredients drawer first, then run
            each Section B shot card cleanly inside Google Flow.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onGenerateFlowPrompts}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Generating Flow pack...' : 'Regenerate Flow Prompts'}</span>
        </button>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 p-4 flex items-center justify-between gap-4"
        >
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={onGenerateFlowPrompts}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-6 animate-pulse">
          <div className="h-6 w-72 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-56 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6"
              />
            ))}
          </div>
          <div className="h-6 w-64 rounded bg-slate-200 dark:bg-slate-800" />
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-72 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6"
            />
          ))}
        </div>
      )}

      {/* Generated Content */}
      {!loading && flowData && (
        <>
          {/* SECTION A: Ingredients Reference Image Prompts */}
          <section className="space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Section A · Phase 1 Preparation
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                “Ingredients” Reference Image Prompts
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
                Copy any prompt below into your preferred image generator (such as Google Whisk or
                Imagen) to save still reference images for Google Flow’s Ingredients drawer, or
                attach your own real product/brand photos below.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
              {flowData.ingredients.map((ing) => (
                <IngredientCard
                  key={ing.id}
                  ingredient={ing}
                  onAttachLocalPhoto={onAttachLocalPhoto}
                />
              ))}
            </div>
          </section>

          {/* SECTION B: Google Flow Shot Cards */}
          <section className="space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                Section B · Scene-by-Scene Generation
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Google Flow Shot Cards ({flowData.shotCards.length} Scenes)
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
                Each shot card separates the visual prompt from Flow’s native Camera Control setting
                and Veo audio cue so your generations stay clean and consistent.
              </p>
            </div>

            <div className="space-y-6">
              {flowData.shotCards.map((card) => (
                <ShotCardView key={card.sceneNumber} card={card} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Footer Navigation */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storyboard</span>
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            disabled={!flowData || loading}
            onClick={onJumpToPack}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
          >
            Skip Refinement → Final Pack
          </button>

          <button
            type="button"
            disabled={!flowData || loading}
            onClick={onProceedToRefine}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Refine Individual Scenes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
