import { sqliteTable, text, integer, uniqueIndex, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './users.js';
import { websites } from './websites.js';

// ── Reviews ──────────────────────────────────────────────────────────────────
export const reviews = sqliteTable('reviews', {
  id:           text('id').primaryKey(),
  websiteId:    text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  userId:       text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  parentId:     text('parent_id'), // null for main reviews, review.id for replies
  rating:       integer('rating').default(0), // 1–5 for main reviews, 0 for replies
  title:        text('title').default(''),
  body:         text('body').default(''),
  helpfulCount: integer('helpful_count').default(0),
  status:       text('status', { enum: ['published', 'hidden', 'flagged'] }).default('published'),
  createdAt:    text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt:    text('updated_at').default(sql`(datetime('now'))`).notNull(),
  deletedAt:    text('deleted_at'),
}, (t) => [
  index('reviews_website_idx').on(t.websiteId),
  index('reviews_user_idx').on(t.userId),
  index('reviews_parent_idx').on(t.parentId),
  index('reviews_created_idx').on(t.createdAt),
]);

// ── Review Votes (helpful) ───────────────────────────────────────────────────
export const reviewVotes = sqliteTable('review_votes', {
  id:        text('id').primaryKey(),
  reviewId:  text('review_id').notNull().references(() => reviews.id, { onDelete: 'cascade' }),
  userId:    text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('rv_unique_idx').on(t.reviewId, t.userId),
  index('rv_review_idx').on(t.reviewId),
]);

// ── Bookmarks ────────────────────────────────────────────────────────────────
export const bookmarks = sqliteTable('bookmarks', {
  id:        text('id').primaryKey(),
  userId:    text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  websiteId: text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('bookmarks_unique_idx').on(t.userId, t.websiteId),
  index('bookmarks_user_idx').on(t.userId),
  index('bookmarks_website_idx').on(t.websiteId),
]);

// ── Follows ──────────────────────────────────────────────────────────────────
export const follows = sqliteTable('follows', {
  id:          text('id').primaryKey(),
  followerId:  text('follower_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  followingId: text('following_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt:   text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('follows_unique_idx').on(t.followerId, t.followingId),
  index('follows_follower_idx').on(t.followerId),
  index('follows_following_idx').on(t.followingId),
]);

// ── Website Views (Unique IP Footprint Tracking) ─────────────────────────────
export const websiteViews = sqliteTable('website_views', {
  id:        text('id').primaryKey(),
  websiteId: text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  visitorIp: text('visitor_ip').notNull(),
  userId:    text('user_id'),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('wv_unique_ip_idx').on(t.websiteId, t.visitorIp),
  index('wv_website_idx').on(t.websiteId),
]);

// ── Website Likes ─────────────────────────────────────────────────────────────
export const websiteLikes = sqliteTable('website_likes', {
  id:        text('id').primaryKey(),
  userId:    text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  websiteId: text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('wl_unique_idx').on(t.userId, t.websiteId),
  index('wl_user_idx').on(t.userId),
  index('wl_website_idx').on(t.websiteId),
]);
