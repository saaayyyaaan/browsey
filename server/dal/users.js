import { eq, and, isNull, like, or } from 'drizzle-orm';
import { db } from '../db/index.js';
import { users, userSocialLinks, userBadges, badges, follows } from '../db/schema/index.js';

/** Search users by username or displayName */
export async function searchUsers(query, limit = 10) {
  if (!query || !query.trim()) return [];
  const clean = query.trim().replace(/^@/, '');
  const pattern = `%${clean}%`;

  return db.select({
    id: users.id,
    username: users.username,
    displayName: users.displayName,
    avatarUrl: users.avatarUrl,
    bio: users.bio,
    role: users.role,
  })
  .from(users)
  .where(
    and(
      isNull(users.deletedAt),
      or(
        like(users.username, pattern),
        like(users.displayName, pattern)
      )
    )
  )
  .limit(limit);
}

/** Get user by ID (excludes soft-deleted) */
export async function getUserById(id) {
  const [user] = await db.select().from(users).where(and(eq(users.id, id), isNull(users.deletedAt))).limit(1);
  return user || null;
}

/** Get user by username (excludes soft-deleted) */
export async function getUserByUsername(username) {
  const [user] = await db.select().from(users).where(and(eq(users.username, username), isNull(users.deletedAt))).limit(1);
  return user || null;
}

/** Get user by email */
export async function getUserByEmail(email) {
  const [user] = await db.select().from(users).where(and(eq(users.email, email), isNull(users.deletedAt))).limit(1);
  return user || null;
}

/** Create a new user */
export async function createUser(data) {
  const [user] = await db.insert(users).values(data).returning();
  return user;
}

/** Update a user */
export async function updateUser(id, data) {
  const [user] = await db.update(users)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(users.id, id))
    .returning();
  return user || null;
}

/** Soft delete a user */
export async function softDeleteUser(id) {
  return updateUser(id, { deletedAt: new Date().toISOString() });
}

/** Get badges for a user */
export async function getUserBadges(userId) {
  return db.select({
    id: badges.id,
    name: badges.name,
    icon: badges.icon,
    description: badges.description,
    earnedAt: userBadges.earnedAt,
  })
  .from(userBadges)
  .innerJoin(badges, eq(userBadges.badgeId, badges.id))
  .where(eq(userBadges.userId, userId));
}

/** Award a badge to a user */
export async function awardBadge(userId, badgeId, earnedAt) {
  const id = crypto.randomUUID();
  await db.insert(userBadges).values({ id, userId, badgeId, earnedAt: earnedAt || new Date().toISOString() }).onConflictDoNothing();
}

// ── Social Links ─────────────────────────────────────────────────────────────

/** Get social links for a user */
export async function getUserSocialLinks(userId) {
  return db.select({
    platform: userSocialLinks.platform,
    url: userSocialLinks.url,
  }).from(userSocialLinks).where(eq(userSocialLinks.userId, userId));
}

/** Set social links for a user (replaces all) */
export async function setUserSocialLinks(userId, links) {
  // Delete existing
  await db.delete(userSocialLinks).where(eq(userSocialLinks.userId, userId));
  // Insert new
  if (links && links.length > 0) {
    const values = links
      .filter(l => l.platform && l.url)
      .map(l => ({ id: crypto.randomUUID(), userId, platform: l.platform.trim(), url: l.url.trim() }));
    if (values.length > 0) {
      await db.insert(userSocialLinks).values(values);
    }
  }
}

// ── Follows ──────────────────────────────────────────────────────────────────

/** Get followers of a user */
export async function getFollowers(userIdOrUsername, viewerId = null) {
  const [target] = await db.select({ id: users.id }).from(users)
    .where(or(eq(users.id, userIdOrUsername), eq(users.username, userIdOrUsername)))
    .limit(1);
  if (!target) return [];

  const list = await db.select({
    id: users.id,
    username: users.username,
    displayName: users.displayName,
    avatarUrl: users.avatarUrl,
    bio: users.bio,
    followedAt: follows.createdAt,
  })
  .from(follows)
  .innerJoin(users, eq(follows.followerId, users.id))
  .where(eq(follows.followingId, target.id));

  if (!viewerId) return list.map(u => ({ ...u, isFollowing: false }));

  const viewerFollows = await db.select({ followingId: follows.followingId })
    .from(follows)
    .where(eq(follows.followerId, viewerId));
  const viewerSet = new Set(viewerFollows.map(f => f.followingId));

  return list.map(u => ({
    ...u,
    isFollowing: viewerSet.has(u.id),
  }));
}

/** Get who a user is following */
export async function getFollowing(userIdOrUsername, viewerId = null) {
  const [target] = await db.select({ id: users.id }).from(users)
    .where(or(eq(users.id, userIdOrUsername), eq(users.username, userIdOrUsername)))
    .limit(1);
  if (!target) return [];

  const list = await db.select({
    id: users.id,
    username: users.username,
    displayName: users.displayName,
    avatarUrl: users.avatarUrl,
    bio: users.bio,
    followedAt: follows.createdAt,
  })
  .from(follows)
  .innerJoin(users, eq(follows.followingId, users.id))
  .where(eq(follows.followerId, target.id));

  if (!viewerId) return list.map(u => ({ ...u, isFollowing: false }));

  const viewerFollows = await db.select({ followingId: follows.followingId })
    .from(follows)
    .where(eq(follows.followerId, viewerId));
  const viewerSet = new Set(viewerFollows.map(f => f.followingId));

  return list.map(u => ({
    ...u,
    isFollowing: viewerSet.has(u.id),
  }));
}

/** Check if followerId follows followingId */
export async function isFollowing(followerId, followingId) {
  const [row] = await db.select({ id: follows.id }).from(follows)
    .where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)))
    .limit(1);
  return !!row;
}

/** Follow a user */
export async function follow(followerId, followingId) {
  const id = crypto.randomUUID();
  await db.insert(follows).values({ id, followerId, followingId }).onConflictDoNothing();
}

/** Unfollow a user */
export async function unfollow(followerId, followingId) {
  await db.delete(follows).where(and(eq(follows.followerId, followerId), eq(follows.followingId, followingId)));
}

/** Count followers */
export async function getFollowerCount(userId) {
  const rows = await db.select({ id: follows.id }).from(follows).where(eq(follows.followingId, userId));
  return rows.length;
}

/** Count following */
export async function getFollowingCount(userId) {
  const rows = await db.select({ id: follows.id }).from(follows).where(eq(follows.followerId, userId));
  return rows.length;
}
