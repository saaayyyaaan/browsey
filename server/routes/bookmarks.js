import { Hono } from 'hono';
import * as dal from '../dal/bookmarks.js';
import { optionalAuth, requireVerifiedMiddleware } from './auth.js';

const app = new Hono();

// POST /api/bookmarks/toggle — requires email verification
app.post('/toggle', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const { websiteId } = await c.req.json();
  const result = await dal.toggleBookmark(user.id, websiteId);
  return c.json(result);
});

// GET /api/bookmarks?userId=...
app.get('/', optionalAuth, async (c) => {
  const authUser = c.get('user');
  const userId = c.req.query('userId');
  if (!userId) return c.json({ error: 'userId required' }, 400);

  // Privacy Guard: Saved bookmarks are strictly private to that user only!
  if (!authUser || (authUser.id !== userId && authUser.username !== userId)) {
    return c.json({ data: [] });
  }

  const data = await dal.getUserBookmarks(authUser.id);
  return c.json({ data });
});

// GET /api/bookmarks/check?userId=...&websiteId=...
app.get('/check', async (c) => {
  const userId = c.req.query('userId');
  const websiteId = c.req.query('websiteId');
  if (!userId || !websiteId) return c.json({ error: 'userId and websiteId required' }, 400);
  const bookmarked = await dal.isBookmarked(userId, websiteId);
  return c.json({ bookmarked });
});

export default app;
