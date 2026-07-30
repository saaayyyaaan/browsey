import { Hono } from 'hono';
import * as dal from '../dal/collections.js';
import * as usersDal from '../dal/users.js';
import { authMiddleware, optionalAuth, requireVerifiedMiddleware } from './auth.js';

const app = new Hono();

function processTags(tagsInput) {
  if (!tagsInput) return JSON.stringify([]);
  let arr = [];
  if (typeof tagsInput === 'string') {
    arr = tagsInput.split(',').map(t => t.trim().toLowerCase().replace(/^#/, '')).filter(Boolean);
  } else if (Array.isArray(tagsInput)) {
    arr = tagsInput.map(t => String(t).trim().toLowerCase().replace(/^#/, '')).filter(Boolean);
  }
  const unique = Array.from(new Set(arr)).slice(0, 5);
  return JSON.stringify(unique);
}

// GET /api/collections
app.get('/', optionalAuth, async (c) => {
  const limit = parseInt(c.req.query('limit') || '50');
  const offset = parseInt(c.req.query('offset') || '0');
  const search = c.req.query('search') || c.req.query('q') || '';
  const tag = c.req.query('tag') || '';
  const sort = c.req.query('sort') || 'saved';

  const data = await dal.getPublicCollections({ limit, offset, search, tag, sort });

  // Attach per-user saved state so cards show correct save status instantly
  const user = c.get('user');
  if (user && data.length) {
    const savedIds = new Set(await dal.getBookmarkedCollectionIds(user.id));
    for (const col of data) col.isBookmarked = savedIds.has(col.id);
  }

  return c.json({ data });
});

// GET /api/collections/user/bookmarks — get user's bookmarked collections
app.get('/user/bookmarks', optionalAuth, async (c) => {
  const authUser = c.get('user');
  const userIdParam = c.req.query('userId') || authUser?.id;
  if (!userIdParam) return c.json({ data: [] });
  const data = await dal.getBookmarkedCollectionsByUser(userIdParam);
  return c.json({ data });
});

// GET /api/collections/:id
app.get('/:id', optionalAuth, async (c) => {
  const col = await dal.getCollectionById(c.req.param('id'));
  if (!col) return c.json({ error: 'Collection not found' }, 404);

  const viewer = c.get('user');
  const isCreator = Boolean(
    viewer && col && (viewer.id === col.creatorId || viewer.username === col.creatorUsername)
  );

  if (!col.isPublic && !isCreator) {
    return c.json({ error: 'This collection is private' }, 403);
  }

  // Attach per-user saved state
  if (viewer) {
    col.isBookmarked = await dal.isCollectionBookmarked(col.id, viewer.id);
  }

  return c.json({ data: col });
});

// POST /api/collections — email verification required
app.post('/', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  body.id = body.id || crypto.randomUUID();
  body.creatorId = user.id;

  const websiteSlugs = body.websiteSlugs;
  delete body.websiteSlugs;

  if ('tags' in body) {
    body.tags = processTags(body.tags);
  }

  const col = await dal.createCollection(body);

  if (Array.isArray(websiteSlugs)) {
    await dal.setCollectionWebsites(col.id, websiteSlugs);
  }

  const fullCol = await dal.getCollectionById(col.id);
  return c.json({ data: fullCol }, 201);
});

// PATCH /api/collections/:id — auth required, creator only
app.patch('/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  const existing = await dal.getCollectionById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Collection not found' }, 404);
  if (existing.creatorId !== user.id) return c.json({ error: 'Not authorized' }, 403);
  
  const body = await c.req.json();
  const websiteSlugs = body.websiteSlugs;
  delete body.websiteSlugs;

  if ('tags' in body) {
    body.tags = processTags(body.tags);
  }

  await dal.updateCollection(c.req.param('id'), body);

  if (Array.isArray(websiteSlugs)) {
    await dal.setCollectionWebsites(c.req.param('id'), websiteSlugs);
  }

  const fullCol = await dal.getCollectionById(c.req.param('id'));
  return c.json({ data: fullCol });
});

// DELETE /api/collections/:id — auth required, creator only
app.delete('/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  const existing = await dal.getCollectionById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Collection not found' }, 404);
  if (existing.creatorId !== user.id) return c.json({ error: 'Not authorized' }, 403);

  await dal.softDeleteCollection(c.req.param('id'));
  return c.json({ success: true });
});

// POST /api/collections/:id/websites
app.post('/:id/websites', authMiddleware, async (c) => {
  const user = c.get('user');
  const existing = await dal.getCollectionById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Collection not found' }, 404);
  if (existing.creatorId !== user.id) return c.json({ error: 'Not authorized' }, 403);

  const { websiteId, sortOrder } = await c.req.json();
  await dal.addWebsiteToCollection(c.req.param('id'), websiteId, sortOrder || 0);
  return c.json({ success: true });
});

// DELETE /api/collections/:id/websites
app.delete('/:id/websites', authMiddleware, async (c) => {
  const user = c.get('user');
  const existing = await dal.getCollectionById(c.req.param('id'));
  if (!existing) return c.json({ error: 'Collection not found' }, 404);
  if (existing.creatorId !== user.id) return c.json({ error: 'Not authorized' }, 403);

  const { websiteId } = await c.req.json();
  await dal.removeWebsiteFromCollection(c.req.param('id'), websiteId);
  return c.json({ success: true });
});

// POST /api/collections/:id/view — unique view tracking
app.post('/:id/view', optionalAuth, async (c) => {
  const user = c.get('user');
  const body = await c.req.json().catch(() => ({}));
  const ip = c.req.header('x-forwarded-for') || c.req.header('cf-connecting-ip') || 'anon-client';
  const visitorKey = user?.id ? `user:${user.id}` : (body.visitorId ? `anon:${body.visitorId}` : `ip:${ip}`);

  await dal.trackUniqueCollectionView(c.req.param('id'), visitorKey);
  const updatedCol = await dal.getCollectionById(c.req.param('id'));
  return c.json({ data: { viewCount: updatedCol?.viewCount || 0 } });
});

// GET /api/collections/:id/bookmark — check if bookmarked
app.get('/:id/bookmark', optionalAuth, async (c) => {
  const user = c.get('user');
  if (!user) return c.json({ data: { bookmarked: false } });
  const bookmarked = await dal.isCollectionBookmarked(c.req.param('id'), user.id);
  return c.json({ data: { bookmarked } });
});

// POST /api/collections/:id/bookmark — toggle bookmark
app.post('/:id/bookmark', authMiddleware, async (c) => {
  const user = c.get('user');
  const collectionId = c.req.param('id');
  const col = await dal.getCollectionById(collectionId);
  if (!col) return c.json({ error: 'Collection not found' }, 404);
  if (user && (col.creatorId === user.id || col.creatorUsername === user.username)) {
    return c.json({ error: 'You cannot save your own collection' }, 400);
  }
  const result = await dal.toggleCollectionBookmark(collectionId, user.id);
  return c.json({ data: result });
});

// GET /api/collections/:id/comments
app.get('/:id/comments', async (c) => {
  const comments = await dal.getCollectionComments(c.req.param('id'));
  return c.json({ data: comments });
});

// POST /api/collections/:id/comments — requires email verification
app.post('/:id/comments', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const collectionId = c.req.param('id');
  const bodyData = await c.req.json();
  if (!bodyData.body || !bodyData.body.trim()) {
    return c.json({ error: 'Comment body cannot be empty' }, 400);
  }

  const comment = await dal.createCollectionComment({
    collectionId,
    userId: user.id,
    parentId: bodyData.parentId || null,
    title: bodyData.title || '',
    body: bodyData.body.trim(),
  });

  return c.json({ data: comment });
});

// POST /api/collections/comments/:commentId/vote
app.post('/comments/:commentId/vote', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const commentId = c.req.param('commentId');
  const voted = await dal.voteCollectionComment(commentId, user.id);
  return c.json({ success: true, voted });
});

// DELETE /api/collections/comments/:commentId
app.delete('/comments/:commentId', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const commentId = c.req.param('commentId');
  const success = await dal.deleteCollectionComment(commentId, user.id);
  if (!success) return c.json({ error: 'Unauthorized or comment not found' }, 403);
  return c.json({ success: true });
});

export default app;
