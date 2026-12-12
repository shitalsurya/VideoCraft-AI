import { generateTrendPulse } from '../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http.js';
import type { DiscoveryAnswers } from '../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const { discovery } = await readJsonBody<{ discovery?: DiscoveryAnswers }>(req);
    if (!discovery) {
      sendJson(res, 400, { error: 'Missing project discovery answers.' });
      return;
    }
    const data = await generateTrendPulse(discovery);
    sendJson(res, 200, data);
  } catch (err) {
    handleApiError(res, err);
  }
}
