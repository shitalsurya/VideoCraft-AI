import { generateStoryboard } from '../../server/gemini';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http';
import type { ConceptCard, DiscoveryAnswers, ScriptData } from '../../src/types/studio';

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
