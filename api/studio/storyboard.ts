import { generateStoryboard } from '../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http.js';
import type { ConceptCard, DiscoveryAnswers, ScriptData } from '../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const { discovery, concept, script } = await readJsonBody<{
      discovery?: DiscoveryAnswers;
      concept?: ConceptCard;
      script?: ScriptData;
    }>(req);
    if (!discovery || !concept || !script) {
      sendJson(res, 400, { error: 'Missing approved script or concept.' });
      return;
    }
    const scenes = await generateStoryboard(discovery, concept, script);
    sendJson(res, 200, { scenes });
  } catch (err) {
    handleApiError(res, err);
  }
}
