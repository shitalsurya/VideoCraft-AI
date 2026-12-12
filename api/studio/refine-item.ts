import { refineSingleIngredient, refineSingleScene } from '../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http.js';
import type { DiscoveryAnswers, FlowShotCard, IngredientAsset } from '../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const {
      targetType,
      discovery,
      shotCard,
      ingredient,
      allIngredients = [],
      instruction,
      isFlowEditPrompt = false,
    } = await readJsonBody<{
      targetType?: 'scene' | 'ingredient';
      discovery?: DiscoveryAnswers;
      shotCard?: FlowShotCard;
      ingredient?: IngredientAsset;
      allIngredients?: IngredientAsset[];
      instruction?: string;
      isFlowEditPrompt?: boolean;
    }>(req);

    if (!discovery || !instruction?.trim()) {
      sendJson(res, 400, { error: 'Please specify what you want to change.' });
      return;
    }

    if (targetType === 'ingredient' && ingredient) {
      const updatedIngredient = await refineSingleIngredient(
        discovery,
        ingredient,
        instruction.trim()
      );
      sendJson(res, 200, { ingredient: updatedIngredient });
      return;
    }

    if (targetType === 'scene' && shotCard) {
      const updatedShotCard = await refineSingleScene(
        discovery,
        shotCard,
        allIngredients,
        instruction.trim(),
        isFlowEditPrompt
      );
      sendJson(res, 200, { shotCard: updatedShotCard });
      return;
    }

    sendJson(res, 400, { error: 'Invalid target item for refinement.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
