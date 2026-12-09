import type { ChangeEvent } from 'react';
import { Camera, ImagePlus, Layers, Trash2, Volume2 } from 'lucide-react';
import type { FlowShotCard, IngredientAsset } from '../types/studio';
import { CopyPromptBox } from './CopyPromptBox';

interface IngredientCardProps {
  ingredient: IngredientAsset;
  onAttachLocalPhoto?: (id: string, dataUrl: string | undefined) => void;
  highlighted?: boolean;
}

export function IngredientCard({
  ingredient,
  onAttachLocalPhoto,
  highlighted = false,
}: IngredientCardProps) {
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !onAttachLocalPhoto) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAttachLocalPhoto(ingredient.id, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <article
      className={`rounded-2xl border p-6 space-y-4 transition-colors ${
        highlighted
          ? 'border-blue-600 bg-blue-50/30 dark:bg-blue-950/20'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926]'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-blue-600 dark:text-blue-400">
              {ingredient.type}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{ingredient.aspectRatio}</span>
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {ingredient.name}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {ingredient.purpose}
          </p>
        </div>
      </div>

      {/* Copy-Paste Reference Image Prompt */}
      <CopyPromptBox
        label="Reference Image Prompt (Paste into Imagen / Whisk / Image Generator)"
        content={ingredient.prompt}
      />

      {/* Optional Local Photo Attachment (for users with real product/brand photos) */}
      {onAttachLocalPhoto && (
        <div className="space-y-2.5">
          {ingredient.userUploadedImageUrl ? (
            <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900">
              <img
                src={ingredient.userUploadedImageUrl}
                alt={`Reference preview for ${ingredient.name}`}
                className="w-full max-h-56 object-cover"
              />
              <div className="px-3.5 py-2 flex items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 border-t border-slate-200 dark:border-slate-800 text-xs">
                <span className="text-slate-600 dark:text-slate-300 font-medium">
                  Your local reference photo attached
                </span>
                <button
                  type="button"
                  onClick={() => onAttachLocalPhoto(ingredient.id, undefined)}
                  className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 hover:underline font-medium cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          ) : (
            <label className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 text-xs text-slate-600 dark:text-slate-300 cursor-pointer transition-colors">
              <span className="inline-flex items-center gap-2 font-medium">
                <ImagePlus className="w-4 h-4 text-slate-400" />
                <span>Have a real photo? Attach local preview for reference</span>
              </span>
              <span className="font-semibold text-blue-600 dark:text-blue-400 whitespace-nowrap shrink-0">
                Upload Photo
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          )}
        </div>
      )}

      {/* Consistency & Flow Drawer Notes */}
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs">
        <div>
          <dt className="font-semibold text-slate-700 dark:text-slate-200">
            Visual Consistency Tip
          </dt>
          <dd className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
            {ingredient.consistencyTips}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-700 dark:text-slate-200">
            Google Flow Ingredients Drawer
          </dt>
          <dd className="text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
            {ingredient.flowDrawerNote}
          </dd>
        </div>
      </dl>
    </article>
  );
}

interface ShotCardViewProps {
  card: FlowShotCard;
  highlighted?: boolean;
}

export function ShotCardView({ card, highlighted = false }: ShotCardViewProps) {
  const modeStyle =
    card.recommendedFlowMode === 'Ingredients-to-Video'
      ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800'
      : card.recommendedFlowMode === 'Frames-to-Video'
      ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700';

  const hasStartFrame =
    Boolean(card.startFramePrompt?.trim()) &&
    !card.startFramePrompt.toLowerCase().startsWith('not required');
  const hasEndFrame =
    Boolean(card.endFramePrompt?.trim()) &&
    !card.endFramePrompt.toLowerCase().startsWith('not required');

  return (
    <article
      className={`rounded-2xl border overflow-hidden transition-colors ${
        highlighted
          ? 'border-blue-600 bg-blue-50/20 dark:bg-blue-950/15'
          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#131926]'
      }`}
    >
      {/* Top Spec Header */}
      <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-mono text-xs font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
              Scene 0{card.sceneNumber}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {card.sceneTitle}
            </h3>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {card.estimatedDuration}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">{card.modeRationale}</p>
        </div>

        {/* Recommended Flow Mode & Camera Control Badges */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${modeStyle}`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span>{card.recommendedFlowMode}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-medium text-slate-800 dark:text-slate-100 whitespace-nowrap">
            <Camera className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" />
            <span>Camera: {card.flowCameraControl}</span>
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 space-y-4">
        {/* Ingredients to Attach */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Ingredients to Attach:
          </span>
          {card.ingredientsToAttach.length > 0 ? (
            <span className="text-slate-700 dark:text-slate-300">
              {card.ingredientsToAttach.join('  ·  ')}
            </span>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">
              None required (generate directly via Text-to-Video)
            </span>
          )}
        </div>

        {/* Main Video Prompt */}
        <CopyPromptBox
          label="Main Video Prompt (Paste into Google Flow)"
          helperText="Clean visual & action description — camera motion is kept separate so it never conflicts with Flow Camera Controls."
          content={card.mainVideoPrompt}
        />

        {/* Start & End Frame Prompts (when applicable) */}
        {(hasStartFrame || hasEndFrame) && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {hasStartFrame && (
              <CopyPromptBox
                label="Start Frame Prompt"
                helperText="Use for opening still frame anchor"
                content={card.startFramePrompt}
              />
            )}
            {hasEndFrame && (
              <CopyPromptBox
                label="End Frame Prompt"
                helperText="Use for closing still frame anchor"
                content={card.endFramePrompt}
              />
            )}
          </div>
        )}

        {/* Flow Edit Prompt (if generated in Step 6) */}
        {card.flowEditPrompt && (
          <CopyPromptBox
            label="Google Flow Edit / Retouch Prompt"
            helperText="Use inside Flow's Edit tool to adjust an already-generated clip without regenerating from scratch."
            content={card.flowEditPrompt}
          />
        )}

        {/* Veo Native Audio & Continuity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
          <CopyPromptBox
            label="Veo Native Audio & SFX Cue"
            content={card.veoAudioAndSfxCue}
          />

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 p-4 space-y-1.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
              <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
              <span>Continuity Check</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {card.continuityCheck}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
