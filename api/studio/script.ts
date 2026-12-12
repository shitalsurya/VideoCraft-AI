import { generateScript } from '../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http.js';
import type { ConceptCard, DiscoveryAnswers, ScriptData, TrendItem } from '../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const {
      discovery,
      concept,
      selectedTrends = [],
      tweakInstruction,
      existingScript,
    } = await readJsonBody<{
      discovery?: DiscoveryAnswers;
      concept?: ConceptCard;
      selectedTrends?: TrendItem[];
      tweakInstruction?: string;
      existingScript?: ScriptData;
    }>(req);
    if (!discovery || !concept) {
      sendJson(res, 400, { error: 'Missing discovery brief or selected concept.' });
      return;
    }
    const script = await generateScript(
      discovery,
      concept,
      selectedTrends,
      tweakInstruction,
      existingScript
    );
    sendJson(res, 200, { script });
  } catch (err) {
    handleApiError(res, err);
  }
}
