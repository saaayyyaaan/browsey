import { sqliteTable, text, integer, uniqueIndex, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './users.js';
import { websites } from './websites.js';

// ── Collections ──────────────────────────────────────────────────────────────
export const collections = sqliteTable('collections', {
  id:            text('id').primaryKey(),
  title:         text('title').notNull(),
  description:   text('description').default(''),
  coverImageUrl: text('cover_image_url').default(''),
  creatorId:     text('creator_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  isPublic:      integer('is_public', { mode: 'boolean' }).default(true).notNull(),
  bookmarkCount: integer('bookmark_count').default(0),
  viewCount:     integer('view_count').default(0),
  tags:          text('tags').default('[]'),
  createdAt:     text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt:     text('updated_at').default(sql`(datetime('now'))`).notNull(),
  deletedAt:     text('deleted_at'),
}, (t) => [
  index('collections_creator_idx').on(t.creatorId),
  index('collections_public_idx').on(t.isPublic),
]);

// ── Collection ↔ Website (many-to-many with ordering) ────────────────────────
export const collectionWebsites = sqliteTable('collection_websites', {
  id:           text('id').primaryKey(),
  collectionId: text('collection_id').notNull().references(() => collections.id, { onDelete: 'cascade' }),
  websiteId:    text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  sortOrder:    integer('sort_order').default(0),
  addedAt:      text('added_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('cw_unique_idx').on(t.collectionId, t.websiteId),
  index('cw_collection_idx').on(t.collectionId),
  index('cw_website_idx').on(t.websiteId),
]);

// ── Collection Bookmarks ──────────────────────────────────────────────────────
export const collectionBookmarks = sqliteTable('collection_bookmarks', {
  id:           text('id').primaryKey(),
  collectionId: text('collection_id').notNull().references(() => collections.id, { onDelete: 'cascade' }),
  userId:       text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt:    text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('cb_unique_idx').on(t.collectionId, t.userId),
  index('cb_user_idx').on(t.userId),
]);

// ── Collection Views (Unique view tracking) ──────────────────────────────────
export const collectionViews = sqliteTable('collection_views', {
  id:           text('id').primaryKey(),
  collectionId: text('collection_id').notNull().references(() => collections.id, { onDelete: 'cascade' }),
  visitorKey:   text('visitor_key').notNull(),
  createdAt:    text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('cv_unique_idx').on(t.collectionId, t.visitorKey),
  index('cv_collection_idx').on(t.collectionId),
]);

// ── Collection Comments ──────────────────────────────────────────────────────
export const collectionComments = sqliteTable('collection_comments', {
  id:           text('id').primaryKey(),
  collectionId: text('collection_id').notNull().references(() => collections.id, { onDelete: 'cascade' }),
  userId:       text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  parentId:     text('parent_id'),
  title:        text('title').default(''),
  body:         text('body').notNull(),
  helpfulCount: integer('helpful_count').default(0),
  status:       text('status').default('published'),
  createdAt:    text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt:    text('updated_at').default(sql`(datetime('now'))`).notNull(),
  deletedAt:    text('deleted_at'),
}, (t) => [
  index('cc_collection_idx').on(t.collectionId),
  index('cc_user_idx').on(t.userId),
  index('cc_parent_idx').on(t.parentId),
]);

// ── Collection Comment Votes (Helpful votes) ──────────────────────────────────
export const collectionCommentVotes = sqliteTable('collection_comment_votes', {
  id:        text('id').primaryKey(),
  commentId: text('comment_id').notNull().references(() => collectionComments.id, { onDelete: 'cascade' }),
  userId:    text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  uniqueIndex('ccv_unique_idx').on(t.commentId, t.userId),
  index('ccv_comment_idx').on(t.commentId),
  index('ccv_user_idx').on(t.userId),
]);
