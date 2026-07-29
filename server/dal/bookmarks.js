import { eq, and, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { bookmarks, websites } from '../db/schema/index.js';
import { enrichWebsiteList } from './websites.js';

/** Get all bookmarks for a user */
export async function getUserBookmarks(userId) {
  const rows = await db.select({
    id: websites.id,
    slug: websites.slug,
    name: websites.name,
    tagline: websites.tagline,
    description: websites.description,
    url: websites.url,
    pricing: websites.pricing,
    ratingAvg: websites.ratingAvg,
    reviewCount: websites.reviewCount,
    bookmarkCount: websites.bookmarkCount,
    viewCount: websites.viewCount,
    mark: websites.mark,
    tint: websites.tint,
    bookmarkedAt: bookmarks.createdAt,
  })
  .from(bookmarks)
  .innerJoin(websites, eq(bookmarks.websiteId, websites.id))
  .where(eq(bookmarks.userId, userId));

  return enrichWebsiteList(rows);
}

/** Toggle bookmark — returns { bookmarked: true/false } */
export async function toggleBookmark(userId, websiteIdOrSlug) {
  const [site] = await db.select({ id: websites.id })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);
  const targetId = site ? site.id : websiteIdOrSlug;

  const [existing] = await db.select().from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.websiteId, targetId)))
    .limit(1);

  if (existing) {
    await db.delete(bookmarks).where(eq(bookmarks.id, existing.id));
    await db.update(websites)
      .set({ bookmarkCount: sql`max(${websites.bookmarkCount} - 1, 0)` })
      .where(eq(websites.id, targetId));
    const [updated] = await db.select({ count: websites.bookmarkCount }).from(websites).where(eq(websites.id, targetId));
    return { bookmarked: false, count: updated?.count || 0 };
  } else {
    const id = crypto.randomUUID();
    await db.insert(bookmarks).values({ id, userId, websiteId: targetId });
    await db.update(websites)
      .set({ bookmarkCount: sql`${websites.bookmarkCount} + 1` })
      .where(eq(websites.id, targetId));
    const [updated] = await db.select({ count: websites.bookmarkCount }).from(websites).where(eq(websites.id, targetId));
    return { bookmarked: true, count: updated?.count || 1 };
  }
}

/** Check if a user has bookmarked a website */
export async function isBookmarked(userId, websiteIdOrSlug) {
  const [site] = await db.select({ id: websites.id })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);
  const targetId = site ? site.id : websiteIdOrSlug;

  const [row] = await db.select().from(bookmarks)
    .where(and(eq(bookmarks.userId, userId), eq(bookmarks.websiteId, targetId)))
    .limit(1);
  return !!row;
}
