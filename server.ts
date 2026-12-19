import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  ApiError,
  generateConcepts,
  generateContentVaultPlan,
  generateFlowPrompts,
  generateScript,
  generateStoryboard,
  generateTrendPulse,
  refineConcept,
  refineSingleIngredient,
  refineSingleScene,
} from './server/gemini.js';
import type {
  ConceptCard,
  DiscoveryAnswers,
  FlowShotCard,
  IngredientAsset,
  ScriptData,
  StoryboardScene,
  TrendItem,
  VaultDiscoveryInput,
} from './src/types/studio.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Step 0 / Vault — Skill Discovery & 30-Day (12-Video) Content Vault
  app.post('/api/studio/vault', async (req, res) => {
    try {
      const { skillOrProduct, audience, primaryGoal } = req.body as Partial<VaultDiscoveryInput>;
      if (!skillOrProduct?.trim() || !audience?.trim() || !primaryGoal?.trim()) {
        return res
          .status(400)
          .json({ error: 'Please answer all 3 discovery questions to generate your 12-video plan.' });
      }
      const items = await generateContentVaultPlan({
        skillOrProduct: skillOrProduct.trim(),
        audience: audience.trim(),
        primaryGoal: primaryGoal.trim() as VaultDiscoveryInput['primaryGoal'],
      });
      res.json({ items });
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 1.5 — Live Trend & News Pulse (Google Search Grounding)
  app.post('/api/studio/trends', async (req, res) => {
    try {
      const { discovery } = req.body as { discovery?: DiscoveryAnswers };
      if (!discovery) {
        return res.status(400).json({ error: 'Missing project discovery answers.' });
      }
      const data = await generateTrendPulse(discovery);
      res.json(data);
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 2 — Creative Direction Concepts
  app.post('/api/studio/concepts', async (req, res) => {
    try {
      const { discovery, selectedTrends = [] } = req.body as {
        discovery?: DiscoveryAnswers;
        selectedTrends?: TrendItem[];
      };
      if (!discovery) {
        return res.status(400).json({ error: 'Missing project discovery answers.' });
      }
      const concepts = await generateConcepts(discovery, selectedTrends);
      res.json({ concepts });
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 2 — Refine a Single Concept
  app.post('/api/studio/concepts/refine', async (req, res) => {
    try {
      const { discovery, concept, feedback } = req.body as {
        discovery?: DiscoveryAnswers;
        concept?: ConceptCard;
        feedback?: string;
      };
      if (!discovery || !concept || !feedback?.trim()) {
        return res.status(400).json({ error: 'Please enter feedback to refine this concept.' });
      }
      const updated = await refineConcept(discovery, concept, feedback.trim());
      res.json({ concept: updated });
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 3 — Script Generation & Tweaks
  app.post('/api/studio/script', async (req, res) => {
    try {
      const { discovery, concept, selectedTrends = [], tweakInstruction, existingScript } =
        req.body as {
          discovery?: DiscoveryAnswers;
          concept?: ConceptCard;
          selectedTrends?: TrendItem[];
          tweakInstruction?: string;
          existingScript?: ScriptData;
        };
      if (!discovery || !concept) {
        return res.status(400).json({ error: 'Missing discovery brief or selected concept.' });
      }
      const script = await generateScript(
        discovery,
        concept,
        selectedTrends,
        tweakInstruction,
        existingScript
      );
      res.json({ script });
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 4 — Visual Storyboard
  app.post('/api/studio/storyboard', async (req, res) => {
    try {
      const { discovery, concept, script } = req.body as {
        discovery?: DiscoveryAnswers;
        concept?: ConceptCard;
        script?: ScriptData;
      };
      if (!discovery || !concept || !script) {
        return res.status(400).json({ error: 'Missing approved script or concept.' });
      }
      const scenes = await generateStoryboard(discovery, concept, script);
      res.json({ scenes });
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 5 & 7 — Google Flow Ingredients, Shot Cards & Pack Extras
  app.post('/api/studio/flow-prompts', async (req, res) => {
    try {
      const { discovery, concept, script, storyboard } = req.body as {
        discovery?: DiscoveryAnswers;
        concept?: ConceptCard;
        script?: ScriptData;
        storyboard?: StoryboardScene[];
      };
      if (!discovery || !concept || !script || !storyboard?.length) {
        return res.status(400).json({ error: 'Missing approved storyboard scenes.' });
      }
      const flowData = await generateFlowPrompts(discovery, concept, script, storyboard);
      res.json(flowData);
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  // Step 6 — Modular Single-Scene or Single-Ingredient Refinement
  app.post('/api/studio/refine-item', async (req, res) => {
    try {
      const {
        targetType,
        discovery,
        shotCard,
        ingredient,
        allIngredients = [],
        instruction,
        isFlowEditPrompt = false,
      } = req.body as {
        targetType?: 'scene' | 'ingredient';
        discovery?: DiscoveryAnswers;
        shotCard?: FlowShotCard;
        ingredient?: IngredientAsset;
        allIngredients?: IngredientAsset[];
        instruction?: string;
        isFlowEditPrompt?: boolean;
      };

      if (!discovery || !instruction?.trim()) {
        return res.status(400).json({ error: 'Please specify what you want to change.' });
      }

      if (targetType === 'ingredient' && ingredient) {
        const updatedIngredient = await refineSingleIngredient(
          discovery,
          ingredient,
          instruction.trim()
        );
        return res.json({ ingredient: updatedIngredient });
      }

      if (targetType === 'scene' && shotCard) {
        const updatedShotCard = await refineSingleScene(
          discovery,
          shotCard,
          allIngredients,
          instruction.trim(),
          isFlowEditPrompt
        );
        return res.json({ shotCard: updatedShotCard });
      }

      return res.status(400).json({ error: 'Invalid target item for refinement.' });
    } catch (err) {
      const apiErr = err instanceof ApiError ? err : new ApiError(String(err));
      res.status(apiErr.status).json({ error: apiErr.message, code: apiErr.code });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI VIDEO CREATIVE STUDIO server running on http://localhost:${PORT}`);
  });
}

startServer();
