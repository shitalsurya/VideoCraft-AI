import { generateFlowPrompts } from '../../server/gemini';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http';
import type {
  ConceptCard,
  DiscoveryAnswers,
  ScriptData,
  StoryboardScene,
} from '../../src/types/studio';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const { discovery, concept, script, storyboard } = await readJsonBody<{
      discovery?: DiscoveryAnswers;
      concept?: ConceptCard;
      script?: ScriptData;
      storyboard?: StoryboardScene[];
    }>(req);
    if (!discovery || !concept || !script || !storyboard?.length) {
      sendJson(res, 400, { error: 'Missing approved storyboard scenes.' });
      return;
    }
    const flowData = await generateFlowPrompts(discovery, concept, script, storyboard);
    sendJson(res, 200, flowData);
  } catch (err) {
    handleApiError(res, err);
  }
}
