import { useEffect, useState, type ReactNode } from 'react';
import { Check, Lock, Moon, RotateCcw, Sun } from 'lucide-react';
import { STAGES, type StageId } from '../types/studio';

interface StudioShellProps {
  currentStage: StageId;
  highestUnlockedIndex: number;
  hasCompletedPack: boolean;
  onSelectStage: (stage: StageId) => void;
  onResetProject: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  hasActiveProject: boolean;
  children: ReactNode;
}

export function StudioShell({
  currentStage,
  highestUnlockedIndex,
  hasCompletedPack,
  onSelectStage,
  onResetProject,
  darkMode,
  onToggleDarkMode,
  hasActiveProject,
  children,
}: StudioShellProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [studioReady, setStudioReady] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/health')
      .then((res) => {
        if (active) setStudioReady(res.ok);
      })
      .catch(() => {
        if (active) setStudioReady(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0B0F17] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F1522]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectStage('vault')}
            className="font-display font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white truncate min-w-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            VideoCraft AI – Your AI-Powered Content Studio
          </button>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Subtle Connection Status Pill */}
            <div
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/80 text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0"
              title={studioReady ? 'Gemini backend connected' : 'Checking Gemini connection'}
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${
                  studioReady ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span>{studioReady ? 'Gemini Ready' : 'Connecting...'}</span>
            </div>

            {/* Reset Project Icon Button (visible when a project is in progress) */}
            {hasActiveProject && (
              <>
                {confirmReset ? (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-slate-600 dark:text-slate-300 hidden md:inline">
                      Reset draft?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmReset(false);
                        onResetProject();
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    aria-label="Reset Project"
                    title="Reset Project"
                    className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-red-600 dark:hover:text-red-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span className="hidden md:inline">Reset Project</span>
                  </button>
                )}
              </>
            )}

            {/* Dark / Light Studio Toggle */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Switch to light studio mode' : 'Switch to dark studio mode'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {darkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>

        {/* Persistent Smarter Stage Progress Bar */}
        <nav
          aria-label="Production workflow stages"
          className="border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/90 dark:bg-[#0B0F17]/90"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto">
            <ol className="flex items-center gap-1 py-2.5 min-w-max">
              {STAGES.map((stage, index) => {
                const isCurrent = stage.id === currentStage;
                const isUnlocked = index <= highestUnlockedIndex;
                const isCompleted =
                  isUnlocked &&
                  !isCurrent &&
                  (index < highestUnlockedIndex || (stage.id === 'pack' && hasCompletedPack));

                return (
                  <li key={stage.id} className="flex items-center">
                    <button
                      type="button"
                      disabled={!isUnlocked}
                      aria-current={isCurrent ? 'step' : undefined}
                      onClick={() => isUnlocked && onSelectStage(stage.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                        isCurrent
                          ? 'bg-blue-600 text-white shadow-xs font-semibold'
                          : isCompleted
                          ? 'bg-emerald-50/90 dark:bg-emerald-950/40 text-slate-800 dark:text-slate-100 border border-emerald-200/80 dark:border-emerald-800/70 hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50 cursor-pointer'
                          : isUnlocked
                          ? 'text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-slate-800 cursor-pointer'
                          : 'text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-75'
                      }`}
                    >
                      {isCompleted && (
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {!isUnlocked && (
                        <Lock className="w-3 h-3 text-slate-400 dark:text-slate-500 shrink-0" />
                      )}
                      <span>{stage.shortLabel}</span>
                    </button>
                    {index < STAGES.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="mx-1 text-slate-300 dark:text-slate-700 text-xs select-none"
                      >
                        ›
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
        </nav>
      </header>

      {/* Main Stage Workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7">
        {children}
      </main>

      {/* Subtle Capability Boundary Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0F1522] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <p className="leading-relaxed max-w-3xl">
            This studio creates production plans, reference assets, and Flow-ready prompts. Final
            video generation, timeline editing, and export happen inside Google Flow.
          </p>
          <span className="font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
            AI VIDEO CREATIVE STUDIO
          </span>
        </div>
      </footer>
    </div>
  );
}
