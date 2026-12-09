import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, RefreshCw, Send } from 'lucide-react';
import type { ConceptCard } from '../types/studio';

interface ConceptsStageProps {
  concepts: ConceptCard[];
  selectedConceptId: string | null;
  loading: boolean;
  refiningId: string | null;
  error: string | null;
  onGenerateConcepts: () => void;
  onSelectConcept: (id: string) => void;
  onRefineConcept: (concept: ConceptCard, feedback: string) => Promise<void>;
  onProceedToScript: () => void;
  onBack: () => void;
}

export function ConceptsStage({
  concepts,
  selectedConceptId,
  loading,
  refiningId,
  error,
  onGenerateConcepts,
  onSelectConcept,
  onRefineConcept,
  onProceedToScript,
  onBack,
}: ConceptsStageProps) {
  const [feedbackMap, setFeedbackMap] = useState<Record<string, string>>({});

  useEffect(() => {
    if (concepts.length === 0 && !loading && !error) {
      onGenerateConcepts();
    }
  }, [concepts.length, loading, error, onGenerateConcepts]);

  const handleRefineSubmit = async (concept: ConceptCard) => {
    const fb = (feedbackMap[concept.id] || '').trim();
    if (!fb) return;
    await onRefineConcept(concept, fb);
    setFeedbackMap((prev) => ({ ...prev, [concept.id]: '' }));
  };

  const selectedConcept = concepts.find((c) => c.id === selectedConceptId);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-blue-600 dark:text-blue-400">
              Step 2 · Approval Gate
            </span>
            <span aria-hidden="true">·</span>
            <span>Choose 1 of 3 Creative Directions</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Creative Direction Concepts
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Compare three distinct storytelling angles. Refine any concept with plain-English
            feedback, then select your favorite to unlock Script Development.
          </p>
        </div>

        <button
          type="button"
          disabled={loading || !!refiningId}
          onClick={onGenerateConcepts}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Generating concepts...' : 'Generate 3 Fresh Concepts'}</span>
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 p-4 flex items-center justify-between gap-4"
        >
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={onGenerateConcepts}
            className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 space-y-4 animate-pulse"
            >
              <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-6 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-3 pt-2">
                {[0, 1, 2, 3, 4].map((row) => (
                  <div key={row} className="space-y-1.5">
                    <div className="h-2.5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
                  </div>
                ))}
              </div>
              <div className="h-10 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      )}

      {/* 3 Concept Cards */}
      {!loading && concepts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {concepts.map((concept, index) => {
            const isSelected = selectedConceptId === concept.id;
            const isRefining = refiningId === concept.id;

            return (
              <article
                key={concept.id}
                className={`rounded-2xl border flex flex-col justify-between transition-colors ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/35 dark:bg-blue-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926]'
                }`}
              >
                <div className="p-6 space-y-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-blue-600 dark:text-blue-400 tabular-nums">
                        Concept 0{index + 1}
                      </span>
                      {isSelected && (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <Check className="w-3.5 h-3.5" />
                          Selected
                        </span>
                      )}
                    </div>
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white leading-snug">
                      {concept.title}
                    </h2>
                  </div>

                  <dl className="space-y-4 text-sm">
                    <div>
                      <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Core Idea
                      </dt>
                      <dd className="text-slate-800 dark:text-slate-100 mt-0.5 leading-relaxed">
                        {concept.coreIdea}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Opening Hook (First 3s)
                      </dt>
                      <dd className="text-slate-800 dark:text-slate-100 mt-0.5 leading-relaxed font-medium">
                        {concept.openingHook}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Storytelling Approach
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-200 mt-0.5 leading-relaxed">
                        {concept.storytellingApproach}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Visual Direction
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-200 mt-0.5 leading-relaxed">
                        {concept.visualDirection}
                      </dd>
                    </div>

                    <div>
                      <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Suggested Ending
                      </dt>
                      <dd className="text-slate-700 dark:text-slate-200 mt-0.5 leading-relaxed">
                        {concept.suggestedEnding}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Card Footer Actions: Refine + Select */}
                <div className="p-6 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor={`refine-${concept.id}`}
                      className="block text-xs font-medium text-slate-500 dark:text-slate-400"
                    >
                      Refine Concept
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        id={`refine-${concept.id}`}
                        type="text"
                        disabled={isRefining}
                        value={feedbackMap[concept.id] ?? ''}
                        onChange={(e) =>
                          setFeedbackMap((prev) => ({ ...prev, [concept.id]: e.target.value }))
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleRefineSubmit(concept);
                          }
                        }}
                        placeholder="e.g., Make the hook bolder or warmer..."
                        className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                      <button
                        type="button"
                        disabled={isRefining || !(feedbackMap[concept.id] || '').trim()}
                        onClick={() => handleRefineSubmit(concept)}
                        aria-label={`Refine ${concept.title}`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shrink-0"
                      >
                        {isRefining ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isRefining}
                    onClick={() => onSelectConcept(concept.id)}
                    className={`w-full py-2.5 px-4 rounded-xl text-sm font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                      isSelected
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100'
                    }`}
                  >
                    {isSelected && <Check className="w-4 h-4" />}
                    <span>{isSelected ? 'Selected Concept' : 'Select This Concept'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Approval Gate Footer */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Trend Pulse</span>
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {!selectedConcept && (
            <span className="text-xs text-slate-500 dark:text-slate-400 self-center">
              Select a concept above to unlock Step 3 (Script Development)
            </span>
          )}
          <button
            type="button"
            disabled={!selectedConcept || loading || !!refiningId}
            onClick={onProceedToScript}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Approve Concept & Write Script</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
