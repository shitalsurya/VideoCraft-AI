import { useCallback, useEffect, useRef, useState } from 'react';
import { ConceptsStage } from './components/ConceptsStage';
import { ContentVaultStage } from './components/ContentVaultStage';
import { DiscoveryWizard } from './components/DiscoveryWizard';
import { FlowPromptsStage } from './components/FlowPromptsStage';
import { ProductionPackStage } from './components/ProductionPackStage';
import { RefineStage } from './components/RefineStage';
import { ScriptStage } from './components/ScriptStage';
import { StoryboardStage } from './components/StoryboardStage';
import { StudioShell } from './components/StudioShell';
import { TrendPulseStage } from './components/TrendPulseStage';
import { WelcomeScreen, type SamplePresetId } from './components/WelcomeScreen';
import {
  fetchConcepts,
  fetchContentVaultPlan,
  fetchFlowPrompts,
  fetchRefinedConcept,
  fetchScript,
  fetchStoryboard,
  fetchTrendPulse,
  refineFlowIngredient,
  refineFlowScene,
} from './lib/api';
import {
  INITIAL_PROJECT_STATE,
  STAGES,
  type ConceptCard,
  type DiscoveryAnswers,
  type ProductionMode,
  type ScriptData,
  type StageId,
  type StudioProjectState,
  type VaultDiscoveryInput,
  type VaultVideoItem,
} from './types/studio';

const STORAGE_KEY = 'ai_video_creative_studio_project_v1';
const VAULT_STORAGE_KEY = 'ai_video_creative_studio_vault_v1';
const THEME_KEY = 'ai_video_creative_studio_theme_v1';

const INITIAL_VAULT_DISCOVERY: VaultDiscoveryInput = {
  skillOrProduct: '',
  audience: '',
  primaryGoal: 'Promote my own service/home product',
};

interface SavedVaultData {
  discovery: VaultDiscoveryInput;
  items: VaultVideoItem[];
}

function loadSavedVault(): SavedVaultData {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return { discovery: INITIAL_VAULT_DISCOVERY, items: [] };
    const parsed = JSON.parse(raw) as Partial<SavedVaultData>;
    return {
      discovery: {
        ...INITIAL_VAULT_DISCOVERY,
        ...(parsed.discovery ?? {}),
      },
      items: Array.isArray(parsed.items) ? parsed.items : [],
    };
  } catch {
    return { discovery: INITIAL_VAULT_DISCOVERY, items: [] };
  }
}

function stageIndex(id: StageId): number {
  return STAGES.findIndex((s) => s.id === id);
}

function isFlowDataComplete(flowData: StudioProjectState['flowData'] | undefined): boolean {
  return Boolean(
    flowData &&
      flowData.ingredients.length > 0 &&
      flowData.shotCards.length > 0
  );
}

function loadSavedState(): StudioProjectState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PROJECT_STATE;
    const parsed = JSON.parse(raw) as Partial<StudioProjectState>;
    return {
      ...INITIAL_PROJECT_STATE,
      ...parsed,
      discovery: {
        ...INITIAL_PROJECT_STATE.discovery,
        ...(parsed.discovery ?? {}),
      },
    };
  } catch {
    return INITIAL_PROJECT_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<StudioProjectState>(loadSavedState);
  const [vault, setVault] = useState<SavedVaultData>(loadSavedVault);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore
    }
    return false;
  });

  // Loading & error states per stage
  const [vaultLoading, setVaultLoading] = useState(false);
  const [vaultError, setVaultError] = useState<string | null>(null);

  const [trendsLoading, setTrendsLoading] = useState(false);
  const [trendsError, setTrendsError] = useState<string | null>(null);
  const trendsInFlightRef = useRef(false);

  const [conceptsLoading, setConceptsLoading] = useState(false);
  const [conceptsError, setConceptsError] = useState<string | null>(null);
  const [refiningConceptId, setRefiningConceptId] = useState<string | null>(null);

  const [scriptLoading, setScriptLoading] = useState(false);
  const [scriptError, setScriptError] = useState<string | null>(null);

  const [storyboardLoading, setStoryboardLoading] = useState(false);
  const [storyboardError, setStoryboardError] = useState<string | null>(null);

  const [flowLoading, setFlowLoading] = useState(false);
  const [flowError, setFlowError] = useState<string | null>(null);

  const [refiningItem, setRefiningItem] = useState(false);
  const [refineError, setRefineError] = useState<string | null>(null);
  const [lastRefinedLabel, setLastRefinedLabel] = useState<string | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

  // Persist project state cleanly to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors (e.g., if user attaches a very large local photo)
    }
  }, [state]);

  // Persist 30-Day Content Vault in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(vault));
    } catch {
      // ignore storage quota errors
    }
  }, [vault]);

  const handleUpdateVaultDiscovery = (patch: Partial<VaultDiscoveryInput>) => {
    setVault((prev) => ({
      ...prev,
      discovery: { ...prev.discovery, ...patch },
    }));
  };

  const handleGenerateVaultPlan = async () => {
    setVaultLoading(true);
    setVaultError(null);
    try {
      const items = await fetchContentVaultPlan(vault.discovery);
      setVault((prev) => ({
        ...prev,
        items,
      }));
    } catch (err) {
      setVaultError(err instanceof Error ? err.message : 'Unable to generate your 12-video plan.');
    } finally {
      setVaultLoading(false);
    }
  };

  const handleStartVaultCardWorkflow = (item: VaultVideoItem) => {
    const mode: ProductionMode =
      vault.discovery.primaryGoal === 'Grow a faceless page' ? 'reel' : 'ad';
    const goalAndCta =
      vault.discovery.primaryGoal === 'Offer AI video services to clients'
        ? 'Book a Call'
        : vault.discovery.primaryGoal === 'Grow a faceless page'
        ? 'Sign Up / Follow'
        : 'Shop Online';
    const lookAndVibe =
      item.pillar === 'Problem & Myth-Buster'
        ? 'Bold & energetic commercial'
        : item.pillar === 'Behind-the-Scenes & Value'
        ? 'Warm & friendly lifestyle'
        : 'Clean modern studio';

    const prefilledDiscovery: DiscoveryAnswers = {
      ...INITIAL_PROJECT_STATE.discovery,
      mode,
      productAndBenefit: `${item.topic} — Hook: ${item.hook} (Offering: ${vault.discovery.skillOrProduct})`,
      targetCustomer: vault.discovery.audience,
      goalAndCta,
      existingAssets: 'Generate everything from scratch',
      topicAndIdea: `${item.topic} — Opening hook: ${item.hook}`,
      targetAudience: vault.discovery.audience,
      viewerTakeaway: item.pillar === 'Offer & Trust Proof' ? 'Follow for more' : 'Save & share',
      visualAnchor:
        vault.discovery.primaryGoal === 'Grow a faceless page'
          ? 'Purely scenic / object visuals'
          : 'Consistent main character/host',
      platform: 'Reels / Shorts / TikTok (Auto-sets 9:16)',
      aspectRatio: '9:16',
      duration: '30s Standard',
      language: 'English',
      lookAndVibe,
    };

    setTrendsError(null);
    setConceptsError(null);
    setScriptError(null);
    setStoryboardError(null);
    setFlowError(null);
    setRefineError(null);
    setLastRefinedLabel(null);

    setState({
      ...INITIAL_PROJECT_STATE,
      currentStage: 'discovery',
      highestUnlockedIndex: stageIndex('trends'),
      activeVaultItemId: item.id,
      discovery: prefilledDiscovery,
      discoveryStepIndex: 7,
      discoveryCompleted: true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = useCallback((target: StageId) => {
    setState((prev) => ({
      ...prev,
      currentStage: target,
      highestUnlockedIndex: Math.max(prev.highestUnlockedIndex, stageIndex(target)),
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectMode = (mode: ProductionMode) => {
    setState((prev) => ({
      ...prev,
      currentStage: 'discovery',
      highestUnlockedIndex: Math.max(prev.highestUnlockedIndex, stageIndex('discovery')),
      discovery: {
        ...prev.discovery,
        mode,
      },
      discoveryStepIndex: prev.discovery.mode === mode ? prev.discoveryStepIndex : 0,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartSample = (preset: SamplePresetId) => {
    const sampleDiscovery: DiscoveryAnswers =
      preset === 'sample_ad_cold_brew'
        ? {
            ...INITIAL_PROJECT_STATE.discovery,
            mode: 'ad',
            productAndBenefit:
              'Artisanal Cold Brew Coffee — smooth, cafe-grade iced coffee at home in 10 seconds',
            targetCustomer: 'Busy remote workers',
            goalAndCta: 'Shop Online',
            existingAssets: 'I have real product/brand photos for Flow Ingredients',
            platform: 'Reels / Shorts / TikTok (Auto-sets 9:16)',
            aspectRatio: '9:16',
            duration: '15s Punchy Hook',
            language: 'English',
            lookAndVibe: 'Bold & energetic commercial',
          }
        : {
            ...INITIAL_PROJECT_STATE.discovery,
            mode: 'reel',
            topicAndIdea: '3 Morning Habits That Double Your Focus',
            targetAudience: 'Students & young professionals',
            viewerTakeaway: 'Save & share',
            visualAnchor: 'Consistent main character/host',
            platform: 'Reels / Shorts / TikTok (Auto-sets 9:16)',
            aspectRatio: '9:16',
            duration: '30s Standard',
            language: 'English',
            lookAndVibe: 'Warm & friendly lifestyle',
          };

    setTrendsError(null);
    setConceptsError(null);
    setScriptError(null);
    setStoryboardError(null);
    setFlowError(null);
    setRefineError(null);
    setLastRefinedLabel(null);

    setState({
      ...INITIAL_PROJECT_STATE,
      currentStage: 'discovery',
      highestUnlockedIndex: stageIndex('trends'),
      discovery: sampleDiscovery,
      discoveryStepIndex: 7,
      discoveryCompleted: true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProject = () => {
    setState(INITIAL_PROJECT_STATE);
    setTrendsError(null);
    setConceptsError(null);
    setScriptError(null);
    setStoryboardError(null);
    setFlowError(null);
    setRefineError(null);
    setLastRefinedLabel(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateDiscovery = (patch: Partial<DiscoveryAnswers>) => {
    setState((prev) => ({
      ...prev,
      discovery: { ...prev.discovery, ...patch },
    }));
  };

  // Step 1.5 — Fetch Live Trends (cached in state; only re-called on explicit Refresh)
  const handleFetchTrends = useCallback(async () => {
    if (trendsInFlightRef.current) return;
    trendsInFlightRef.current = true;
    setTrendsLoading(true);
    setTrendsError(null);
    try {
      const data = await fetchTrendPulse(state.discovery);
      setState((prev) => ({
        ...prev,
        trendPulse: data,
      }));
    } catch (err) {
      setTrendsError(err instanceof Error ? err.message : 'Unable to fetch live trends.');
    } finally {
      trendsInFlightRef.current = false;
      setTrendsLoading(false);
    }
  }, [state.discovery]);

  const handleToggleTrend = (id: string) => {
    setState((prev) => {
      const exists = prev.selectedTrendIds.includes(id);
      return {
        ...prev,
        skippedTrends: false,
        selectedTrendIds: exists
          ? prev.selectedTrendIds.filter((t) => t !== id)
          : [...prev.selectedTrendIds, id],
      };
    });
  };

  // Step 2 — Generate & Refine Concepts
  const handleGenerateConcepts = useCallback(async () => {
    setConceptsLoading(true);
    setConceptsError(null);
    try {
      const selectedTrends = state.skippedTrends
        ? []
        : (state.trendPulse?.trends ?? []).filter((t) => state.selectedTrendIds.includes(t.id));
      const concepts = await fetchConcepts(state.discovery, selectedTrends);
      setState((prev) => ({
        ...prev,
        concepts,
        selectedConceptId: null,
      }));
    } catch (err) {
      setConceptsError(err instanceof Error ? err.message : 'Unable to generate concepts.');
    } finally {
      setConceptsLoading(false);
    }
  }, [state.discovery, state.selectedTrendIds, state.skippedTrends, state.trendPulse]);

  const handleRefineConcept = async (concept: ConceptCard, feedback: string) => {
    setRefiningConceptId(concept.id);
    setConceptsError(null);
    try {
      const updated = await fetchRefinedConcept(state.discovery, concept, feedback);
      setState((prev) => ({
        ...prev,
        concepts: prev.concepts.map((c) => (c.id === concept.id ? updated : c)),
      }));
    } catch (err) {
      setConceptsError(err instanceof Error ? err.message : 'Unable to refine concept.');
    } finally {
      setRefiningConceptId(null);
    }
  };

  // Step 3 — Generate / Tweak Script
  const handleGenerateScript = useCallback(
    async (tweakInstruction?: string) => {
      const selectedConcept = state.concepts.find((c) => c.id === state.selectedConceptId);
      if (!selectedConcept) return;
      setScriptLoading(true);
      setScriptError(null);
      try {
        const selectedTrends = state.skippedTrends
          ? []
          : (state.trendPulse?.trends ?? []).filter((t) => state.selectedTrendIds.includes(t.id));
        const script = await fetchScript({
          discovery: state.discovery,
          concept: selectedConcept,
          selectedTrends,
          tweakInstruction,
          existingScript: tweakInstruction && state.script ? state.script : undefined,
        });
        setState((prev) => ({ ...prev, script }));
        if (state.activeVaultItemId != null) {
          const targetId = state.activeVaultItemId;
          setVault((prev) => ({
            ...prev,
            items: prev.items.map((item) =>
              item.id === targetId
                ? {
                    ...item,
                    savedScript: script,
                    status: isFlowDataComplete(item.savedFlowData)
                      ? 'ready'
                      : item.status ?? 'pending',
                    updatedAt: new Date().toISOString(),
                  }
                : item
            ),
          }));
        }
      } catch (err) {
        setScriptError(err instanceof Error ? err.message : 'Unable to generate script.');
      } finally {
        setScriptLoading(false);
      }
    },
    [
      state.activeVaultItemId,
      state.concepts,
      state.selectedConceptId,
      state.discovery,
      state.skippedTrends,
      state.trendPulse,
      state.selectedTrendIds,
      state.script,
    ]
  );

  // Step 4 — Generate Storyboard
  const handleGenerateStoryboard = useCallback(async () => {
    const selectedConcept = state.concepts.find((c) => c.id === state.selectedConceptId);
    if (!selectedConcept || !state.script) return;
    setStoryboardLoading(true);
    setStoryboardError(null);
    try {
      const scenes = await fetchStoryboard({
        discovery: state.discovery,
        concept: selectedConcept,
        script: state.script,
      });
      setState((prev) => ({ ...prev, storyboard: scenes }));
    } catch (err) {
      setStoryboardError(err instanceof Error ? err.message : 'Unable to build storyboard.');
    } finally {
      setStoryboardLoading(false);
    }
  }, [state.concepts, state.selectedConceptId, state.discovery, state.script]);

  // Step 5 — Generate Flow Prompts & Pack Extras
  const handleGenerateFlowPrompts = useCallback(async () => {
    const selectedConcept = state.concepts.find((c) => c.id === state.selectedConceptId);
    if (!selectedConcept || !state.script || state.storyboard.length === 0) return;
    setFlowLoading(true);
    setFlowError(null);
    try {
      const flowData = await fetchFlowPrompts({
        discovery: state.discovery,
        concept: selectedConcept,
        script: state.script,
        storyboard: state.storyboard,
      });
      setState((prev) => ({
        ...prev,
        flowData,
        highestUnlockedIndex: Math.max(prev.highestUnlockedIndex, stageIndex('pack')),
      }));
      if (state.activeVaultItemId != null) {
        const targetId = state.activeVaultItemId;
        setVault((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  savedScript: state.script ?? item.savedScript,
                  savedFlowData: flowData,
                  status: isFlowDataComplete(flowData) ? 'ready' : 'pending',
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }));
      }
    } catch (err) {
      setFlowError(err instanceof Error ? err.message : 'Unable to generate Google Flow prompts.');
    } finally {
      setFlowLoading(false);
    }
  }, [
    state.activeVaultItemId,
    state.concepts,
    state.selectedConceptId,
    state.discovery,
    state.script,
    state.storyboard,
  ]);

  const handleAttachLocalPhoto = (ingredientId: string, dataUrl: string | undefined) => {
    setState((prev) => {
      if (!prev.flowData) return prev;
      return {
        ...prev,
        flowData: {
          ...prev.flowData,
          ingredients: prev.flowData.ingredients.map((ing) =>
            ing.id === ingredientId ? { ...ing, userUploadedImageUrl: dataUrl } : ing
          ),
        },
      };
    });
  };

  // Step 6 — Single-Scene & Single-Ingredient Modular Refinement
  const handleRefineScene = async (
    sceneNumber: number,
    instruction: string,
    isFlowEditPrompt: boolean
  ) => {
    if (!state.flowData) return;
    const targetCard = state.flowData.shotCards.find((c) => c.sceneNumber === sceneNumber);
    if (!targetCard) return;

    setRefiningItem(true);
    setRefineError(null);
    try {
      const updated = await refineFlowScene({
        discovery: state.discovery,
        shotCard: targetCard,
        allIngredients: state.flowData.ingredients,
        instruction,
        isFlowEditPrompt,
      });
      const nextFlowData = {
        ...state.flowData,
        shotCards: state.flowData.shotCards.map((c) =>
          c.sceneNumber === sceneNumber ? updated : c
        ),
      };
      setState((prev) => ({
        ...prev,
        flowData: nextFlowData,
      }));
      if (state.activeVaultItemId != null) {
        const targetId = state.activeVaultItemId;
        setVault((vPrev) => ({
          ...vPrev,
          items: vPrev.items.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  savedScript: state.script ?? item.savedScript,
                  savedFlowData: nextFlowData,
                  status: isFlowDataComplete(nextFlowData) ? 'ready' : 'pending',
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }));
      }
      setLastRefinedLabel(`Updated Scene ${sceneNumber} (${updated.sceneTitle})`);
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Unable to refine this scene.');
    } finally {
      setRefiningItem(false);
    }
  };

  const handleRefineIngredient = async (ingredientId: string, instruction: string) => {
    if (!state.flowData) return;
    const targetIng = state.flowData.ingredients.find((i) => i.id === ingredientId);
    if (!targetIng) return;

    setRefiningItem(true);
    setRefineError(null);
    try {
      const updated = await refineFlowIngredient({
        discovery: state.discovery,
        ingredient: targetIng,
        instruction,
      });
      const nextFlowData = {
        ...state.flowData,
        ingredients: state.flowData.ingredients.map((i) =>
          i.id === ingredientId ? updated : i
        ),
      };
      setState((prev) => ({
        ...prev,
        flowData: nextFlowData,
      }));
      if (state.activeVaultItemId != null) {
        const targetId = state.activeVaultItemId;
        setVault((vPrev) => ({
          ...vPrev,
          items: vPrev.items.map((item) =>
            item.id === targetId
              ? {
                  ...item,
                  savedScript: state.script ?? item.savedScript,
                  savedFlowData: nextFlowData,
                  status: isFlowDataComplete(nextFlowData) ? 'ready' : 'pending',
                  updatedAt: new Date().toISOString(),
                }
              : item
          ),
        }));
      }
      setLastRefinedLabel(`Updated ${updated.type}: ${updated.name}`);
    } catch (err) {
      setRefineError(err instanceof Error ? err.message : 'Unable to refine this Ingredient.');
    } finally {
      setRefiningItem(false);
    }
  };

  const selectedConcept = state.concepts.find((c) => c.id === state.selectedConceptId);
  const highestStageObj = STAGES[Math.min(state.highestUnlockedIndex, STAGES.length - 1)];
  const savedProjectSummary =
    state.discovery.mode === 'ad'
      ? state.discovery.productAndBenefit || 'In-progress advertisement project'
      : state.discovery.topicAndIdea || 'In-progress reel production project';

  const activeVaultItem =
    state.activeVaultItemId != null
      ? vault.items.find((item) => item.id === state.activeVaultItemId) ?? null
      : null;

  return (
    <StudioShell
      currentStage={state.currentStage}
      highestUnlockedIndex={state.highestUnlockedIndex}
      hasCompletedPack={Boolean(state.flowData)}
      onSelectStage={navigateTo}
      onResetProject={handleResetProject}
      darkMode={darkMode}
      onToggleDarkMode={() => setDarkMode((d) => !d)}
      hasActiveProject={state.highestUnlockedIndex > 1}
    >
      {activeVaultItem && state.currentStage !== 'vault' && (
        <div className="mb-6 rounded-xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-700 dark:text-slate-200">
            <strong className="font-semibold text-blue-700 dark:text-blue-300">
              Vault Card #{activeVaultItem.id} ({activeVaultItem.week}):
            </strong>{' '}
            {activeVaultItem.topic}
            {(activeVaultItem.status === 'ready' ||
              isFlowDataComplete(activeVaultItem.savedFlowData)) && (
              <span className="ml-2 font-semibold text-emerald-700 dark:text-emerald-300">
                Ready ✅
              </span>
            )}
          </span>
          <button
            type="button"
            onClick={() => navigateTo('vault')}
            className="font-semibold text-blue-700 dark:text-blue-300 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            Back to 30-Day Vault
          </button>
        </div>
      )}

      {state.currentStage === 'vault' && (
        <ContentVaultStage
          vaultDiscovery={vault.discovery}
          vaultItems={vault.items}
          loading={vaultLoading}
          error={vaultError}
          onUpdateVaultDiscovery={handleUpdateVaultDiscovery}
          onGeneratePlan={handleGenerateVaultPlan}
          onStartCardWorkflow={handleStartVaultCardWorkflow}
          onOpenClassicStudio={() => navigateTo('welcome')}
        />
      )}

      {state.currentStage === 'welcome' && (
        <WelcomeScreen
          onSelectMode={handleSelectMode}
          onStartSample={handleStartSample}
          hasInProgressProject={state.highestUnlockedIndex > 1}
          savedProjectSummary={savedProjectSummary}
          currentMode={state.discovery.mode}
          highestUnlockedStageLabel={highestStageObj.shortLabel}
          onResumeProject={() => navigateTo(highestStageObj.id)}
          onResetProject={handleResetProject}
        />
      )}

      {state.currentStage === 'discovery' && (
        <DiscoveryWizard
          discovery={state.discovery}
          stepIndex={state.discoveryStepIndex}
          completed={state.discoveryCompleted}
          onUpdateDiscovery={handleUpdateDiscovery}
          onChangeStepIndex={(idx) =>
            setState((prev) => ({ ...prev, discoveryStepIndex: idx }))
          }
          onCompleteDiscovery={() =>
            setState((prev) => ({ ...prev, discoveryCompleted: true }))
          }
          onContinueToTrends={() => navigateTo('trends')}
          onBackToWelcome={() => navigateTo('welcome')}
        />
      )}

      {state.currentStage === 'trends' && (
        <TrendPulseStage
          discovery={state.discovery}
          trendPulse={state.trendPulse}
          selectedTrendIds={state.selectedTrendIds}
          loading={trendsLoading}
          error={trendsError}
          onFetchTrends={handleFetchTrends}
          onToggleTrend={handleToggleTrend}
          onSkipEvergreen={() => {
            setState((prev) => ({
              ...prev,
              skippedTrends: true,
              selectedTrendIds: [],
            }));
            navigateTo('concepts');
          }}
          onContinueWithTrends={() => {
            setState((prev) => ({ ...prev, skippedTrends: false }));
            navigateTo('concepts');
          }}
          onBack={() => navigateTo('discovery')}
        />
      )}

      {state.currentStage === 'concepts' && (
        <ConceptsStage
          concepts={state.concepts}
          selectedConceptId={state.selectedConceptId}
          loading={conceptsLoading}
          refiningId={refiningConceptId}
          error={conceptsError}
          onGenerateConcepts={handleGenerateConcepts}
          onSelectConcept={(id) =>
            setState((prev) => ({
              ...prev,
              selectedConceptId: id,
            }))
          }
          onRefineConcept={handleRefineConcept}
          onProceedToScript={() => navigateTo('script')}
          onBack={() => navigateTo('trends')}
        />
      )}

      {state.currentStage === 'script' && (
        <ScriptStage
          script={state.script}
          conceptTitle={selectedConcept?.title ?? 'Selected Concept'}
          language={state.discovery.language}
          loading={scriptLoading}
          error={scriptError}
          onGenerateScript={handleGenerateScript}
          onUpdateScript={(updated: ScriptData) => {
            setState((prev) => ({ ...prev, script: updated }));
            if (state.activeVaultItemId != null) {
              const targetId = state.activeVaultItemId;
              setVault((prev) => ({
                ...prev,
                items: prev.items.map((item) =>
                  item.id === targetId
                    ? {
                        ...item,
                        savedScript: updated,
                        status: isFlowDataComplete(item.savedFlowData)
                          ? 'ready'
                          : item.status ?? 'pending',
                        updatedAt: new Date().toISOString(),
                      }
                    : item
                ),
              }));
            }
          }}
          onApproveAndContinue={() => {
            setState((prev) => ({ ...prev, scriptApproved: true }));
            navigateTo('storyboard');
          }}
          onBack={() => navigateTo('concepts')}
        />
      )}

      {state.currentStage === 'storyboard' && (
        <StoryboardStage
          scenes={state.storyboard}
          aspectRatio={state.discovery.aspectRatio}
          loading={storyboardLoading}
          error={storyboardError}
          onGenerateStoryboard={handleGenerateStoryboard}
          onProceedToFlow={() => navigateTo('flow')}
          onBack={() => navigateTo('script')}
        />
      )}

      {state.currentStage === 'flow' && (
        <FlowPromptsStage
          flowData={state.flowData}
          aspectRatio={state.discovery.aspectRatio}
          loading={flowLoading}
          error={flowError}
          onGenerateFlowPrompts={handleGenerateFlowPrompts}
          onAttachLocalPhoto={handleAttachLocalPhoto}
          onProceedToRefine={() => navigateTo('refine')}
          onJumpToPack={() => navigateTo('pack')}
          onBack={() => navigateTo('storyboard')}
        />
      )}

      {state.currentStage === 'refine' && state.flowData && (
        <RefineStage
          flowData={state.flowData}
          refining={refiningItem}
          error={refineError}
          lastUpdatedLabel={lastRefinedLabel}
          onRefineScene={handleRefineScene}
          onRefineIngredient={handleRefineIngredient}
          onAttachLocalPhoto={handleAttachLocalPhoto}
          onProceedToPack={() => navigateTo('pack')}
          onBack={() => navigateTo('flow')}
        />
      )}

      {state.currentStage === 'pack' && (
        <ProductionPackStage
          state={state}
          onAttachLocalPhoto={handleAttachLocalPhoto}
          onBack={() => navigateTo('refine')}
        />
      )}
    </StudioShell>
  );
}
