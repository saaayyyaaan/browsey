import { Hono } from 'hono';
import * as usersDal from '../dal/users.js';
import * as bookmarksDal from '../dal/bookmarks.js';
import * as reviewsDal from '../dal/reviews.js';
import * as collectionsDal from '../dal/collections.js';
import * as websitesDal from '../dal/websites.js';
import { authMiddleware, optionalAuth, requireVerifiedMiddleware } from './auth.js';
import { db } from '../db/index.js';
import { websites } from '../db/schema/index.js';
import { eq, isNull, and } from 'drizzle-orm';

const app = new Hono();

// GET /api/users/search — search users by username or display name
app.get('/search', async (c) => {
  const query = c.req.query('q') || '';
  const limit = parseInt(c.req.query('limit') || '8', 10);
  const userResults = await usersDal.searchUsers(query, limit);
  return c.json({ data: userResults });
});

// GET /api/users/:username — public profile with social links, follow status
app.get('/:username', optionalAuth, async (c) => {
  const user = await usersDal.getUserByUsername(c.req.param('username'));
  if (!user) return c.json({ error: 'User not found' }, 404);

  const [badgesData, followerCount, followingCount, socialLinks] = await Promise.all([
    usersDal.getUserBadges(user.id),
    usersDal.getFollowerCount(user.id),
    usersDal.getFollowingCount(user.id),
    usersDal.getUserSocialLinks(user.id),
  ]);

  // Check follow status if viewer is logged in
  const viewer = c.get('user');
  let isFollowingUser = false;
  if (viewer && viewer.id !== user.id) {
    isFollowingUser = await usersDal.isFollowing(viewer.id, user.id);
  }

  // Count submitted websites
  const submittedSites = await db.select({ id: websites.id }).from(websites)
    .where(and(eq(websites.submittedBy, user.id), isNull(websites.deletedAt)));

  return c.json({
    data: {
      ...user,
      passwordHash: undefined,
      badges: badgesData,
      followerCount,
      followingCount,
      socialLinks,
      isFollowing: isFollowingUser,
      submittedWebsitesCount: submittedSites.length,
    }
  });
});

// GET /api/users/:username/websites — websites submitted by this user
app.get('/:username/websites', async (c) => {
  const user = await usersDal.getUserByUsername(c.req.param('username'));
  if (!user) return c.json({ error: 'User not found' }, 404);

  const sites = await db.select().from(websites)
    .where(and(eq(websites.submittedBy, user.id), isNull(websites.deletedAt), eq(websites.status, 'published')));

  const enrichedSites = await websitesDal.enrichWebsiteList(sites);
  return c.json({ data: enrichedSites });
});

// GET /api/users/:username/owned-websites — websites where this user is verified domain owner
app.get('/:username/owned-websites', async (c) => {
  const username = c.req.param('username');
  const user = await usersDal.getUserByUsername(username);
  if (!user) return c.json({ error: 'User not found' }, 404);

  const owned = await websitesDal.getWebsitesByOwner(username);
  return c.json({ data: owned });
});

// GET /api/users/:username/collections — collections created by this user
app.get('/:username/collections', optionalAuth, async (c) => {
  const user = await usersDal.getUserByUsername(c.req.param('username'));
  if (!user) return c.json({ error: 'User not found' }, 404);

  const viewer = c.get('user');
  const includePrivate = viewer && viewer.id === user.id;
  const data = await collectionsDal.getUserCollections(user.id, includePrivate);
  return c.json({ data });
});

// PATCH /api/users/:id
app.patch('/:id', async (c) => {
  const body = await c.req.json();
  const user = await usersDal.updateUser(c.req.param('id'), body);
  if (!user) return c.json({ error: 'User not found' }, 404);
  return c.json({ data: user });
});

// GET /api/users/:id/bookmarks
app.get('/:id/bookmarks', optionalAuth, async (c) => {
  const authUser = c.get('user');
  const targetId = c.req.param('id');

  // Privacy Guard: Saved bookmarks are strictly private to that user only!
  if (!authUser || authUser.id !== targetId) {
    return c.json({ data: [] });
  }

  const data = await bookmarksDal.getUserBookmarks(targetId);
  return c.json({ data });
});

// GET /api/users/:id/reviews
app.get('/:id/reviews', async (c) => {
  const data = await reviewsDal.getReviewsByUser(c.req.param('id'));
  return c.json({ data });
});

// GET /api/users/:id/followers
app.get('/:id/followers', optionalAuth, async (c) => {
  const viewer = c.get('user');
  const data = await usersDal.getFollowers(c.req.param('id'), viewer?.id);
  return c.json({ data });
});

// GET /api/users/:id/following
app.get('/:id/following', optionalAuth, async (c) => {
  const viewer = c.get('user');
  const data = await usersDal.getFollowing(c.req.param('id'), viewer?.id);
  return c.json({ data });
});

// POST /api/users/:id/follow — requires email verification
app.post('/:id/follow', requireVerifiedMiddleware, async (c) => {
  const viewer = c.get('user');
  const targetId = c.req.param('id');
  if (viewer.id === targetId) return c.json({ error: 'Cannot follow yourself' }, 400);
  await usersDal.follow(viewer.id, targetId);
  return c.json({ success: true });
});

// DELETE /api/users/:id/follow — requires email verification
app.delete('/:id/follow', requireVerifiedMiddleware, async (c) => {
  const viewer = c.get('user');
  const targetId = c.req.param('id');
  await usersDal.unfollow(viewer.id, targetId);
  return c.json({ success: true });
});

export default app;
