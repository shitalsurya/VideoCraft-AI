import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Download,
  Eye,
  Loader2,
  Pencil,
  RefreshCw,
  X,
} from 'lucide-react';
import { buildVaultCsv, downloadTextFile, isVaultItemReady } from '../lib/exportPack';
import type { VaultDiscoveryInput, VaultGoal, VaultPillar, VaultVideoItem } from '../types/studio';
import { CopyButton, CopyPromptBox } from './CopyPromptBox';

const GOAL_OPTIONS: { value: VaultGoal; description: string }[] = [
  {
    value: 'Promote my own service/home product',
    description: 'Turn your skill, handmade item, or local service into ready-to-post video ads.',
  },
  {
    value: 'Grow a faceless page',
    description: 'Build an audience with repeatable educational, story, or niche reels.',
  },
  {
    value: 'Offer AI video services to clients',
    description: 'Plan client campaigns and pitch ready-made video packs for monthly retainers.',
  },
];

const SKILL_QUICK_PICKS = [
  'Homemade sourdough bakery & weekly bread boxes',
  'At-home gel manicure kit for busy women',
  'Freelance bookkeeping for small cafe owners',
  'Quick 15-minute yoga coaching for desk workers',
];

const AUDIENCE_QUICK_PICKS = [
  'Busy working moms looking for time-saving ideas',
  'Small business owners wanting more local customers',
  'Gen-Z creators & students into daily routines',
  'Remote professionals aged 25–40 on Instagram',
];

const PILLAR_STYLE: Record<VaultPillar, string> = {
  'Problem & Myth-Buster': 'text-amber-700 dark:text-amber-300',
  'Behind-the-Scenes & Value': 'text-blue-700 dark:text-blue-300',
  'Offer & Trust Proof': 'text-emerald-700 dark:text-emerald-300',
};

interface ContentVaultStageProps {
  vaultDiscovery: VaultDiscoveryInput;
  vaultItems: VaultVideoItem[];
  loading: boolean;
  error: string | null;
  onUpdateVaultDiscovery: (patch: Partial<VaultDiscoveryInput>) => void;
  onGeneratePlan: () => void;
  onStartCardWorkflow: (item: VaultVideoItem) => void;
  onOpenClassicStudio: () => void;
}

export function ContentVaultStage({
  vaultDiscovery,
  vaultItems,
  loading,
  error,
  onUpdateVaultDiscovery,
  onGeneratePlan,
  onStartCardWorkflow,
  onOpenClassicStudio,
}: ContentVaultStageProps) {
  const [selectedWeek, setSelectedWeek] = useState<'All' | VaultVideoItem['week']>('All');
  const [showFormOverride, setShowFormOverride] = useState(false);
  const [previewItem, setPreviewItem] = useState<VaultVideoItem | null>(null);

  const hasPlan = vaultItems.length > 0;
  const showForm = !hasPlan || showFormOverride;
  const canGenerate =
    vaultDiscovery.skillOrProduct.trim().length > 0 &&
    vaultDiscovery.audience.trim().length > 0 &&
    Boolean(vaultDiscovery.primaryGoal);

  const readyCount = vaultItems.filter(isVaultItemReady).length;
  const filteredItems =
    selectedWeek === 'All'
      ? vaultItems
      : vaultItems.filter((item) => item.week === selectedWeek);

  const handleDownloadCsv = () => {
    const csv = buildVaultCsv(vaultItems, vaultDiscovery);
    const slug = (vaultDiscovery.skillOrProduct || '30-day-content-vault')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 40);
    downloadTextFile(csv, `${slug}-12-video-plan.csv`, 'text/csv;charset=utf-8');
  };

  return (
    <div className="space-y-8">
      {/* Header Section */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
            VideoCraft AI · 1-Month Content Strategy
          </div>
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            Step 1: Skill Discovery & 30-Day Content Vault
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Answer 3 quick questions to generate a 4-week, 12-video content plan built around
            rotating conversion pillars — then turn any card directly into a full script and
            Google Flow shot pack.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenClassicStudio}
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-end"
        >
          <span>Skip to Single Video Mode</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </section>

      {/* 3-Question Discovery Form */}
      {showForm && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Tell us about what you want to grow
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                Every week rotates through Problem & Myth-Buster, Behind-the-Scenes & Value, and
                Offer & Trust Proof.
              </p>
            </div>
            {hasPlan && (
              <button
                type="button"
                onClick={() => setShowFormOverride(false)}
                className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Q1: Skill, service, or home product */}
            <div className="space-y-2.5">
              <label
                htmlFor="vault-skill-input"
                className="block text-sm font-semibold text-slate-900 dark:text-white"
              >
                1. What skill, service, or home product do you offer?
              </label>
              <textarea
                id="vault-skill-input"
                rows={3}
                value={vaultDiscovery.skillOrProduct}
                onChange={(e) => onUpdateVaultDiscovery({ skillOrProduct: e.target.value })}
                placeholder="e.g., Homemade organic skincare balms for dry winter skin"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex flex-wrap gap-1.5">
                {SKILL_QUICK_PICKS.map((pick) => (
                  <button
                    key={pick}
                    type="button"
                    onClick={() => onUpdateVaultDiscovery({ skillOrProduct: pick })}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 hover:border-blue-500 text-xs text-slate-600 dark:text-slate-300 transition-colors cursor-pointer text-left"
                  >
                    {pick}
                  </button>
                ))}
              </div>
            </div>

            {/* Q2: Ideal buyer or audience */}
            <div className="space-y-2.5">
              <label
                htmlFor="vault-audience-input"
                className="block text-sm font-semibold text-slate-900 dark:text-white"
              >
                2. Who is your ideal buyer or audience?
              </label>
              <textarea
                id="vault-audience-input"
                rows={3}
                value={vaultDiscovery.audience}
                onChange={(e) => onUpdateVaultDiscovery({ audience: e.target.value })}
                placeholder="e.g., Busy remote workers looking for quick, clean morning routines"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <div className="flex flex-wrap gap-1.5">
                {AUDIENCE_QUICK_PICKS.map((pick) => (
                  <button
                    key={pick}
                    type="button"
                    onClick={() => onUpdateVaultDiscovery({ audience: pick })}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 hover:border-blue-500 text-xs text-slate-600 dark:text-slate-300 transition-colors cursor-pointer text-left"
                  >
                    {pick}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Q3: Primary goal */}
          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              3. What is your primary goal?
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {GOAL_OPTIONS.map((option) => {
                const active = vaultDiscovery.primaryGoal === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => onUpdateVaultDiscovery({ primaryGoal: option.value })}
                    aria-pressed={active}
                    className={`text-left rounded-xl border p-4 space-y-1 transition-colors cursor-pointer ${
                      active
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/35'
                        : 'border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/50 hover:border-blue-400'
                    }`}
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                      {option.value}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {option.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {/* Primary Action */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              All 12 video ideas are automatically saved in your browser so you can return anytime.
            </span>
            <button
              type="button"
              disabled={!canGenerate || loading}
              onClick={() => {
                setShowFormOverride(false);
                onGeneratePlan();
              }}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generating 12-Video Plan...</span>
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4" />
                  <span>Generate My 1-Month (12-Video) Plan</span>
                </>
              )}
            </button>
          </div>
        </section>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 animate-pulse">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-5 space-y-3"
            >
              <div className="h-3 w-28 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-5 w-4/5 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-10 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
              <div className="h-9 w-full rounded-xl bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </section>
      )}

      {/* Saved 12-Video Vault Grid */}
      {!loading && hasPlan && (
        <section className="space-y-5">
          {/* Vault Action Toolbar */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span className="font-semibold text-slate-900 dark:text-white">
                  30-Day Content Vault
                </span>
                <span aria-hidden="true">·</span>
                <span>{vaultItems.length} Video Ideas</span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                  {readyCount} of {vaultItems.length} Ready
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 truncate max-w-2xl">
                {vaultDiscovery.skillOrProduct} · For {vaultDiscovery.audience}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleDownloadCsv}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Google Sheets / Excel (.CSV)</span>
              </button>

              <button
                type="button"
                onClick={() => setShowFormOverride(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Answers</span>
              </button>

              <button
                type="button"
                disabled={!canGenerate}
                onClick={onGeneratePlan}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Regenerate</span>
              </button>
            </div>
          </div>

          {error && !showForm && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 p-3.5 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {/* Week Filter Tabs */}
          <div className="overflow-x-auto">
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-slate-900 min-w-max">
              {(['All', 'Week 1', 'Week 2', 'Week 3', 'Week 4'] as const).map((wk) => {
                const active = selectedWeek === wk;
                return (
                  <button
                    key={wk}
                    type="button"
                    onClick={() => setSelectedWeek(wk)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {wk === 'All' ? 'All 4 Weeks (12)' : wk}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Responsive Card Grid: 1 column mobile, 3 columns desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
            {filteredItems.map((item) => {
              const isReady = isVaultItemReady(item);
              const phase1Count = item.savedFlowData?.ingredients.length ?? 0;
              const phase2Count = item.savedFlowData?.shotCards.length ?? 0;
              return (
                <article
                  key={item.id}
                  className={`rounded-2xl border flex flex-col justify-between transition-colors ${
                    isReady
                      ? 'border-emerald-300 dark:border-emerald-800 bg-white dark:bg-[#131926]'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926]'
                  }`}
                >
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="font-mono font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                          {item.week} · #{item.id}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                          ·
                        </span>
                        <span className={`font-semibold ${PILLAR_STYLE[item.pillar]}`}>
                          {item.pillar}
                        </span>
                      </div>

                      {isReady && (
                        <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0">
                          Ready ✅
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {item.topic}
                    </h3>

                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      “{item.hook}”
                    </p>
                  </div>

                  <div className="p-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-2">
                    {isReady && (item.savedScript || item.savedFlowData) && (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="w-full py-2 px-3 rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 text-xs font-semibold text-emerald-800 dark:text-emerald-200 inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>
                          View Script, {phase1Count} Ref + {phase2Count} Scene Prompts
                        </span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onStartCardWorkflow(item)}
                      className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-blue-600 dark:hover:bg-blue-500 text-white text-sm font-semibold inline-flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span>Create Script & Prompts →</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Modal Preview for Saved Script & Prompts on a "Ready ✅" Card */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-preview-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[85vh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#131926] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#131926]/95 backdrop-blur-xs flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {previewItem.week} · #{previewItem.id} · {previewItem.pillar} · Ready ✅
                </div>
                <h2
                  id="vault-preview-title"
                  className="font-display text-xl font-bold text-slate-900 dark:text-white mt-0.5"
                >
                  {previewItem.topic}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {previewItem.savedScript && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Saved Script: {previewItem.savedScript.title}
                    </h3>
                    <CopyButton
                      label="Copy Script"
                      text={previewItem.savedScript.scenes
                        .map((s) => `[${s.timecode}] ${s.voiceover}`)
                        .join('\n')}
                    />
                  </div>
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                    {previewItem.savedScript.scenes.map((line) => (
                      <div key={line.sceneNumber} className="p-3.5 space-y-1">
                        <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                          Scene 0{line.sceneNumber} · {line.timecode}
                        </div>
                        <p className="text-slate-900 dark:text-white">{line.voiceover}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {previewItem.savedFlowData && (
                <>
                  {previewItem.savedFlowData.ingredients.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Phase 1: Reference Image Prompts ({previewItem.savedFlowData.ingredients.length}{' '}
                        Assets)
                      </h3>
                      <div className="space-y-3">
                        {previewItem.savedFlowData.ingredients.map((ing) => (
                          <div
                            key={ing.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-blue-700 dark:text-blue-300">
                                {ing.type}: {ing.name}
                              </span>
                              <span className="font-mono text-slate-500 dark:text-slate-400">
                                Aspect Ratio {ing.aspectRatio}
                              </span>
                            </div>
                            <CopyPromptBox label="Still Reference Image Prompt" content={ing.prompt} />
                            {ing.flowDrawerNote && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {ing.flowDrawerNote}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {previewItem.savedFlowData.shotCards.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                        Phase 2: Google Flow Scene Shot Cards ({previewItem.savedFlowData.shotCards.length}{' '}
                        Scenes)
                      </h3>
                      <div className="space-y-4">
                        {previewItem.savedFlowData.shotCards.map((card) => (
                          <div
                            key={card.sceneNumber}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                <span className="font-semibold text-slate-900 dark:text-white">
                                  Scene {card.sceneNumber}: {card.sceneTitle}
                                </span>
                                <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                                  {card.estimatedDuration} · {card.recommendedFlowMode} · Camera:{' '}
                                  {card.flowCameraControl}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400">
                                Attach Ingredients:{' '}
                                {card.ingredientsToAttach.length > 0
                                  ? card.ingredientsToAttach.join(', ')
                                  : 'None'}
                              </div>
                            </div>

                            <CopyPromptBox label="Main Video Prompt (Veo)" content={card.mainVideoPrompt} />

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <CopyPromptBox label="Start Frame Prompt" content={card.startFramePrompt} />
                              <CopyPromptBox label="End Frame Prompt" content={card.endFramePrompt} />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-3">
                                <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                  Veo Audio & SFX Cue
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {card.veoAudioAndSfxCue}
                                </p>
                              </div>
                              <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-3">
                                <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1">
                                  Continuity Check
                                </div>
                                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {card.continuityCheck}
                                </p>
                              </div>
                            </div>

                            {card.flowEditPrompt && (
                              <CopyPromptBox label="Flow Edit / Retouch Prompt" content={card.flowEditPrompt} />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
