import { Hono } from 'hono';
import * as dal from '../dal/likes.js';
import { requireVerifiedMiddleware, optionalAuth } from './auth.js';

const app = new Hono();

// POST /api/likes/toggle — requires email verification & authentication
app.post('/toggle', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  const websiteId = body.websiteId || body.websiteSlug || body.id || body.slug;
  if (!websiteId) return c.json({ error: 'Website ID is required' }, 400);

  try {
    const res = await dal.toggleWebsiteLike(user.id, websiteId);
    return c.json({ data: res });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to toggle like' }, 400);
  }
});

// GET /api/likes/user — get liked website IDs for current authenticated user
app.get('/user', optionalAuth, async (c) => {
  const user = c.get('user');
  if (!user) return c.json({ data: [] });
  const ids = await dal.getUserLikedWebsiteIds(user.id);
  return c.json({ data: ids });
});

export default app;
