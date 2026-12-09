import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Download, FileText } from 'lucide-react';
import { buildProductionPackMarkdown, downloadTextFile } from '../lib/exportPack';
import type { StudioProjectState } from '../types/studio';
import { CopyButton } from './CopyPromptBox';
import { IngredientCard, ShotCardView } from './FlowCards';

interface ProductionPackStageProps {
  state: StudioProjectState;
  onAttachLocalPhoto: (ingredientId: string, dataUrl: string | undefined) => void;
  onBack: () => void;
}

type PackTab = 'all' | 'brief' | 'script' | 'storyboard' | 'ingredients' | 'shots' | 'guides';

const TABS: { id: PackTab; label: string }[] = [
  { id: 'all', label: 'Full Pack' },
  { id: 'brief', label: '1. Brief & Concept' },
  { id: 'script', label: '2. Script' },
  { id: 'storyboard', label: '3. Storyboard' },
  { id: 'ingredients', label: '4. Ingredients' },
  { id: 'shots', label: '5. Shot Cards' },
  { id: 'guides', label: '6–8. Flow Checklists' },
];

export function ProductionPackStage({
  state,
  onAttachLocalPhoto,
  onBack,
}: ProductionPackStageProps) {
  const [activeTab, setActiveTab] = useState<PackTab>('all');
  const [checkedConsistency, setCheckedConsistency] = useState<Record<number, boolean>>({});
  const [checkedCredits, setCheckedCredits] = useState<Record<number, boolean>>({});

  const {
    discovery,
    trendPulse,
    selectedTrendIds,
    skippedTrends,
    concepts,
    selectedConceptId,
    script,
    storyboard,
    flowData,
  } = state;

  const concept = concepts.find((c) => c.id === selectedConceptId);
  const selectedTrends = (trendPulse?.trends ?? []).filter((t) => selectedTrendIds.includes(t.id));

  const markdownPack = useMemo(() => buildProductionPackMarkdown(state), [state]);
  const safeSlug = (script?.title || concept?.title || 'ai-video-production-pack')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);

  const showSection = (tab: PackTab) => activeTab === 'all' || activeTab === tab;

  return (
    <div className="space-y-8">
      {/* Top Action Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                Step 7 · Master Execution Dashboard
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{discovery.aspectRatio}</span>
              <span aria-hidden="true">·</span>
              <span>{discovery.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{discovery.language}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Final Google Flow Production Pack
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Everything ordered sequentially for Google Flow — from Phase 1 Ingredients setup to
              Phase 2 scene generation and Phase 3 Scene Builder editing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <CopyButton
              text={markdownPack}
              label="Copy Full Production Pack (Markdown)"
              size="md"
              variant="primary"
            />
            <button
              type="button"
              onClick={() =>
                downloadTextFile(markdownPack, `${safeSlug}.md`, 'text/markdown;charset=utf-8')
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download .md</span>
            </button>
            <button
              type="button"
              onClick={() =>
                downloadTextFile(markdownPack, `${safeSlug}.txt`, 'text/plain;charset=utf-8')
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-sm font-medium text-slate-700 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4" />
              <span>Download .txt</span>
            </button>
          </div>
        </div>

        {/* Section Filter Tabs */}
        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 overflow-x-auto">
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 min-w-max">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION 1: Project Brief & Approved Concept */}
      {showSection('brief') && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-6">
          <div className="space-y-1">
            <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
              01 · Overview
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Project Brief & Approved Concept
            </h2>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 text-sm">
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Production Mode
              </dt>
              <dd className="text-slate-900 dark:text-white font-medium mt-1">
                {discovery.mode === 'ad'
                  ? 'AI Advertisement Creator'
                  : 'AI Reel Production Creator'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {discovery.mode === 'ad' ? 'Product & #1 Benefit' : 'Topic / Core Idea'}
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">
                {discovery.mode === 'ad' ? discovery.productAndBenefit : discovery.topicAndIdea}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {discovery.mode === 'ad' ? 'Target Customer' : 'Target Audience'}
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">
                {discovery.mode === 'ad' ? discovery.targetCustomer : discovery.targetAudience}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {discovery.mode === 'ad' ? 'Goal & CTA' : 'Viewer Takeaway'}
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">
                {discovery.mode === 'ad' ? discovery.goalAndCta : discovery.viewerTakeaway}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Platform & Ratio
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">
                {discovery.platform}{' '}
                <span className="font-mono text-xs text-blue-600 dark:text-blue-400">
                  ({discovery.aspectRatio})
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Look & Vibe
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">{discovery.lookAndVibe}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {discovery.mode === 'ad' ? 'Existing Assets' : 'Visual Anchor'}
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">
                {discovery.mode === 'ad' ? discovery.existingAssets : discovery.visualAnchor}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Trend Strategy
              </dt>
              <dd className="text-slate-900 dark:text-white mt-1">
                {skippedTrends || selectedTrends.length === 0
                  ? 'Evergreen (Timeless)'
                  : selectedTrends.map((t) => t.title).join(' · ')}
              </dd>
            </div>
          </dl>

          {concept && (
            <div className="pt-5 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Approved Concept: {concept.title}
              </h3>
              <dl className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Core Idea
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200 mt-1">{concept.coreIdea}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Opening Hook (First 3s)
                  </dt>
                  <dd className="text-slate-900 dark:text-white font-medium mt-1">
                    {concept.openingHook}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Visual Direction
                  </dt>
                  <dd className="text-slate-800 dark:text-slate-200 mt-1">
                    {concept.visualDirection}
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </section>
      )}

      {/* SECTION 2: Final Script & Time-Coded Voiceover Sequence */}
      {showSection('script') && script && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                02 · Spoken Track
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Final Script & Time-Coded Voiceover Sequence
              </h2>
            </div>
            <CopyButton
              label="Copy Voiceover"
              text={script.scenes
                .map((s) => `[${s.timecode}] ${s.voiceover}`)
                .join('\n')}
            />
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {script.scenes.map((line) => (
              <div
                key={line.sceneNumber}
                className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-3 text-sm"
              >
                <div className="lg:col-span-2 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  <div className="font-semibold text-blue-600 dark:text-blue-400">
                    Scene 0{line.sceneNumber}
                  </div>
                  <div>{line.timecode}</div>
                </div>
                <div className="lg:col-span-7 text-slate-900 dark:text-white leading-relaxed">
                  {line.voiceover}
                </div>
                <div className="lg:col-span-3 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-500 dark:text-slate-400 block mb-0.5">
                    On-Screen Text
                  </span>
                  {line.onScreenText}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Call to Action:{' '}
            </span>
            <span className="text-slate-900 dark:text-white">{script.callToAction}</span>
          </div>
        </section>
      )}

      {/* SECTION 3: Complete Storyboard Table */}
      {showSection('storyboard') && storyboard.length > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] overflow-hidden">
          <div className="p-6 sm:p-7 pb-4 space-y-1">
            <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
              03 · Shot Breakdown
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Complete Storyboard Table
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-y border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 whitespace-nowrap">Scene</th>
                  <th className="py-3 px-4 whitespace-nowrap">Duration</th>
                  <th className="py-3 px-4">Framing & Camera</th>
                  <th className="py-3 px-4">Visual & Action</th>
                  <th className="py-3 px-4">Lighting Mood</th>
                  <th className="py-3 px-4">Transition</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {storyboard.map((sc) => (
                  <tr
                    key={sc.sceneNumber}
                    className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/30"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                        0{sc.sceneNumber}
                      </div>
                      <div className="font-semibold text-slate-900 dark:text-white">{sc.title}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums whitespace-nowrap">
                      {sc.estimatedDuration}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 dark:text-slate-200 max-w-xs">
                      <div className="font-medium">{sc.cameraAngleAndFraming}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {sc.cameraMovement}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200 max-w-md">
                      {sc.action}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs">
                      {sc.lightingAndColorMood}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {sc.transition}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* SECTION 4: Phase 1 Ingredients */}
      {showSection('ingredients') && flowData && (
        <section className="space-y-4">
          <div className="space-y-1">
            <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
              04 · Phase 1 in Google Flow
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Phase 1: “Ingredients” Reference Image Prompts
            </h2>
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
      )}

      {/* SECTION 5: Phase 2 All Scene Shot Cards */}
      {showSection('shots') && flowData && (
        <section className="space-y-4">
          <div className="space-y-1">
            <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
              05 · Phase 2 in Google Flow
            </div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Phase 2: All Scene Shot Cards
            </h2>
          </div>
          <div className="space-y-5">
            {flowData.shotCards.map((card) => (
              <ShotCardView key={card.sceneNumber} card={card} />
            ))}
          </div>
        </section>
      )}

      {/* SECTIONS 6, 7, 8: Checklists & Scene Builder Sequence */}
      {showSection('guides') && flowData?.packExtras && (
        <div className="space-y-6">
          {/* 6. Character & Visual Consistency Checklist */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                06 · Quality Control
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Character & Visual Consistency Checklist
              </h2>
            </div>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {flowData.packExtras.consistencyChecklist.map((item, idx) => {
                const checked = Boolean(checkedConsistency[idx]);
                return (
                  <li key={idx} className="py-3 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedConsistency((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="w-full text-left flex items-start gap-3 cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          checked
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {item}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* 7. Phase 3: Google Flow Scene Builder & Editing Sequence */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-5">
            <div className="space-y-1">
              <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                07 · Phase 3 in Google Flow
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Phase 3: Google Flow Scene Builder & Editing Sequence
              </h2>
            </div>

            <ol className="divide-y divide-slate-100 dark:divide-slate-800">
              {flowData.packExtras.sceneBuilderSequence.map((item) => (
                <li
                  key={item.step}
                  className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-3"
                >
                  <div className="md:col-span-3 flex items-baseline gap-2">
                    <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                      Step 0{item.step}
                    </span>
                    <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
                      {item.title}
                    </span>
                  </div>
                  <div className="md:col-span-6 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {item.action}
                  </div>
                  <div className="md:col-span-3 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    <span className="font-semibold text-slate-700 dark:text-slate-300">Tip: </span>
                    {item.tip}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* 8. Beginner Production & Credit-Saving Checklist */}
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 sm:p-7 space-y-4">
            <div className="space-y-1">
              <div className="font-mono text-xs text-blue-600 dark:text-blue-400 tabular-nums">
                08 · Smart Rendering
              </div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Beginner Production & Credit-Saving Checklist (Fast Draft vs. Quality Render)
              </h2>
            </div>

            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {flowData.packExtras.creditSavingChecklist.map((tip, idx) => {
                const checked = Boolean(checkedCredits[idx]);
                const modeColor =
                  tip.mode === 'Fast Draft'
                    ? 'text-amber-700 dark:text-amber-400'
                    : tip.mode === 'Quality Render'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-blue-600 dark:text-blue-400';

                return (
                  <li key={idx} className="py-3.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() =>
                        setCheckedCredits((prev) => ({ ...prev, [idx]: !prev[idx] }))
                      }
                      className="w-full text-left flex items-start gap-3 cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          checked
                            ? 'bg-emerald-600 border-emerald-600 text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className={`font-mono text-xs font-semibold ${modeColor}`}>
                            [{tip.mode}]
                          </span>
                          <span
                            className={`font-semibold ${
                              checked
                                ? 'line-through text-slate-400 dark:text-slate-500'
                                : 'text-slate-900 dark:text-white'
                            }`}
                          >
                            {tip.title}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {tip.detail}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}

      {/* Bottom Back Link */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Scene Refinement</span>
        </button>
      </div>
    </div>
  );
}
