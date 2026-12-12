import { requireMethod, sendJson, type VercelRequest, type VercelResponse } from '../server/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireMethod(req, res, 'GET')) return;
  sendJson(res, 200, { status: 'ok' });
}
