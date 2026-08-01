import { handle } from 'hono/vercel';
import app, { ensureTablesExist } from '../../../server/app.js';

async function handler(req) {
  await ensureTablesExist();
  const h = handle(app);
  return h(req);
}

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
