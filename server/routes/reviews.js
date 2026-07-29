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

import { requireVerifiedMiddleware } from './auth.js';

// POST /api/reviews — requires email verification
app.post('/', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  body.id = body.id || crypto.randomUUID();
  body.userId = user.id;
  const review = await dal.createReview(body);
  return c.json({ data: review }, 201);
});

// PATCH /api/reviews/:id
app.patch('/:id', async (c) => {
  const body = await c.req.json();
  const review = await dal.updateReview(c.req.param('id'), body);
  if (!review) return c.json({ error: 'Review not found' }, 404);
  return c.json({ data: review });
});

// DELETE /api/reviews/:id (soft delete)
app.delete('/:id', async (c) => {
  const review = await dal.softDeleteReview(c.req.param('id'));
  if (!review) return c.json({ error: 'Review not found' }, 404);
  return c.json({ success: true });
});

// POST /api/reviews/:id/vote
app.post('/:id/vote', async (c) => {
  const { userId } = await c.req.json();
  await dal.voteHelpful(c.req.param('id'), userId);
  return c.json({ success: true });
});

// DELETE /api/reviews/:id/vote
app.delete('/:id/vote', async (c) => {
  const { userId } = await c.req.json();
  await dal.removeVote(c.req.param('id'), userId);
  return c.json({ success: true });
});

export default app;
