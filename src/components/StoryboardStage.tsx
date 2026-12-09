import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, RefreshCw } from 'lucide-react';
import type { StoryboardScene } from '../types/studio';

interface StoryboardStageProps {
  scenes: StoryboardScene[];
  aspectRatio: string;
  loading: boolean;
  error: string | null;
  onGenerateStoryboard: () => void;
  onProceedToFlow: () => void;
  onBack: () => void;
}

export function StoryboardStage({
  scenes,
  aspectRatio,
  loading,
  error,
  onGenerateStoryboard,
  onProceedToFlow,
  onBack,
}: StoryboardStageProps) {
  useEffect(() => {
    if (scenes.length === 0 && !loading && !error) {
      onGenerateStoryboard();
    }
  }, [scenes.length, loading, error, onGenerateStoryboard]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span className="font-medium text-blue-600 dark:text-blue-400">Step 4</span>
            <span aria-hidden="true">·</span>
            <span>5–8 Second Connected Scenes</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{aspectRatio}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Visual Storyboard
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Your approved script broken into shot-by-shot scenes with framing, camera movement,
            lighting mood, action, and transitions ready to convert into Google Flow prompts.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onGenerateStoryboard}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Building storyboard...' : 'Regenerate Storyboard'}</span>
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
            onClick={onGenerateStoryboard}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-5">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 space-y-4 animate-pulse"
            >
              <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[0, 1, 2, 3, 4, 5].map((c) => (
                  <div key={c} className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Structured Storyboard Cards */}
      {!loading && scenes.length > 0 && (
        <div className="space-y-6">
          {scenes.map((scene) => (
            <article
              key={scene.sceneNumber}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] overflow-hidden"
            >
              {/* Scene Top Bar */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-900/50">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    Scene 0{scene.sceneNumber}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                    {scene.title}
                  </h2>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <span className="font-mono font-medium text-slate-700 dark:text-slate-200">
                    {scene.estimatedDuration}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Purpose: {scene.purpose}</span>
                </div>
              </div>

              {/* Scene Details Grid */}
              <div className="p-6 space-y-6">
                {/* Primary Visual Description & Action */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Visual Description
                    </div>
                    <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                      {scene.visualDescription}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Action
                    </div>
                    <p className="text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                      {scene.action}
                    </p>
                  </div>
                </div>

                {/* Camera, Environment & Lighting Specs */}
                <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-5 border-t border-slate-100 dark:border-slate-800/80 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Subject & Environment
                    </dt>
                    <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                      {scene.subjectAndEnvironment}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Camera Angle & Framing
                    </dt>
                    <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                      {scene.cameraAngleAndFraming}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Camera Movement
                    </dt>
                    <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                      {scene.cameraMovement}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Lighting & Color Mood
                    </dt>
                    <dd className="text-slate-800 dark:text-slate-200 mt-1 leading-relaxed">
                      {scene.lightingAndColorMood}
                    </dd>
                  </div>
                </dl>

                {/* Audio, Text Overlay & Transition */}
                <dl className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-5 border-t border-slate-100 dark:border-slate-800/80 text-sm">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Voiceover / Dialogue
                    </dt>
                    <dd className="text-slate-900 dark:text-white mt-1 leading-relaxed">
                      “{scene.voiceoverOrDialogue}”
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      On-Screen Text
                    </dt>
                    <dd className="text-slate-900 dark:text-white font-medium mt-1 leading-relaxed">
                      {scene.onScreenText}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Transition to Next Scene
                    </dt>
                    <dd className="text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
                      {scene.transition}
                    </dd>
                  </div>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Footer Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Script</span>
        </button>

        <button
          type="button"
          disabled={scenes.length === 0 || loading}
          onClick={onProceedToFlow}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Generate Google Flow Prompts</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
