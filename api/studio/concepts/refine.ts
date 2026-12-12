import { refineConcept } from '../../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../../server/http.js';
import type { ConceptCard, DiscoveryAnswers } from '../../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const { discovery, concept, feedback } = await readJsonBody<{
      discovery?: DiscoveryAnswers;
      concept?: ConceptCard;
      feedback?: string;
    }>(req);
    if (!discovery || !concept || !feedback?.trim()) {
      sendJson(res, 400, { error: 'Please enter feedback to refine this concept.' });
      return;
    }
    const updated = await refineConcept(discovery, concept, feedback.trim());
    sendJson(res, 200, { concept: updated });
  } catch (err) {
    handleApiError(res, err);
  }
}
