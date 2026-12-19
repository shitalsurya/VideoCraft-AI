import type {
  ConceptCard,
  DiscoveryAnswers,
  FlowProductionData,
  FlowShotCard,
  IngredientAsset,
  ScriptData,
  StoryboardScene,
  TrendItem,
  TrendPulseData,
  VaultDiscoveryInput,
  VaultVideoItem,
} from '../types/studio';

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchContentVaultPlan(
  input: VaultDiscoveryInput
): Promise<VaultVideoItem[]> {
  const res = await postJson<{ items: VaultVideoItem[] }>('/api/studio/vault', input);
  return res.items;
}

export function fetchTrendPulse(discovery: DiscoveryAnswers): Promise<TrendPulseData> {
  return postJson<TrendPulseData>('/api/studio/trends', { discovery });
}

export async function fetchConcepts(
  discovery: DiscoveryAnswers,
  selectedTrends: TrendItem[]
): Promise<ConceptCard[]> {
  const res = await postJson<{ concepts: ConceptCard[] }>('/api/studio/concepts', {
    discovery,
    selectedTrends,
  });
  return res.concepts;
}

export async function fetchRefinedConcept(
  discovery: DiscoveryAnswers,
  concept: ConceptCard,
  feedback: string
): Promise<ConceptCard> {
  const res = await postJson<{ concept: ConceptCard }>('/api/studio/concepts/refine', {
    discovery,
    concept,
    feedback,
  });
  return res.concept;
}

export async function fetchScript(params: {
  discovery: DiscoveryAnswers;
  concept: ConceptCard;
  selectedTrends: TrendItem[];
  tweakInstruction?: string;
  existingScript?: ScriptData;
}): Promise<ScriptData> {
  const res = await postJson<{ script: ScriptData }>('/api/studio/script', params);
  return res.script;
}

export async function fetchStoryboard(params: {
  discovery: DiscoveryAnswers;
  concept: ConceptCard;
  script: ScriptData;
}): Promise<StoryboardScene[]> {
  const res = await postJson<{ scenes: StoryboardScene[] }>('/api/studio/storyboard', params);
  return res.scenes;
}

export function fetchFlowPrompts(params: {
  discovery: DiscoveryAnswers;
  concept: ConceptCard;
  script: ScriptData;
  storyboard: StoryboardScene[];
}): Promise<FlowProductionData> {
  return postJson<FlowProductionData>('/api/studio/flow-prompts', params);
}

export async function refineFlowScene(params: {
  discovery: DiscoveryAnswers;
  shotCard: FlowShotCard;
  allIngredients: IngredientAsset[];
  instruction: string;
  isFlowEditPrompt?: boolean;
}): Promise<FlowShotCard> {
  const res = await postJson<{ shotCard: FlowShotCard }>('/api/studio/refine-item', {
    targetType: 'scene',
    ...params,
  });
  return res.shotCard;
}

export async function refineFlowIngredient(params: {
  discovery: DiscoveryAnswers;
  ingredient: IngredientAsset;
  instruction: string;
}): Promise<IngredientAsset> {
  const res = await postJson<{ ingredient: IngredientAsset }>('/api/studio/refine-item', {
    targetType: 'ingredient',
    ...params,
  });
  return res.ingredient;
}
