import { generateConcepts } from '../../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../../server/http.js';
import type { DiscoveryAnswers, TrendItem } from '../../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const { discovery, selectedTrends = [] } = await readJsonBody<{
      discovery?: DiscoveryAnswers;
      selectedTrends?: TrendItem[];
    }>(req);
    if (!discovery) {
      sendJson(res, 400, { error: 'Missing project discovery answers.' });
      return;
    }
    const concepts = await generateConcepts(discovery, selectedTrends);
    sendJson(res, 200, { concepts });
  } catch (err) {
    handleApiError(res, err);
  }
}
