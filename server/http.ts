import type { IncomingMessage, ServerResponse } from 'node:http';
import { ApiError } from './gemini.js';

export type VercelRequest = IncomingMessage & {
  body?: unknown;
  query?: Record<string, string | string[]>;
};

export type VercelResponse = ServerResponse & {
  status?: (code: number) => VercelResponse;
  json?: (body: unknown) => void;
};

export function sendJson(res: VercelResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

export function requireMethod(
  req: VercelRequest,
  res: VercelResponse,
  method: 'GET' | 'POST'
): boolean {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Allow', `${method}, OPTIONS`);
    res.end();
    return false;
  }
  if (req.method !== method) {
    res.setHeader('Allow', `${method}, OPTIONS`);
    sendJson(res, 405, { error: `Method ${req.method ?? 'UNKNOWN'} not allowed. Expected ${method}.` });
    return false;
  }
  return true;
}

export async function readJsonBody<T>(req: VercelRequest): Promise<T> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      return (req.body.trim() ? JSON.parse(req.body) : {}) as T;
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8').trim();
      return (text ? JSON.parse(text) : {}) as T;
    }
    return req.body as T;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}

export function handleApiError(res: VercelResponse, err: unknown): void {
  const apiErr = err instanceof ApiError ? err : new ApiError(err instanceof Error ? err.message : String(err));
  sendJson(res, apiErr.status, { error: apiErr.message, code: apiErr.code });
}
