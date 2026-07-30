import { eq, and, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { websiteLikes, websites } from '../db/schema/index.js';

/**
 * Toggle website like — returns { liked: boolean, likeCount: number }
 * Race-safe: inserts first and relies on the unique (user, website) index,
 * so rapid concurrent clicks can never create duplicate likes or drift counts.
 */
export async function toggleWebsiteLike(userId, websiteIdOrSlug) {
  const [site] = await db.select({ id: websites.id })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);
  if (!site) throw new Error('Website not found');
  const targetId = site.id;

  // Attempt to like: the unique index guarantees at most one row per user+website.
  const insertRes = await db.insert(websiteLikes)
    .values({ id: crypto.randomUUID(), userId, websiteId: targetId })
    .onConflictDoNothing();

  let liked;
  if (insertRes.rowsAffected > 0) {
    liked = true;
  } else {
    // Row already existed — this click is an unlike.
    await db.delete(websiteLikes)
      .where(and(eq(websiteLikes.userId, userId), eq(websiteLikes.websiteId, targetId)));
    liked = false;
  }

  // Always persist the exact count so it can never drift.
  const [likeCountRow] = await db.select({ count: sql`count(*)` })
    .from(websiteLikes)
    .where(eq(websiteLikes.websiteId, targetId));
  const exactCount = Number(likeCountRow?.count || 0);
  await db.update(websites).set({ likeCount: exactCount }).where(eq(websites.id, targetId));

  return { liked, likeCount: exactCount };
}

/** Check if user liked a website */
export async function isWebsiteLiked(userId, websiteIdOrSlug) {
  if (!userId) return false;
  const [site] = await db.select({ id: websites.id })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);
  if (!site) return false;

  const [existing] = await db.select().from(websiteLikes)
    .where(and(eq(websiteLikes.userId, userId), eq(websiteLikes.websiteId, site.id)))
    .limit(1);
  return Boolean(existing);
}

/** Get list of website IDs liked by user */
export async function getUserLikedWebsiteIds(userId) {
  if (!userId) return [];
  const rows = await db.select({ websiteId: websiteLikes.websiteId }).from(websiteLikes).where(eq(websiteLikes.userId, userId));
  return rows.map(r => r.websiteId);
}
