import { generateContentVaultPlan } from '../../server/gemini.js';
import {
  handleApiError,
  readJsonBody,
  requireMethod,
  sendJson,
  type VercelRequest,
  type VercelResponse,
} from '../../server/http.js';
import type { VaultDiscoveryInput } from '../../src/types/studio.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'POST')) return;
  try {
    const { skillOrProduct, audience, primaryGoal } =
      await readJsonBody<Partial<VaultDiscoveryInput>>(req);
    if (!skillOrProduct?.trim() || !audience?.trim() || !primaryGoal?.trim()) {
      sendJson(res, 400, {
        error: 'Please answer all 3 discovery questions to generate your 12-video plan.',
      });
      return;
    }
    const items = await generateContentVaultPlan({
      skillOrProduct: skillOrProduct.trim(),
      audience: audience.trim(),
      primaryGoal: primaryGoal.trim() as VaultDiscoveryInput['primaryGoal'],
    });
    sendJson(res, 200, { items });
  } catch (err) {
    handleApiError(res, err);
  }
}
