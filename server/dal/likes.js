import { eq, and, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { websiteLikes, websites } from '../db/schema/index.js';

/** Toggle website like — returns { liked: boolean, likeCount: number } */
export async function toggleWebsiteLike(userId, websiteIdOrSlug) {
  const [site] = await db.select({ id: websites.id, likeCount: websites.likeCount })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);
  if (!site) throw new Error('Website not found');
  const targetId = site.id;

  const [existing] = await db.select().from(websiteLikes)
    .where(and(eq(websiteLikes.userId, userId), eq(websiteLikes.websiteId, targetId)))
    .limit(1);

  if (existing) {
    await db.delete(websiteLikes).where(eq(websiteLikes.id, existing.id));
    await db.update(websites)
      .set({ likeCount: sql`max(COALESCE(${websites.likeCount}, 0) - 1, 0)` })
      .where(eq(websites.id, targetId));
    
    // Count exact likes
    const [likeCountRow] = await db.select({ count: sql`count(*)` }).from(websiteLikes).where(eq(websiteLikes.websiteId, targetId));
    const exactCount = Number(likeCountRow?.count || 0);
    await db.update(websites).set({ likeCount: exactCount }).where(eq(websites.id, targetId));
    return { liked: false, likeCount: exactCount };
  } else {
    const id = crypto.randomUUID();
    await db.insert(websiteLikes).values({ id, userId, websiteId: targetId });
    
    // Count exact likes
    const [likeCountRow] = await db.select({ count: sql`count(*)` }).from(websiteLikes).where(eq(websiteLikes.websiteId, targetId));
    const exactCount = Number(likeCountRow?.count || 1);
    await db.update(websites).set({ likeCount: exactCount }).where(eq(websites.id, targetId));
    return { liked: true, likeCount: exactCount };
  }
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
