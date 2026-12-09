import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  RefreshCw,
} from 'lucide-react';
import type { DiscoveryAnswers, TrendPulseData } from '../types/studio';

interface TrendPulseStageProps {
  discovery: DiscoveryAnswers;
  trendPulse: TrendPulseData | null;
  selectedTrendIds: string[];
  loading: boolean;
  error: string | null;
  onFetchTrends: () => void;
  onToggleTrend: (id: string) => void;
  onSkipEvergreen: () => void;
  onContinueWithTrends: () => void;
  onBack: () => void;
}

export function TrendPulseStage({
  discovery,
  trendPulse,
  selectedTrendIds,
  loading,
  error,
  onFetchTrends,
  onToggleTrend,
  onSkipEvergreen,
  onContinueWithTrends,
  onBack,
}: TrendPulseStageProps) {
  useEffect(() => {
    // Only auto-fetch once if no trends are cached in state yet.
    // Navigating back/forward reuses cached state until "Refresh Live Trends" is clicked.
    if (!trendPulse && !loading && !error) {
      onFetchTrends();
    }
  }, [trendPulse, loading, error, onFetchTrends]);

  const subjectLabel =
    discovery.mode === 'ad' ? discovery.productAndBenefit : discovery.topicAndIdea;
  const isEvergreenFallback = trendPulse?.sourceMode === 'evergreen_fallback';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-medium text-blue-600 dark:text-blue-400">Step 1.5</span>
            <span aria-hidden="true">·</span>
            {isEvergreenFallback ? (
              <span className="inline-flex items-center px-2 py-0.5 rounded-md border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 font-medium">
                Showing Evergreen Hook Angles
              </span>
            ) : (
              <span>Powered by Live Google Search Grounding</span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Live Trend & News Pulse
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
            Select one or more angles to weave into your creative direction for{' '}
            <span className="font-medium text-slate-900 dark:text-white">
              “{subjectLabel.slice(0, 90)}
              {subjectLabel.length > 90 ? '…' : ''}”
            </span>
            , or skip to keep your video timeless.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={onFetchTrends}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Searching live web...' : 'Refresh Live Trends'}</span>
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onFetchTrends}
              className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
            >
              Retry Search
            </button>
            <button
              type="button"
              onClick={onSkipEvergreen}
              className="px-3.5 py-1.5 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium cursor-pointer"
            >
              Skip to Evergreen
            </button>
          </div>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 space-y-4 animate-pulse"
            >
              <div className="h-3 w-36 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-6 w-3/4 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2">
                <div className="h-3.5 w-full rounded bg-slate-100 dark:bg-slate-800/80" />
                <div className="h-3.5 w-5/6 rounded bg-slate-100 dark:bg-slate-800/80" />
              </div>
              <div className="h-16 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60" />
            </div>
          ))}
        </div>
      )}

      {/* 3 Clickable Trend Cards */}
      {!loading && trendPulse && trendPulse.trends.length > 0 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {trendPulse.trends.map((trend, idx) => {
              const selected = selectedTrendIds.includes(trend.id);
              return (
                <button
                  key={trend.id}
                  type="button"
                  onClick={() => onToggleTrend(trend.id)}
                  aria-pressed={selected}
                  className={`text-left rounded-2xl border p-6 flex flex-col justify-between gap-5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    selected
                      ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/25'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] hover:border-blue-400 dark:hover:border-blue-500'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        0{idx + 1}. {trend.category}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                          selected
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {selected && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {trend.title}
                    </h2>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {trend.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      How to weave this in
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {trend.howToWeaveIn}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Grounded Web Sources */}
          {trendPulse.sources.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] px-5 py-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                <span>Live Web Sources Referenced</span>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                {trendPulse.sources.map((src) => (
                  <a
                    key={src.uri}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-2"
                  >
                    <span className="truncate max-w-[220px]">{src.title}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Discovery</span>
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            type="button"
            onClick={onSkipEvergreen}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Skip — Keep Video Evergreen (Timeless)
          </button>

          <button
            type="button"
            disabled={selectedTrendIds.length === 0 || loading}
            onClick={onContinueWithTrends}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <span>
              Weave {selectedTrendIds.length}{' '}
              {selectedTrendIds.length === 1 ? 'Trend' : 'Trends'} into Concepts
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
