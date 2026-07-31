import { Hono } from 'hono';
import * as dal from '../dal/reviews.js';

const app = new Hono();

// GET /api/reviews?website=slug
app.get('/', async (c) => {
  const websiteSlug = c.req.query('website');
  const limit = parseInt(c.req.query('limit') || '20');
  const offset = parseInt(c.req.query('offset') || '0');
  if (websiteSlug) {
    const data = await dal.getReviewsByWebsite(websiteSlug, limit, offset);
    return c.json({ data });
  }
  const data = await dal.getRecentReviews(limit);
  return c.json({ data });
});

import { authMiddleware, requireVerifiedMiddleware } from './auth.js';

// POST /api/reviews — requires email verification
app.post('/', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  body.id = body.id || crypto.randomUUID();
  body.userId = user.id;
  const review = await dal.createReview(body);
  return c.json({ data: review }, 201);
});

// PATCH /api/reviews/:id — requires auth & reviewer ownership
app.patch('/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  const existing = await dal.getReviewById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Review not found' }, 404);
  if (existing.userId !== user.id && user.role !== 'admin') {
    return c.json({ error: 'Not authorized to edit this review' }, 403);
  }
  const body = await c.req.json();
  delete body.userId; // Prevent hijacking reviewer ID
  delete body.websiteId;
  const review = await dal.updateReview(c.req.param('id'), body);
  return c.json({ data: review });
});

// DELETE /api/reviews/:id — requires auth & reviewer ownership (or admin)
app.delete('/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  const existing = await dal.getReviewById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Review not found' }, 404);
  if (existing.userId !== user.id && user.role !== 'admin') {
    return c.json({ error: 'Not authorized to delete this review' }, 403);
  }
  await dal.softDeleteReview(c.req.param('id'));
  return c.json({ success: true });
});

// POST /api/reviews/:id/vote — requires auth
app.post('/:id/vote', authMiddleware, async (c) => {
  const user = c.get('user');
  await dal.voteHelpful(c.req.param('id'), user.id);
  return c.json({ success: true });
});

// DELETE /api/reviews/:id/vote — requires auth
app.delete('/:id/vote', authMiddleware, async (c) => {
  const user = c.get('user');
  await dal.removeVote(c.req.param('id'), user.id);
  return c.json({ success: true });
});

export default app;
