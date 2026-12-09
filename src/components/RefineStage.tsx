import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, SlidersHorizontal } from 'lucide-react';
import type { FlowProductionData } from '../types/studio';
import { IngredientCard, ShotCardView } from './FlowCards';

interface RefineStageProps {
  flowData: FlowProductionData;
  refining: boolean;
  error: string | null;
  lastUpdatedLabel: string | null;
  onRefineScene: (sceneNumber: number, instruction: string, isFlowEditPrompt: boolean) => Promise<void>;
  onRefineIngredient: (ingredientId: string, instruction: string) => Promise<void>;
  onAttachLocalPhoto: (ingredientId: string, dataUrl: string | undefined) => void;
  onProceedToPack: () => void;
  onBack: () => void;
}

const SCENE_QUICK_ACTIONS = [
  {
    label: 'Change Camera Angle',
    instruction:
      'Change the camera angle and framing to create a fresher, more visually engaging composition while keeping continuity.',
    isFlowEdit: false,
  },
  {
    label: 'More Cinematic Lighting',
    instruction:
      'Upgrade the lighting and atmosphere for richer cinematic depth, natural contrast, and cohesive color mood.',
    isFlowEdit: false,
  },
  {
    label: 'Keep Character Consistent',
    instruction:
      'Tighten character appearance descriptors, wardrobe details, and Ingredients attachment to maximize identity consistency across clips.',
    isFlowEdit: false,
  },
  {
    label: 'More Realistic Action',
    instruction:
      'Make the physical motion, hand interaction, and micro-expressions feel more grounded, subtle, and physically believable in Veo.',
    isFlowEdit: false,
  },
  {
    label: 'Change Environment',
    instruction:
      'Refresh the surrounding background environment details while preserving the core subject, tone, and brand cohesion.',
    isFlowEdit: false,
  },
  {
    label: 'Generate Flow Edit Prompt',
    instruction:
      'Generate a surgical Google Flow Edit / Retouch prompt so the creator can tweak this clip directly in Flow without regenerating from scratch.',
    isFlowEdit: true,
  },
];

const INGREDIENT_QUICK_ACTIONS = [
  {
    label: 'More Cinematic Lighting',
    instruction: 'Enhance studio/natural lighting and realistic surface textures for cleaner Flow reference matching.',
  },
  {
    label: 'Cleaner Neutral Background',
    instruction: 'Simplify the background to make the subject isolate cleanly in Google Flow Ingredients.',
  },
  {
    label: 'More Realistic Details',
    instruction: 'Add grounded, photographic micro-details (fabric weave, skin texture, authentic materials) without looking synthetic.',
  },
  {
    label: 'Change Environment',
    instruction: 'Update the setting and prop mood while keeping alignment with the project vibe.',
  },
];

export function RefineStage({
  flowData,
  refining,
  error,
  lastUpdatedLabel,
  onRefineScene,
  onRefineIngredient,
  onAttachLocalPhoto,
  onProceedToPack,
  onBack,
}: RefineStageProps) {
  const defaultTarget =
    flowData.shotCards.length > 0
      ? `scene:${flowData.shotCards[0].sceneNumber}`
      : flowData.ingredients.length > 0
      ? `ingredient:${flowData.ingredients[0].id}`
      : '';

  const [selectedTarget, setSelectedTarget] = useState<string>(defaultTarget);
  const [customInstruction, setCustomInstruction] = useState('');

  const isIngredient = selectedTarget.startsWith('ingredient:');
  const targetKey = selectedTarget.replace(/^(scene|ingredient):/, '');

  const activeScene = !isIngredient
    ? flowData.shotCards.find((c) => String(c.sceneNumber) === targetKey) ?? flowData.shotCards[0]
    : null;
  const activeIngredient = isIngredient
    ? flowData.ingredients.find((i) => i.id === targetKey) ?? flowData.ingredients[0]
    : null;

  const handleRunRefinement = async (instruction: string, isFlowEdit = false) => {
    if (!instruction.trim()) return;
    if (isIngredient && activeIngredient) {
      await onRefineIngredient(activeIngredient.id, instruction.trim());
    } else if (!isIngredient && activeScene) {
      await onRefineScene(activeScene.sceneNumber, instruction.trim(), isFlowEdit);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-1.5 max-w-3xl">
        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-blue-600 dark:text-blue-400">Step 6</span>
          <span aria-hidden="true">·</span>
          <span>Surgical Single-Item Revisions</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          Modular Scene & Ingredient Refinement
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          Pick any single Scene or Ingredient below to tweak it independently. Every other scene and
          asset stays untouched.
        </p>
      </div>

      {/* Control Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926] p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
          <div className="space-y-1.5">
            <label
              htmlFor="refine-target-selector"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              1. Select a Single Scene or Ingredient to Refine
            </label>
            <select
              id="refine-target-selector"
              value={selectedTarget}
              disabled={refining}
              onChange={(e) => setSelectedTarget(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              <optgroup label="Google Flow Scene Shot Cards">
                {flowData.shotCards.map((card) => (
                  <option key={card.sceneNumber} value={`scene:${card.sceneNumber}`}>
                    Scene {card.sceneNumber}: {card.sceneTitle} ({card.recommendedFlowMode})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Ingredients Reference Assets">
                {flowData.ingredients.map((ing) => (
                  <option key={ing.id} value={`ingredient:${ing.id}`}>
                    {ing.type}: {ing.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {lastUpdatedLabel && (
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400 lg:justify-end pb-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{lastUpdatedLabel} — all other scenes preserved intact.</span>
            </div>
          )}
        </div>

        {/* Quick-Action Buttons */}
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            2. One-Click Quick Refinements
          </div>
          <div className="flex flex-wrap gap-2">
            {(!isIngredient ? SCENE_QUICK_ACTIONS : INGREDIENT_QUICK_ACTIONS).map((act) => (
              <button
                key={act.label}
                type="button"
                disabled={refining}
                onClick={() =>
                  handleRunRefinement(
                    act.instruction,
                    'isFlowEdit' in act ? Boolean(act.isFlowEdit) : false
                  )
                }
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer disabled:opacity-40"
              >
                {act.label}
              </button>
            ))}
          </div>
        </div>

        {/* Custom Change Input */}
        <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <label
            htmlFor="custom-refine-input"
            className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            Or Describe a Custom Change for This Item Only
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="custom-refine-input"
              type="text"
              disabled={refining}
              value={customInstruction}
              onChange={(e) => setCustomInstruction(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && customInstruction.trim()) {
                  e.preventDefault();
                  const text = customInstruction.trim();
                  setCustomInstruction('');
                  handleRunRefinement(text, false);
                }
              }}
              placeholder={
                isIngredient
                  ? 'e.g., Change jacket color to forest green and soften background blur'
                  : 'e.g., Slow down the product pour and add warm golden morning light through a window'
              }
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-4 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              disabled={refining || !customInstruction.trim()}
              onClick={() => {
                const text = customInstruction.trim();
                setCustomInstruction('');
                handleRunRefinement(text, false);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 disabled:opacity-40 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
            >
              {refining ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <SlidersHorizontal className="w-4 h-4" />
              )}
              <span>{refining ? 'Updating...' : 'Update Selected Item'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs text-red-700 dark:text-red-300"
          >
            {error}
          </div>
        )}
      </div>

      {/* Live Preview of Selected Item */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Selected Item Preview
          </span>
          {refining && (
            <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 font-medium">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Regenerating only this card...
            </span>
          )}
        </div>

        <div className={refining ? 'opacity-60 pointer-events-none transition-opacity' : ''}>
          {isIngredient && activeIngredient && (
            <IngredientCard
              ingredient={activeIngredient}
              onAttachLocalPhoto={onAttachLocalPhoto}
              highlighted
            />
          )}
          {!isIngredient && activeScene && <ShotCardView card={activeScene} highlighted />}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Flow Prompts</span>
        </button>

        <button
          type="button"
          disabled={refining}
          onClick={onProceedToPack}
          className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <span>Open Final Production Pack</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
