import { eq, and, isNull, desc, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { reviews, reviewVotes, users, websites } from '../db/schema/index.js';

/** Get reviews for a website */
export async function getReviewsByWebsite(websiteSlug, limit = 50, offset = 0) {
  const [site] = await db.select({ id: websites.id }).from(websites).where(eq(websites.slug, websiteSlug)).limit(1);
  if (!site) return [];
  return db.select({
    id: reviews.id,
    parentId: reviews.parentId,
    rating: reviews.rating,
    title: reviews.title,
    body: reviews.body,
    helpfulCount: reviews.helpfulCount,
    createdAt: reviews.createdAt,
    userId: users.id,
    userName: users.displayName,
    userAvatar: users.avatarUrl,
    username: users.username,
    isVerified: users.isVerified,
  })
  .from(reviews)
  .innerJoin(users, eq(reviews.userId, users.id))
  .where(and(eq(reviews.websiteId, site.id), isNull(reviews.deletedAt), eq(reviews.status, 'published')))
  .orderBy(desc(reviews.createdAt))
  .limit(limit)
  .offset(offset);
}

/** Get reviews by a user */
export async function getReviewsByUser(userId) {
  return db.select({
    id: reviews.id,
    rating: reviews.rating,
    title: reviews.title,
    body: reviews.body,
    helpfulCount: reviews.helpfulCount,
    createdAt: reviews.createdAt,
    websiteSlug: websites.slug,
    websiteName: websites.name,
  })
  .from(reviews)
  .innerJoin(websites, eq(reviews.websiteId, websites.id))
  .where(and(eq(reviews.userId, userId), isNull(reviews.deletedAt)))
  .orderBy(desc(reviews.createdAt));
}

/** Get review by ID */
export async function getReviewById(id) {
  const [review] = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
  return review || null;
}

/** Get recent reviews across all websites */
export async function getRecentReviews(limit = 5) {
  return db.select({
    id: reviews.id,
    rating: reviews.rating,
    title: reviews.title,
    body: reviews.body,
    helpfulCount: reviews.helpfulCount,
    createdAt: reviews.createdAt,
    userId: users.id,
    userName: users.displayName,
    userAvatar: users.avatarUrl,
    websiteSlug: websites.slug,
    websiteName: websites.name,
  })
  .from(reviews)
  .innerJoin(users, eq(reviews.userId, users.id))
  .innerJoin(websites, eq(reviews.websiteId, websites.id))
  .where(and(isNull(reviews.deletedAt), eq(reviews.status, 'published')))
  .orderBy(desc(reviews.createdAt))
  .limit(limit);
}

/** Create a review */
export async function createReview(data) {
  // Enforce 1 top-level review per user per website
  if (!data.parentId) {
    const existing = await db.select({ id: reviews.id })
      .from(reviews)
      .where(and(
        eq(reviews.websiteId, data.websiteId),
        eq(reviews.userId, data.userId),
        isNull(reviews.parentId),
        isNull(reviews.deletedAt)
      ))
      .limit(1);

    if (existing.length > 0) {
      throw new Error('You have already submitted a review for this website');
    }
  }

  const [review] = await db.insert(reviews).values(data).returning();
  await recalculateWebsiteRating(data.websiteId);
  return review;
}

/** Update a review */
export async function updateReview(id, data) {
  const [review] = await db.update(reviews)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(reviews.id, id))
    .returning();
  if (review) await recalculateWebsiteRating(review.websiteId);
  return review || null;
}

/** Soft delete a review or clear review text for main review while keeping rating */
export async function softDeleteReview(id) {
  const [review] = await db.select().from(reviews).where(eq(reviews.id, id)).limit(1);
  if (!review) return null;

  // If top-level review (with rating), clear text/title but preserve rating
  if (!review.parentId) {
    const [result] = await db.update(reviews)
      .set({ title: null, body: '', updatedAt: new Date().toISOString() })
      .where(eq(reviews.id, id))
      .returning();
    return result || null;
  }

  // If threaded reply, soft-delete by setting deletedAt
  const result = await db.update(reviews)
    .set({ deletedAt: new Date().toISOString(), updatedAt: new Date().toISOString() })
    .where(eq(reviews.id, id))
    .returning();
  await recalculateWebsiteRating(review.websiteId);
  return result[0] || null;
}

/** Vote a review as helpful */
export async function voteHelpful(reviewId, userId) {
  const id = crypto.randomUUID();
  await db.insert(reviewVotes).values({ id, reviewId, userId }).onConflictDoNothing();
  // Update denormalized count
  const votes = await db.select({ id: reviewVotes.id }).from(reviewVotes).where(eq(reviewVotes.reviewId, reviewId));
  await db.update(reviews).set({ helpfulCount: votes.length }).where(eq(reviews.id, reviewId));
}

/** Remove helpful vote */
export async function removeVote(reviewId, userId) {
  await db.delete(reviewVotes).where(and(eq(reviewVotes.reviewId, reviewId), eq(reviewVotes.userId, userId)));
  const votes = await db.select({ id: reviewVotes.id }).from(reviewVotes).where(eq(reviewVotes.reviewId, reviewId));
  await db.update(reviews).set({ helpfulCount: votes.length }).where(eq(reviews.id, reviewId));
}

/** Recalculate website rating from all published main reviews */
export async function recalculateWebsiteRating(websiteId) {
  const rows = await db.select({ rating: reviews.rating })
    .from(reviews)
    .where(and(eq(reviews.websiteId, websiteId), isNull(reviews.deletedAt), isNull(reviews.parentId), eq(reviews.status, 'published')));
  const count = rows.length;
  const avg = count > 0 ? rows.reduce((s, r) => s + r.rating, 0) / count : 0;
  await db.update(websites)
    .set({ ratingAvg: Math.round(avg * 10) / 10, reviewCount: count })
    .where(eq(websites.id, websiteId));
}
