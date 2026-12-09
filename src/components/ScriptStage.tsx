import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Loader2, RefreshCw, Wand2 } from 'lucide-react';
import type { ScriptData, ScriptSceneLine } from '../types/studio';
import { CopyButton } from './CopyPromptBox';

interface ScriptStageProps {
  script: ScriptData | null;
  conceptTitle: string;
  language: string;
  loading: boolean;
  error: string | null;
  onGenerateScript: (tweakInstruction?: string) => void;
  onUpdateScript: (updated: ScriptData) => void;
  onApproveAndContinue: () => void;
  onBack: () => void;
}

const QUICK_TWEAKS = [
  'Make the opening 3-second hook punchier',
  'Make the voiceover sound warmer and more conversational',
  'Tighten every line so pacing feels faster',
  'Strengthen the final call to action',
];

export function ScriptStage({
  script,
  conceptTitle,
  language,
  loading,
  error,
  onGenerateScript,
  onUpdateScript,
  onApproveAndContinue,
  onBack,
}: ScriptStageProps) {
  const [tweakInput, setTweakInput] = useState('');

  useEffect(() => {
    if (!script && !loading && !error) {
      onGenerateScript();
    }
  }, [script, loading, error, onGenerateScript]);

  const handleSceneChange = (index: number, patch: Partial<ScriptSceneLine>) => {
    if (!script) return;
    const nextScenes = script.scenes.map((scene, i) =>
      i === index ? { ...scene, ...patch } : scene
    );
    onUpdateScript({ ...script, scenes: nextScenes });
  };

  const handleTweakSubmit = () => {
    if (!tweakInput.trim()) return;
    onGenerateScript(tweakInput.trim());
    setTweakInput('');
  };

  const fullScriptCopyText = script
    ? [
        `${script.title} (${script.totalDuration} · ${script.language})`,
        '',
        `OPENING HOOK: ${script.openingHook}`,
        '',
        ...script.scenes.map(
          (s) =>
            `Scene ${s.sceneNumber} (${s.timecode}) [${s.speaker}]\nVO: ${s.voiceover}\nOn-Screen Text: ${s.onScreenText}`
        ),
        '',
        `CALL TO ACTION: ${script.callToAction}`,
      ].join('\n')
    : '';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-blue-600 dark:text-blue-400">Step 3</span>
            <span aria-hidden="true">·</span>
            <span>Concept: {conceptTitle}</span>
            <span aria-hidden="true">·</span>
            <span>Language: {language}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Script Development
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Edit any line directly inline, or use the AI tweak bar below to reshape tone and pacing
            before building your visual storyboard.
          </p>
        </div>

        {script && (
          <div className="flex items-center gap-2 shrink-0">
            <CopyButton text={fullScriptCopyText} label="Copy Script" size="md" />
            <button
              type="button"
              disabled={loading}
              onClick={() => onGenerateScript()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Regenerate</span>
            </button>
          </div>
        )}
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
            onClick={() => onGenerateScript()}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* AI Tweak Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-5 space-y-3">
        <label
          htmlFor="script-tweak-input"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          AI Regenerate / Tweak Script
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="script-tweak-input"
            type="text"
            disabled={loading}
            value={tweakInput}
            onChange={(e) => setTweakInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleTweakSubmit();
              }
            }}
            placeholder="Describe any change (e.g., 'Make it more playful and add a stronger discount mention at the end')"
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <button
            type="button"
            disabled={loading || !tweakInput.trim()}
            onClick={handleTweakSubmit}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-40 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
            <span>Apply Tweak</span>
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_TWEAKS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={loading}
              onClick={() => onGenerateScript(preset)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 hover:border-blue-500 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 space-y-5 animate-pulse">
          <div className="h-5 w-1/3 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-16 w-full rounded-xl bg-slate-100 dark:bg-slate-800/70" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
          ))}
        </div>
      )}

      {/* Editable Script Workspace */}
      {!loading && script && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] divide-y divide-slate-100 dark:divide-slate-800">
          {/* Script Metadata & Title */}
          <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1 flex-1">
              <input
                type="text"
                aria-label="Script title"
                value={script.title}
                onChange={(e) => onUpdateScript({ ...script, title: e.target.value })}
                className="font-display text-xl font-bold text-slate-900 dark:text-white bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-blue-600 focus:outline-none w-full pb-0.5"
              />
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>Duration: {script.totalDuration}</span>
                <span aria-hidden="true">·</span>
                <span>Language: {script.language}</span>
                <span aria-hidden="true">·</span>
                <span>Tone: {script.tone}</span>
                <span aria-hidden="true">·</span>
                <span>{script.scenes.length} Scenes</span>
              </div>
            </div>
          </div>

          {/* Opening Hook */}
          <div className="p-6 space-y-2">
            <label
              htmlFor="script-opening-hook"
              className="block text-xs font-semibold text-blue-600 dark:text-blue-400"
            >
              Opening Hook (First 3 Seconds)
            </label>
            <textarea
              id="script-opening-hook"
              rows={2}
              value={script.openingHook}
              onChange={(e) => onUpdateScript({ ...script, openingHook: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-4 py-3 text-sm sm:text-base font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Scene-by-Scene Voiceover & On-Screen Text */}
          <div className="p-6 space-y-5">
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Scene-by-Scene Voiceover / Dialogue & On-Screen Text (Click any field to edit)
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800/90">
              {script.scenes.map((scene, idx) => (
                <div key={scene.sceneNumber} className="py-5 first:pt-0 last:pb-0 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 text-xs">
                      <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                        Scene 0{scene.sceneNumber}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                        {scene.timecode}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{scene.speaker}</span>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Pacing: {scene.pacingNote}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2 space-y-1.5">
                      <label
                        htmlFor={`scene-vo-${idx}`}
                        className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                      >
                        Voiceover / Dialogue
                      </label>
                      <textarea
                        id={`scene-vo-${idx}`}
                        rows={2}
                        value={scene.voiceover}
                        onChange={(e) => handleSceneChange(idx, { voiceover: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor={`scene-text-${idx}`}
                        className="block text-xs font-medium text-slate-600 dark:text-slate-300"
                      >
                        On-Screen Text Suggestion
                      </label>
                      <textarea
                        id={`scene-text-${idx}`}
                        rows={2}
                        value={scene.onScreenText}
                        onChange={(e) => handleSceneChange(idx, { onScreenText: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Call to Action */}
          <div className="p-6 space-y-2">
            <label
              htmlFor="script-cta"
              className="block text-xs font-semibold text-blue-600 dark:text-blue-400"
            >
              Call to Action
            </label>
            <input
              id="script-cta"
              type="text"
              value={script.callToAction}
              onChange={(e) => onUpdateScript({ ...script, callToAction: e.target.value })}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/70 px-4 py-3 text-sm sm:text-base font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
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
          <span>Back to Concepts</span>
        </button>

        <button
          type="button"
          disabled={!script || loading}
          onClick={onApproveAndContinue}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <span>Approve Script & Build Storyboard</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
