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

/**
 * Toggle bookmark — returns { bookmarked: boolean, count: number }
 * Race-safe: inserts first and relies on the unique (user, website) index,
 * then recomputes the exact count so it can never drift under rapid clicks.
 */
export async function toggleBookmark(userId, websiteIdOrSlug) {
  const [site] = await db.select({ id: websites.id })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);
  if (!site) throw new Error('Website not found');
  const targetId = site.id;

  const insertRes = await db.insert(bookmarks)
    .values({ id: crypto.randomUUID(), userId, websiteId: targetId })
    .onConflictDoNothing();

  let bookmarked;
  if (insertRes.rowsAffected > 0) {
    bookmarked = true;
  } else {
    // Row already existed — this click is an unsave.
    await db.delete(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.websiteId, targetId)));
    bookmarked = false;
  }

  // Always persist the exact count instead of incrementing/decrementing.
  const [countRow] = await db.select({ count: sql`count(*)` })
    .from(bookmarks)
    .where(eq(bookmarks.websiteId, targetId));
  const exactCount = Number(countRow?.count || 0);
  await db.update(websites).set({ bookmarkCount: exactCount }).where(eq(websites.id, targetId));

  return { bookmarked, count: exactCount };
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
