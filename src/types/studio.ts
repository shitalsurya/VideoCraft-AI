export type ProductionMode = 'ad' | 'reel';

export type StageId =
  | 'vault'
  | 'welcome'
  | 'discovery'
  | 'trends'
  | 'concepts'
  | 'script'
  | 'storyboard'
  | 'flow'
  | 'refine'
  | 'pack';

export interface StageMeta {
  id: StageId;
  shortLabel: string;
  fullLabel: string;
  stepNumber: string;
}

export const STAGES: StageMeta[] = [
  {
    id: 'vault',
    shortLabel: '1. 30-Day Vault',
    fullLabel: 'Step 1: Skill Discovery & 30-Day Content Vault',
    stepNumber: '0',
  },
  { id: 'welcome', shortLabel: 'Studio Mode', fullLabel: 'Welcome & Mode', stepNumber: '0.5' },
  { id: 'discovery', shortLabel: '1. Discovery', fullLabel: '1. Guided Discovery', stepNumber: '1' },
  { id: 'trends', shortLabel: '1.5 Trend Pulse', fullLabel: '1.5 Live Trend Pulse', stepNumber: '1.5' },
  { id: 'concepts', shortLabel: '2. Concepts', fullLabel: '2. Creative Direction', stepNumber: '2' },
  { id: 'script', shortLabel: '3. Script', fullLabel: '3. Script Development', stepNumber: '3' },
  { id: 'storyboard', shortLabel: '4. Storyboard', fullLabel: '4. Visual Storyboard', stepNumber: '4' },
  { id: 'flow', shortLabel: '5. Flow Prompts', fullLabel: '5. Google Flow Prompts', stepNumber: '5' },
  { id: 'refine', shortLabel: '6. Refine', fullLabel: '6. Modular Refinement', stepNumber: '6' },
  { id: 'pack', shortLabel: '7. Production Pack', fullLabel: '7. Final Production Pack', stepNumber: '7' },
];

export type VaultGoal =
  | 'Promote my own service/home product'
  | 'Grow a faceless page'
  | 'Offer AI video services to clients';

export type VaultPillar =
  | 'Problem & Myth-Buster'
  | 'Behind-the-Scenes & Value'
  | 'Offer & Trust Proof';

export interface VaultDiscoveryInput {
  skillOrProduct: string;
  audience: string;
  primaryGoal: VaultGoal;
}

export interface VaultVideoItem {
  id: number;
  week: 'Week 1' | 'Week 2' | 'Week 3' | 'Week 4';
  pillar: VaultPillar;
  topic: string;
  hook: string;
  status?: 'pending' | 'ready';
  savedScript?: ScriptData;
  savedFlowData?: FlowProductionData;
  updatedAt?: string;
}

export interface DiscoveryAnswers {
  mode: ProductionMode;
  // Mode 1: Advertisement
  productAndBenefit: string;
  targetCustomer: string;
  goalAndCta: string;
  existingAssets: string;
  // Mode 2: Reel Production
  topicAndIdea: string;
  targetAudience: string;
  viewerTakeaway: string;
  visualAnchor: string;
  // Shared
  platform: string;
  aspectRatio: '9:16' | '16:9' | '1:1';
  duration: string;
  language: string;
  lookAndVibe: string;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export type TrendCategory =
  | 'Trending Hook / Format'
  | 'Timely News or Seasonal Angle'
  | 'Audience Curiosity Angle';

export interface TrendItem {
  id: string;
  category: TrendCategory;
  title: string;
  summary: string;
  howToWeaveIn: string;
  sourceTitle?: string;
  sourceUrl?: string;
}

export interface TrendPulseData {
  trends: TrendItem[];
  sources: GroundingSource[];
  fetchedAt: string;
  sourceMode?: 'live_search' | 'evergreen_fallback';
}

export interface ConceptCard {
  id: string;
  title: string;
  coreIdea: string;
  openingHook: string;
  storytellingApproach: string;
  visualDirection: string;
  suggestedEnding: string;
}

export interface ScriptSceneLine {
  sceneNumber: number;
  timecode: string;
  speaker: string;
  voiceover: string;
  onScreenText: string;
  pacingNote: string;
}

export interface ScriptData {
  title: string;
  totalDuration: string;
  language: string;
  tone: string;
  openingHook: string;
  scenes: ScriptSceneLine[];
  callToAction: string;
}

export interface StoryboardScene {
  sceneNumber: number;
  title: string;
  estimatedDuration: string;
  purpose: string;
  visualDescription: string;
  subjectAndEnvironment: string;
  cameraAngleAndFraming: string;
  cameraMovement: string;
  lightingAndColorMood: string;
  action: string;
  voiceoverOrDialogue: string;
  onScreenText: string;
  transition: string;
}

export type IngredientType =
  | 'Character Reference'
  | 'Product/Prop Reference'
  | 'Location Reference';

export interface IngredientAsset {
  id: string;
  type: IngredientType;
  name: string;
  purpose: string;
  prompt: string;
  aspectRatio: string;
  consistencyTips: string;
  flowDrawerNote: string;
  userUploadedImageUrl?: string;
}

export type FlowMode =
  | 'Text-to-Video'
  | 'Ingredients-to-Video'
  | 'Frames-to-Video';

export interface FlowShotCard {
  sceneNumber: number;
  sceneTitle: string;
  estimatedDuration: string;
  recommendedFlowMode: FlowMode;
  modeRationale: string;
  ingredientsToAttach: string[];
  startFramePrompt: string;
  endFramePrompt: string;
  mainVideoPrompt: string;
  flowCameraControl: string;
  veoAudioAndSfxCue: string;
  continuityCheck: string;
  flowEditPrompt?: string;
}

export interface SceneBuilderStep {
  step: number;
  title: string;
  action: string;
  tip: string;
}

export interface CreditSavingTip {
  title: string;
  detail: string;
  mode: 'Fast Draft' | 'Quality Render' | 'Workflow';
}

export interface ProductionPackExtras {
  consistencyChecklist: string[];
  sceneBuilderSequence: SceneBuilderStep[];
  creditSavingChecklist: CreditSavingTip[];
}

export interface FlowProductionData {
  ingredients: IngredientAsset[];
  shotCards: FlowShotCard[];
  packExtras: ProductionPackExtras;
}

export interface StudioProjectState {
  currentStage: StageId;
  highestUnlockedIndex: number;
  activeVaultItemId?: number | null;
  discovery: DiscoveryAnswers;
  discoveryStepIndex: number;
  discoveryCompleted: boolean;
  trendPulse: TrendPulseData | null;
  selectedTrendIds: string[];
  skippedTrends: boolean;
  concepts: ConceptCard[];
  selectedConceptId: string | null;
  script: ScriptData | null;
  scriptApproved: boolean;
  storyboard: StoryboardScene[];
  flowData: FlowProductionData | null;
}

export const INITIAL_DISCOVERY: DiscoveryAnswers = {
  mode: 'ad',
  productAndBenefit: '',
  targetCustomer: '',
  goalAndCta: '',
  existingAssets: '',
  topicAndIdea: '',
  targetAudience: '',
  viewerTakeaway: '',
  visualAnchor: '',
  platform: '',
  aspectRatio: '9:16',
  duration: '',
  language: 'English',
  lookAndVibe: '',
};

export const INITIAL_PROJECT_STATE: StudioProjectState = {
  currentStage: 'vault',
  highestUnlockedIndex: 1,
  activeVaultItemId: null,
  discovery: INITIAL_DISCOVERY,
  discoveryStepIndex: 0,
  discoveryCompleted: false,
  trendPulse: null,
  selectedTrendIds: [],
  skippedTrends: false,
  concepts: [],
  selectedConceptId: null,
  script: null,
  scriptApproved: false,
  storyboard: [],
  flowData: null,
};
