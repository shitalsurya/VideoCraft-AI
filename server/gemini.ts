import { GoogleGenAI, Type } from '@google/genai';
import type {
  ConceptCard,
  DiscoveryAnswers,
  FlowProductionData,
  FlowShotCard,
  GroundingSource,
  IngredientAsset,
  ScriptData,
  StoryboardScene,
  TrendItem,
  TrendPulseData,
  VaultDiscoveryInput,
  VaultPillar,
  VaultVideoItem,
} from '../src/types/studio.js';

const MODEL = 'gemini-3.5-flash-lite';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new ApiError(
      'GEMINI_API_KEY is not configured. Please check your API key in Settings > Secrets.',
      500,
      'API_KEY_MISSING'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(message: string, status = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function isRateLimitError(err: unknown): boolean {
  if (err instanceof ApiError && (err.status === 429 || err.code === 'RATE_LIMITED')) {
    return true;
  }
  const status = (err as { status?: number; code?: number })?.status;
  if (status === 429) return true;
  const msg = (err instanceof Error ? err.message : String(err)).toLowerCase();
  return (
    msg.includes('429') ||
    msg.includes('resource_exhausted') ||
    msg.includes('quota') ||
    msg.includes('rate limit') ||
    msg.includes('too many requests')
  );
}

function classifyError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return new ApiError(
      'Gemini API authentication failed. Please verify your API key in Settings > Secrets.',
      403,
      'AUTH_ERROR'
    );
  }
  if (isRateLimitError(err)) {
    return new ApiError(
      'Rate limit reached for the Gemini API. Please wait a moment and try again.',
      429,
      'RATE_LIMITED'
    );
  }
  return new ApiError(msg || 'An unexpected error occurred while contacting Gemini.', 500, 'GEMINI_ERROR');
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      const rateLimited = isRateLimitError(err);
      const retryable =
        rateLimited ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('overloaded') ||
        msg.includes('unavailable') ||
        msg.includes('timeout');
      if (!retryable || attempt === maxAttempts) {
        throw classifyError(err);
      }
      const baseDelay = rateLimited ? 1500 : 800;
      const jitter = Math.floor(Math.random() * 400);
      const waitMs = baseDelay * Math.pow(2, attempt - 1) + jitter;
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw classifyError(lastError);
}

function formatBriefSummary(discovery: DiscoveryAnswers): string {
  if (discovery.mode === 'ad') {
    return [
      `Production Mode: AI Advertisement Creator (Commercial / Brand Ad)`,
      `Product or Service & #1 Benefit: ${discovery.productAndBenefit}`,
      `Target Customer: ${discovery.targetCustomer}`,
      `Main Goal & Call to Action: ${discovery.goalAndCta}`,
      `Existing Visual Assets: ${discovery.existingAssets}`,
      `Target Platform: ${discovery.platform} (Aspect Ratio: ${discovery.aspectRatio})`,
      `Target Video Duration: ${discovery.duration}`,
      `Spoken / Text Language: ${discovery.language}`,
      `Look & Vibe: ${discovery.lookAndVibe}`,
    ].join('\n');
  }
  return [
    `Production Mode: AI Reel Production Creator (Storytelling / Educational / Social Reel)`,
    `Video Topic or Core Idea: ${discovery.topicAndIdea}`,
    `Target Audience: ${discovery.targetAudience}`,
    `Viewer Takeaway: ${discovery.viewerTakeaway}`,
    `Visual Anchor: ${discovery.visualAnchor}`,
    `Target Platform: ${discovery.platform} (Aspect Ratio: ${discovery.aspectRatio})`,
    `Target Video Duration: ${discovery.duration}`,
    `Spoken / Text Language: ${discovery.language}`,
    `Look & Vibe: ${discovery.lookAndVibe}`,
  ].join('\n');
}

function extractJsonBlock(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function generateEvergreenHookAngles(
  ai: GoogleGenAI,
  discovery: DiscoveryAnswers
): Promise<TrendPulseData> {
  const brief = formatBriefSummary(discovery);
  const categories: TrendItem['category'][] = [
    'Trending Hook / Format',
    'Timely News or Seasonal Angle',
    'Audience Curiosity Angle',
  ];

  const response = await withRetry(
    () =>
      ai.models.generateContent({
        model: MODEL,
        contents: `Generate 3 high-performing, evergreen viral hook angles tailored to this video brief (no live web search needed—focus on proven timeless social video hooks and audience curiosity triggers):

${brief}

Create exactly 3 distinct cards covering:
1. "Trending Hook / Format" — a proven, high-retention visual or pacing format for ${discovery.platform}.
2. "Timely News or Seasonal Angle" — a relatable recurring everyday/seasonal moment viewers immediately connect with.
3. "Audience Curiosity Angle" — a surprising myth, question, or "most people miss this" curiosity hook.

Keep every card concise, plain-English, and actionable.`,
        config: {
          systemInstruction:
            'You are a viral short-form video strategist. Return structured JSON only with 3 timeless, high-retention video hook angles.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              trends: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    category: { type: Type.STRING },
                    title: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    howToWeaveIn: { type: Type.STRING },
                  },
                  required: ['id', 'category', 'title', 'summary', 'howToWeaveIn'],
                },
              },
            },
            required: ['trends'],
          },
        },
      }),
    3
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as { trends?: TrendItem[] };
  const normalized: TrendItem[] = (parsed.trends ?? []).slice(0, 3).map((t, idx) => ({
    id: t.id || `evergreen-${idx + 1}`,
    category: categories[idx] ?? 'Trending Hook / Format',
    title: t.title || 'Evergreen Viral Hook Angle',
    summary: t.summary || '',
    howToWeaveIn: t.howToWeaveIn || '',
  }));

  return {
    trends: normalized,
    sources: [],
    fetchedAt: new Date().toISOString(),
    sourceMode: 'evergreen_fallback',
  };
}

export async function generateTrendPulse(discovery: DiscoveryAnswers): Promise<TrendPulseData> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);
  const topicSubject =
    discovery.mode === 'ad' ? discovery.productAndBenefit : discovery.topicAndIdea;

  const prompt = `Search the live web for current trends, viral video formats, recent news, or seasonal cultural conversations relevant to this video project:

${brief}

Using real, up-to-date Google Search results for "${topicSubject}", return a valid JSON object (no markdown commentary outside the JSON) with this exact structure:
{
  "trends": [
    {
      "id": "trend-hook",
      "category": "Trending Hook / Format",
      "title": "Short crisp title (max 10 words)",
      "summary": "2 concise beginner-friendly sentences explaining the live trend or viral video format right now.",
      "howToWeaveIn": "1 clear sentence explaining how to apply this in the user's video.",
      "sourceTitle": "Optional short source name",
      "sourceUrl": "Optional URL from search results"
    },
    {
      "id": "trend-news",
      "category": "Timely News or Seasonal Angle",
      "title": "Short crisp title (max 10 words)",
      "summary": "2 concise sentences summarizing a timely news hook, seasonal moment, or industry shift happening now.",
      "howToWeaveIn": "1 clear sentence explaining how to tie this into the opening or middle of the video.",
      "sourceTitle": "Optional short source name",
      "sourceUrl": "Optional URL from search results"
    },
    {
      "id": "trend-curiosity",
      "category": "Audience Curiosity Angle",
      "title": "Short crisp title (max 10 words)",
      "summary": "2 concise sentences highlighting a popular question, debate, or myth audiences are searching for right now.",
      "howToWeaveIn": "1 clear sentence explaining how to turn this curiosity into a high-retention hook.",
      "sourceTitle": "Optional short source name",
      "sourceUrl": "Optional URL from search results"
    }
  ]
}

Write all copy in plain, friendly English (even if the final script language is another language, keep the trend analysis readable, or reflect regional trends relevant to ${discovery.language} speakers). Return ONLY the JSON object.`;

  try {
    return await withRetry(async () => {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const rawText = response.text ?? '';
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources: GroundingSource[] = [];
      const seen = new Set<string>();
      for (const chunk of chunks) {
        const web = (chunk as { web?: { uri?: string; title?: string } }).web;
        if (web?.uri && !seen.has(web.uri)) {
          seen.add(web.uri);
          sources.push({
            title: web.title || new URL(web.uri).hostname,
            uri: web.uri,
          });
        }
      }

      let parsedTrends: TrendItem[] = [];
      try {
        const jsonStr = extractJsonBlock(rawText);
        const parsed = JSON.parse(jsonStr) as { trends?: TrendItem[] };
        if (Array.isArray(parsed.trends) && parsed.trends.length > 0) {
          parsedTrends = parsed.trends.slice(0, 3);
        }
      } catch {
        const structured = await ai.models.generateContent({
          model: MODEL,
          contents: `Convert the following trend research notes into the exact 3-item JSON schema.\n\nNotes:\n${rawText}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                trends: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      id: { type: Type.STRING },
                      category: { type: Type.STRING },
                      title: { type: Type.STRING },
                      summary: { type: Type.STRING },
                      howToWeaveIn: { type: Type.STRING },
                    },
                    required: ['id', 'category', 'title', 'summary', 'howToWeaveIn'],
                  },
                },
              },
              required: ['trends'],
            },
          },
        });
        const fallbackParsed = JSON.parse((structured.text ?? '{}').trim()) as {
          trends?: TrendItem[];
        };
        parsedTrends = (fallbackParsed.trends ?? []).slice(0, 3);
      }

      const categories: TrendItem['category'][] = [
        'Trending Hook / Format',
        'Timely News or Seasonal Angle',
        'Audience Curiosity Angle',
      ];

      const normalizedTrends: TrendItem[] = parsedTrends.map((t, idx) => ({
        id: t.id || `trend-${idx + 1}`,
        category: categories[idx] ?? 'Trending Hook / Format',
        title: t.title || 'Live Niche Insight',
        summary: t.summary || '',
        howToWeaveIn: t.howToWeaveIn || '',
        sourceTitle: t.sourceTitle || sources[idx]?.title,
        sourceUrl: t.sourceUrl || sources[idx]?.uri,
      }));

      return {
        trends: normalizedTrends,
        sources: sources.slice(0, 6),
        fetchedAt: new Date().toISOString(),
        sourceMode: 'live_search',
      };
    }, 3);
  } catch (err) {
    // If Google Search Grounding hits rate limits (429 / RESOURCE_EXHAUSTED),
    // seamlessly fall back to standard Gemini generation without search grounding.
    if (isRateLimitError(err)) {
      return generateEvergreenHookAngles(ai, discovery);
    }
    throw classifyError(err);
  }
}

export async function generateConcepts(
  discovery: DiscoveryAnswers,
  selectedTrends: TrendItem[]
): Promise<ConceptCard[]> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);
  const trendContext =
    selectedTrends.length > 0
      ? `\nSelected Trend / Hook Angles to Weave In:\n${selectedTrends
          .map((t) => `- [${t.category}] ${t.title}: ${t.howToWeaveIn}`)
          .join('\n')}`
      : `\nTrend Choice: Keep the video evergreen and timeless (do not tie to fleeting news).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Create 3 distinctly different, beginner-friendly, production-ready video concepts for this brief:

${brief}
${trendContext}

Each concept must feel genuinely distinct in storytelling angle and visual execution, realistic to produce in Google Flow (Veo), and matched to the ${discovery.duration} duration and ${discovery.aspectRatio} aspect ratio. Keep language clear and jargon-free.`,
      config: {
        systemInstruction:
          'You are a senior commercial and social video creative director specializing in Google Flow / Veo AI video production. Return structured JSON only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  coreIdea: { type: Type.STRING },
                  openingHook: { type: Type.STRING },
                  storytellingApproach: { type: Type.STRING },
                  visualDirection: { type: Type.STRING },
                  suggestedEnding: { type: Type.STRING },
                },
                required: [
                  'id',
                  'title',
                  'coreIdea',
                  'openingHook',
                  'storytellingApproach',
                  'visualDirection',
                  'suggestedEnding',
                ],
              },
            },
          },
          required: ['concepts'],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as { concepts: ConceptCard[] };
  return (parsed.concepts ?? []).slice(0, 3).map((c, idx) => ({
    ...c,
    id: c.id || `concept-${idx + 1}`,
  }));
}

export async function refineConcept(
  discovery: DiscoveryAnswers,
  concept: ConceptCard,
  feedback: string
): Promise<ConceptCard> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Refine ONLY this single video concept based on the user's feedback while staying faithful to the project brief.

Project Brief:
${brief}

Current Concept:
${JSON.stringify(concept, null, 2)}

User Refinement Request:
"${feedback}"

Return the updated concept with the exact same id ("${concept.id}").`,
      config: {
        systemInstruction:
          'You are a senior video creative director. Apply the user feedback decisively while keeping the concept realistic for Google Flow video production.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            coreIdea: { type: Type.STRING },
            openingHook: { type: Type.STRING },
            storytellingApproach: { type: Type.STRING },
            visualDirection: { type: Type.STRING },
            suggestedEnding: { type: Type.STRING },
          },
          required: [
            'id',
            'title',
            'coreIdea',
            'openingHook',
            'storytellingApproach',
            'visualDirection',
            'suggestedEnding',
          ],
        },
      },
    })
  );

  const updated = JSON.parse((response.text ?? '{}').trim()) as ConceptCard;
  return { ...updated, id: concept.id };
}

export async function generateScript(
  discovery: DiscoveryAnswers,
  concept: ConceptCard,
  selectedTrends: TrendItem[],
  tweakInstruction?: string,
  existingScript?: ScriptData
): Promise<ScriptData> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);

  const durationSceneHint = discovery.duration.includes('15')
    ? '3 connected scenes (~5 seconds each, total ~15 seconds, ~35–45 spoken words max)'
    : discovery.duration.includes('30')
    ? '4 to 5 connected scenes (5–7 seconds each, total ~30 seconds, ~70–85 spoken words)'
    : '6 to 8 connected scenes (6–8 seconds each, total ~45–60 seconds, ~110–145 spoken words)';

  const trendLine =
    selectedTrends.length > 0
      ? `Trends to weave naturally: ${selectedTrends.map((t) => t.title).join('; ')}`
      : 'Keep script evergreen and timeless.';

  const tweakBlock =
    tweakInstruction && existingScript
      ? `\nExisting Script to Revise:\n${JSON.stringify(existingScript, null, 2)}\n\nUser Tweak Request: "${tweakInstruction}"\nApply the tweak cleanly while maintaining timecodes and structure.`
      : '';

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Write a conversational, time-matched video script in ${discovery.language} based on this approved concept.

Project Brief:
${brief}

Approved Concept:
${JSON.stringify(concept, null, 2)}

${trendLine}

Structure requirement:
- Match ${durationSceneHint}.
- Every voiceover/dialogue line and on-screen text MUST be written in ${discovery.language} (natural, spoken, human phrasing—never stiff marketing clichés).
- Timecodes must progress cleanly (e.g., "0:00 – 0:05", "0:05 – 0:11", etc.).
- Include concise, punchy on-screen text overlays (max 5–7 words per scene so viewers can read them easily).
${tweakBlock}`,
      config: {
        systemInstruction:
          'You are an award-winning commercial and short-form video scriptwriter. Write crisp, natural, spoken scripts paced precisely for 5–8 second AI video scenes.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            totalDuration: { type: Type.STRING },
            language: { type: Type.STRING },
            tone: { type: Type.STRING },
            openingHook: { type: Type.STRING },
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  timecode: { type: Type.STRING },
                  speaker: { type: Type.STRING },
                  voiceover: { type: Type.STRING },
                  onScreenText: { type: Type.STRING },
                  pacingNote: { type: Type.STRING },
                },
                required: [
                  'sceneNumber',
                  'timecode',
                  'speaker',
                  'voiceover',
                  'onScreenText',
                  'pacingNote',
                ],
              },
            },
            callToAction: { type: Type.STRING },
          },
          required: [
            'title',
            'totalDuration',
            'language',
            'tone',
            'openingHook',
            'scenes',
            'callToAction',
          ],
        },
      },
    })
  );

  return JSON.parse((response.text ?? '{}').trim()) as ScriptData;
}

export async function generateStoryboard(
  discovery: DiscoveryAnswers,
  concept: ConceptCard,
  script: ScriptData
): Promise<StoryboardScene[]> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Break the approved script into connected 5–8 second visual storyboard scenes tailored for Google Flow / Veo production.

Project Brief:
${brief}

Approved Concept:
${JSON.stringify(concept, null, 2)}

Approved Script:
${JSON.stringify(script, null, 2)}

Rules:
- Create exactly one storyboard scene per script scene (preserving the exact scene numbering, voiceover/dialogue, and on-screen text from the approved script).
- Every scene must have an estimated duration between 5s and 8s (e.g., "6s").
- Ensure strong visual continuity from scene to scene (consistent character clothing, lighting palette, environment logic, and smooth transitions).
- Keep descriptions concrete, visual, and beginner-friendly.`,
      config: {
        systemInstruction:
          'You are a film director and storyboard artist preparing shot-by-shot visual breakdowns for Google Flow. Return structured JSON only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  estimatedDuration: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  visualDescription: { type: Type.STRING },
                  subjectAndEnvironment: { type: Type.STRING },
                  cameraAngleAndFraming: { type: Type.STRING },
                  cameraMovement: { type: Type.STRING },
                  lightingAndColorMood: { type: Type.STRING },
                  action: { type: Type.STRING },
                  voiceoverOrDialogue: { type: Type.STRING },
                  onScreenText: { type: Type.STRING },
                  transition: { type: Type.STRING },
                },
                required: [
                  'sceneNumber',
                  'title',
                  'estimatedDuration',
                  'purpose',
                  'visualDescription',
                  'subjectAndEnvironment',
                  'cameraAngleAndFraming',
                  'cameraMovement',
                  'lightingAndColorMood',
                  'action',
                  'voiceoverOrDialogue',
                  'onScreenText',
                  'transition',
                ],
              },
            },
          },
          required: ['scenes'],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as { scenes: StoryboardScene[] };
  return parsed.scenes ?? [];
}

export async function generateFlowPrompts(
  discovery: DiscoveryAnswers,
  concept: ConceptCard,
  script: ScriptData,
  storyboard: StoryboardScene[]
): Promise<FlowProductionData> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Transform this approved storyboard into a complete Google Flow production system (Ingredients Reference Prompts + Scene Shot Cards + Final Production Pack Execution Guides).

Project Brief:
${brief}

Approved Concept:
${JSON.stringify(concept, null, 2)}

Approved Script:
${JSON.stringify(script, null, 2)}

Approved Storyboard:
${JSON.stringify(storyboard, null, 2)}

CRITICAL GOOGLE FLOW ENGINEERING RULES:
1. Section A ("Ingredients" Reference Image Prompts):
   - Always produce 3 focused reference asset cards:
     a) "Character Reference" (or Host/Hands Reference if scenic/product-focused)
     b) "Product/Prop Reference" (the hero product, tool, or key visual prop)
     c) "Location Reference" (primary set/environment in empty neutral framing for lighting & architecture lock)
   - For "Character Reference", explicitly specify exact age (e.g., "32-year-old woman"), skin tone, facial features, hair color/style, build, and exact clothing/wardrobe (colors, fabric, accessories) so every Phase 2 scene can match it verbatim.
   - Each image prompt must be crystal-clear, standalone, photorealistic/cinematic still-image copy ready to paste into an AI image generator (like Whisk / Imagen) or used as a photography reference for Google Flow's Ingredients drawer.
   - Note if the user already has real product/brand photos (${discovery.existingAssets || discovery.visualAnchor}).

2. Section B (Google Flow Shot Cards — EXACTLY ONE per storyboard scene):
   - recommendedFlowMode MUST be one of: "Text-to-Video", "Ingredients-to-Video", or "Frames-to-Video".
   - ingredientsToAttach: exact names of the Ingredients from Section A to attach in Flow (or empty array if Text-to-Video).
   - startFramePrompt & endFramePrompt: Provide concrete still-frame prompts whenever Frames-to-Video is recommended OR when exact opening/closing framing helps continuity; otherwise provide a clean opening anchor frame description and mark endFramePrompt as "Not required for this shot (single continuous motion)" when not needed.
   - mainVideoPrompt: MUST be 40–60 words, rich and cinematic, written specifically for Veo inside Google Flow. Every single scene's mainVideoPrompt MUST explicitly cover all 6 elements:
     1) Subject details — whenever a person/host/hands appear, state the EXACT same age, skin tone, facial features, hair, and physical appearance defined in Section A's "Character Reference" verbatim (zero drift between scenes!).
     2) Clothing — exact same wardrobe colors, garments, and accessories from Section A's "Character Reference".
     3) Environment — specific set details, props, and background depth.
     4) Lighting — light quality, direction, and color temperature (e.g., warm golden-hour key light, crisp softbox daylight).
     5) Camera framing — shot size/angle only (e.g., tight close-up, medium chest-up shot, wide establishing frame, over-the-shoulder angle). DO NOT include conflicting camera movement verbs (like pan, dolly, zoom, orbit, tilt) inside mainVideoPrompt because camera movement is controlled via Flow's native Camera Control setting!
     6) Mood — emotional tone, atmosphere, and visual polish (e.g., calm aspirational warmth, energetic crisp commercial polish).
   - flowCameraControl: A concise native Google Flow camera control label (e.g., "Slow Push In", "Pan Right", "Static", "Orbit Left", "Dolly Out", "Tilt Up").
   - veoAudioAndSfxCue: Natural ambient sound, foley SFX, music bed feel, and spoken/voiceover delivery cue for Veo native audio.
   - continuityCheck: Specific 1-sentence visual check to verify before approving the clip (verify character age/appearance match, wardrobe, lighting temperature, prop placement, eyeline).

3. Production Pack Extras:
   - consistencyChecklist: 5 concrete visual continuity rules specific to THIS project.
   - sceneBuilderSequence: 5–6 step-by-step actions for assembling and trimming these exact clips inside Google Flow's Scene Builder (including Jump To / Extend tips).
   - creditSavingChecklist: 5 practical beginner tips contrasting "Fast Draft" (testing motion, timing, and framing cheaply) vs. "Quality Render" (final high-detail pass once locked) and workflow habits.`,
      config: {
        systemInstruction:
          'You are a Google Flow & Veo production supervisor helping beginners produce studio-grade AI video plans with zero prompt engineering friction. Return structured JSON only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ingredients: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { type: Type.STRING },
                  name: { type: Type.STRING },
                  purpose: { type: Type.STRING },
                  prompt: {
                    type: Type.STRING,
                    description:
                      'Standalone photorealistic still-image prompt. For Character Reference, lock exact age, facial features, hair, skin tone, build, and clothing.',
                  },
                  aspectRatio: { type: Type.STRING },
                  consistencyTips: { type: Type.STRING },
                  flowDrawerNote: { type: Type.STRING },
                },
                required: [
                  'id',
                  'type',
                  'name',
                  'purpose',
                  'prompt',
                  'aspectRatio',
                  'consistencyTips',
                  'flowDrawerNote',
                ],
              },
            },
            shotCards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sceneNumber: { type: Type.INTEGER },
                  sceneTitle: { type: Type.STRING },
                  estimatedDuration: { type: Type.STRING },
                  recommendedFlowMode: { type: Type.STRING },
                  modeRationale: { type: Type.STRING },
                  ingredientsToAttach: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  startFramePrompt: { type: Type.STRING },
                  endFramePrompt: { type: Type.STRING },
                  mainVideoPrompt: {
                    type: Type.STRING,
                    description:
                      'Rich, cinematic 40-60 word Veo prompt covering subject details (matching Character Reference exact age and appearance), clothing, environment, lighting, static camera framing (no camera movement verbs), and mood.',
                  },
                  flowCameraControl: { type: Type.STRING },
                  veoAudioAndSfxCue: { type: Type.STRING },
                  continuityCheck: { type: Type.STRING },
                },
                required: [
                  'sceneNumber',
                  'sceneTitle',
                  'estimatedDuration',
                  'recommendedFlowMode',
                  'modeRationale',
                  'ingredientsToAttach',
                  'startFramePrompt',
                  'endFramePrompt',
                  'mainVideoPrompt',
                  'flowCameraControl',
                  'veoAudioAndSfxCue',
                  'continuityCheck',
                ],
              },
            },
            packExtras: {
              type: Type.OBJECT,
              properties: {
                consistencyChecklist: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                sceneBuilderSequence: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      step: { type: Type.INTEGER },
                      title: { type: Type.STRING },
                      action: { type: Type.STRING },
                      tip: { type: Type.STRING },
                    },
                    required: ['step', 'title', 'action', 'tip'],
                  },
                },
                creditSavingChecklist: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      title: { type: Type.STRING },
                      detail: { type: Type.STRING },
                      mode: { type: Type.STRING },
                    },
                    required: ['title', 'detail', 'mode'],
                  },
                },
              },
              required: ['consistencyChecklist', 'sceneBuilderSequence', 'creditSavingChecklist'],
            },
          },
          required: ['ingredients', 'shotCards', 'packExtras'],
        },
      },
    })
  );

  const parsed = JSON.parse((response.text ?? '{}').trim()) as FlowProductionData;

  const validTypes: IngredientAsset['type'][] = [
    'Character Reference',
    'Product/Prop Reference',
    'Location Reference',
  ];

  const ingredients = (parsed.ingredients ?? []).map((ing, idx) => ({
    ...ing,
    id: ing.id || `ingredient-${idx + 1}`,
    type: validTypes.includes(ing.type) ? ing.type : validTypes[idx % 3],
    aspectRatio: ing.aspectRatio || discovery.aspectRatio,
  }));

  const validModes: FlowShotCard['recommendedFlowMode'][] = [
    'Text-to-Video',
    'Ingredients-to-Video',
    'Frames-to-Video',
  ];

  const shotCards = (parsed.shotCards ?? []).map((card, idx) => ({
    ...card,
    sceneNumber: card.sceneNumber || idx + 1,
    recommendedFlowMode: validModes.includes(card.recommendedFlowMode)
      ? card.recommendedFlowMode
      : 'Ingredients-to-Video',
  }));

  const validTipModes = ['Fast Draft', 'Quality Render', 'Workflow'] as const;
  const packExtras = {
    consistencyChecklist: parsed.packExtras?.consistencyChecklist ?? [],
    sceneBuilderSequence: parsed.packExtras?.sceneBuilderSequence ?? [],
    creditSavingChecklist: (parsed.packExtras?.creditSavingChecklist ?? []).map((item) => ({
      ...item,
      mode: validTipModes.includes(item.mode) ? item.mode : 'Workflow',
    })),
  };

  return { ingredients, shotCards, packExtras };
}

export async function refineSingleScene(
  discovery: DiscoveryAnswers,
  shotCard: FlowShotCard,
  allIngredients: IngredientAsset[],
  instruction: string,
  isFlowEditPrompt: boolean
): Promise<FlowShotCard> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);

  const characterRef = allIngredients.find((i) => i.type === 'Character Reference');
  const ingredientsContext = allIngredients
    .map((i) => `- ${i.name} (${i.type}): ${i.prompt}`)
    .join('\n');

  const characterLockRule = characterRef
    ? `CHARACTER CONTINUITY LOCK (Phase 1 Character Reference — "${characterRef.name}"):\n${characterRef.prompt}\nWhenever the character/host appears, their exact age, facial features, hair, skin tone, and clothing in mainVideoPrompt MUST match this Character Reference verbatim.`
    : `Keep subject age, appearance, and clothing 100% consistent with the Available Ingredients listed above.`;

  const extraRule = isFlowEditPrompt
    ? `Specifically generate a concise, surgical "flowEditPrompt" instruction formatted for Google Flow's Edit/Retouch workflow (to tweak an already-generated clip without regenerating from scratch), while also updating mainVideoPrompt so it stays 40-60 words, rich and cinematic (covering subject details matching Character Reference exact age/appearance, clothing, environment, lighting, static camera framing without movement verbs, and mood).`
    : `Update the shot card cleanly to fulfill the refinement instruction while preserving continuity with the project's Ingredients and aspect ratio (${discovery.aspectRatio}). mainVideoPrompt MUST be 40-60 words, rich and cinematic, covering subject details (exact age and appearance from Phase 1 Character Reference), clothing, environment, lighting, static camera framing (no camera movement verbs—put camera motion in flowCameraControl), and mood.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Refine ONLY Scene ${shotCard.sceneNumber} ("${shotCard.sceneTitle}"). Do not invent new scenes or alter the scene number.

Project Brief:
${brief}

Available Ingredients (Phase 1 Reference Assets — full prompts):
${ingredientsContext}

${characterLockRule}

Current Shot Card:
${JSON.stringify(shotCard, null, 2)}

Refinement Instruction:
"${instruction}"

${extraRule}`,
      config: {
        systemInstruction:
          'You are a Google Flow shot supervisor performing surgical single-scene revisions. Preserve exact character age, appearance, and clothing from Phase 1 Character Reference, and write rich 40-60 word cinematic mainVideoPrompts. Return structured JSON for the single updated shot card only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sceneNumber: { type: Type.INTEGER },
            sceneTitle: { type: Type.STRING },
            estimatedDuration: { type: Type.STRING },
            recommendedFlowMode: { type: Type.STRING },
            modeRationale: { type: Type.STRING },
            ingredientsToAttach: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            startFramePrompt: { type: Type.STRING },
            endFramePrompt: { type: Type.STRING },
            mainVideoPrompt: {
              type: Type.STRING,
              description:
                'Rich, cinematic 40-60 word Veo prompt covering subject details (matching Character Reference exact age and appearance), clothing, environment, lighting, static camera framing (no camera movement verbs), and mood.',
            },
            flowCameraControl: { type: Type.STRING },
            veoAudioAndSfxCue: { type: Type.STRING },
            continuityCheck: { type: Type.STRING },
            flowEditPrompt: { type: Type.STRING },
          },
          required: [
            'sceneNumber',
            'sceneTitle',
            'estimatedDuration',
            'recommendedFlowMode',
            'modeRationale',
            'ingredientsToAttach',
            'startFramePrompt',
            'endFramePrompt',
            'mainVideoPrompt',
            'flowCameraControl',
            'veoAudioAndSfxCue',
            'continuityCheck',
          ],
        },
      },
    })
  );

  const updated = JSON.parse((response.text ?? '{}').trim()) as FlowShotCard;
  const validModes: FlowShotCard['recommendedFlowMode'][] = [
    'Text-to-Video',
    'Ingredients-to-Video',
    'Frames-to-Video',
  ];

  return {
    ...updated,
    sceneNumber: shotCard.sceneNumber,
    recommendedFlowMode: validModes.includes(updated.recommendedFlowMode)
      ? updated.recommendedFlowMode
      : shotCard.recommendedFlowMode,
  };
}

export async function refineSingleIngredient(
  discovery: DiscoveryAnswers,
  ingredient: IngredientAsset,
  instruction: string
): Promise<IngredientAsset> {
  const ai = getAiClient();
  const brief = formatBriefSummary(discovery);

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Refine ONLY this single Google Flow "Ingredient" reference image asset based on the user's change request.

Project Brief:
${brief}

Current Ingredient Asset:
${JSON.stringify(ingredient, null, 2)}

Refinement Instruction:
"${instruction}"

Preserve the exact id ("${ingredient.id}") and type ("${ingredient.type}"). Make the still-image reference prompt crystal clear and copy-paste ready.`,
      config: {
        systemInstruction:
          'You are an AI art director creating reference still-image prompts for Google Flow Ingredients drawer. Return structured JSON only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            type: { type: Type.STRING },
            name: { type: Type.STRING },
            purpose: { type: Type.STRING },
            prompt: { type: Type.STRING },
            aspectRatio: { type: Type.STRING },
            consistencyTips: { type: Type.STRING },
            flowDrawerNote: { type: Type.STRING },
          },
          required: [
            'id',
            'type',
            'name',
            'purpose',
            'prompt',
            'aspectRatio',
            'consistencyTips',
            'flowDrawerNote',
          ],
        },
      },
    })
  );

  const updated = JSON.parse((response.text ?? '{}').trim()) as IngredientAsset;
  return {
    ...updated,
    id: ingredient.id,
    type: ingredient.type,
    userUploadedImageUrl: ingredient.userUploadedImageUrl,
  };
}

function clampWords(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return words.join(' ');
  return words.slice(0, maxWords).join(' ');
}

export async function generateContentVaultPlan(
  input: VaultDiscoveryInput
): Promise<VaultVideoItem[]> {
  const ai = getAiClient();

  const weeks: VaultVideoItem['week'][] = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
  const pillars: VaultPillar[] = [
    'Problem & Myth-Buster',
    'Behind-the-Scenes & Value',
    'Offer & Trust Proof',
  ];

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL,
      contents: `Create a 1-month (12-video) short-form video content plan organized across 4 weeks (3 videos per week) for this creator/business:

Skill, Service, or Home Product: ${input.skillOrProduct}
Ideal Buyer or Audience: ${input.audience}
Primary Goal: ${input.primaryGoal}

STRICT STRUCTURE (EXACTLY 12 ITEMS):
- Week 1: id 1 (Problem & Myth-Buster), id 2 (Behind-the-Scenes & Value), id 3 (Offer & Trust Proof)
- Week 2: id 4 (Problem & Myth-Buster), id 5 (Behind-the-Scenes & Value), id 6 (Offer & Trust Proof)
- Week 3: id 7 (Problem & Myth-Buster), id 8 (Behind-the-Scenes & Value), id 9 (Offer & Trust Proof)
- Week 4: id 10 (Problem & Myth-Buster), id 11 (Behind-the-Scenes & Value), id 12 (Offer & Trust Proof)

STRICT COPY LIMITS FOR EVERY ITEM:
- id: integer 1 through 12
- week: exactly "Week 1", "Week 2", "Week 3", or "Week 4"
- pillar: exactly "Problem & Myth-Buster", "Behind-the-Scenes & Value", or "Offer & Trust Proof"
- topic: punchy, specific video topic — MAXIMUM 8 words
- hook: scroll-stopping opening spoken line — MAXIMUM 15 words

Make every week build progressively toward audience trust and conversions aligned with "${input.primaryGoal}". No duplicate ideas. Plain, vivid, beginner-friendly English.`,
      config: {
        systemInstruction:
          'You are a short-form video strategist who builds practical 30-day content calendars for solo creators, home-product sellers, and AI video freelancers. Return a JSON array of 12 objects only.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.INTEGER },
              week: { type: Type.STRING },
              pillar: { type: Type.STRING },
              topic: { type: Type.STRING },
              hook: { type: Type.STRING },
            },
            required: ['id', 'week', 'pillar', 'topic', 'hook'],
          },
        },
      },
    })
  );

  const raw = JSON.parse((response.text ?? '[]').trim()) as Array<{
    id?: number;
    week?: string;
    pillar?: string;
    topic?: string;
    hook?: string;
  }>;

  const list = Array.isArray(raw) ? raw : [];

  return Array.from({ length: 12 }, (_, idx) => {
    const item = list[idx] ?? {};
    const week = weeks[Math.floor(idx / 3)];
    const pillar = pillars[idx % 3];
    return {
      id: idx + 1,
      week,
      pillar,
      topic: clampWords(item.topic || `${pillar}: Idea ${idx + 1}`, 8),
      hook: clampWords(
        item.hook || `Here is a quick shift every ${input.audience} needs today.`,
        15
      ),
      status: 'pending' as const,
    };
  });
}
