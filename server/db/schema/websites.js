import { sqliteTable, text, integer, real, uniqueIndex, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './users.js';
import { categories } from './taxonomies.js';
import { tags } from './taxonomies.js';
import { technologies } from './taxonomies.js';

// ── Websites ─────────────────────────────────────────────────────────────────
export const websites = sqliteTable('websites', {
  id:            text('id').primaryKey(),
  slug:          text('slug').notNull(),
  name:          text('name').notNull(),
  tagline:       text('tagline').default(''),
  description:   text('description').default(''),
  url:           text('url').notNull(),
  pricing:       text('pricing', { enum: ['free', 'freemium', 'paid', 'open-source', 'contact'] }).default('free'),
  launchYear:    integer('launch_year'),
  founder:       text('founder'),
  company:       text('company'),
  ratingAvg:     real('rating_avg').default(0),
  reviewCount:   integer('review_count').default(0),
  bookmarkCount: integer('bookmark_count').default(0),
  likeCount:     integer('like_count').default(0),
  viewCount:     integer('view_count').default(0),
  isFeatured:    integer('is_featured', { mode: 'boolean' }).default(false),
  isSponsored:   integer('is_sponsored', { mode: 'boolean' }).default(false),
  isVerified:    integer('is_verified', { mode: 'boolean' }).default(false),
  isTrending:    integer('is_trending', { mode: 'boolean' }).default(false),
  status:        text('status', { enum: ['draft', 'pending', 'published', 'rejected', 'archived'] }).default('published'),
  submittedBy:   text('submitted_by').references(() => users.id, { onDelete: 'set null' }),
  mark:          text('mark').default(''),
  tint:          text('tint').default(''),
  createdAt:     text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt:     text('updated_at').default(sql`(datetime('now'))`).notNull(),
  deletedAt:     text('deleted_at'),
}, (t) => [
  uniqueIndex('websites_slug_idx').on(t.slug),
  index('websites_status_idx').on(t.status),
  index('websites_rating_idx').on(t.ratingAvg),
  index('websites_views_idx').on(t.viewCount),
  index('websites_created_idx').on(t.createdAt),
  index('websites_submitted_by_idx').on(t.submittedBy),
]);

// ── Website ↔ Category (many-to-many) ────────────────────────────────────────
export const websiteCategories = sqliteTable('website_categories', {
  id:         text('id').primaryKey(),
  websiteId:  text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  categoryId: text('category_id').notNull().references(() => categories.id, { onDelete: 'cascade' }),
}, (t) => [
  uniqueIndex('wc_unique_idx').on(t.websiteId, t.categoryId),
  index('wc_website_idx').on(t.websiteId),
  index('wc_category_idx').on(t.categoryId),
]);

// ── Website ↔ Tag (many-to-many) ─────────────────────────────────────────────
export const websiteTags = sqliteTable('website_tags', {
  id:        text('id').primaryKey(),
  websiteId: text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  tagId:     text('tag_id').notNull().references(() => tags.id, { onDelete: 'cascade' }),
}, (t) => [
  uniqueIndex('wt_unique_idx').on(t.websiteId, t.tagId),
  index('wt_website_idx').on(t.websiteId),
  index('wt_tag_idx').on(t.tagId),
]);

// ── Website ↔ Technology (many-to-many) ──────────────────────────────────────
export const websiteTechnologies = sqliteTable('website_technologies', {
  id:           text('id').primaryKey(),
  websiteId:    text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  technologyId: text('technology_id').notNull().references(() => technologies.id, { onDelete: 'cascade' }),
}, (t) => [
  uniqueIndex('wtech_unique_idx').on(t.websiteId, t.technologyId),
  index('wtech_website_idx').on(t.websiteId),
]);

// ── Website Social Links ─────────────────────────────────────────────────────
export const websiteSocialLinks = sqliteTable('website_social_links', {
  id:        text('id').primaryKey(),
  websiteId: text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  platform:  text('platform').notNull(), // 'twitter', 'github', 'discord', etc.
  url:       text('url').notNull(),
}, (t) => [
  uniqueIndex('wsl_unique_idx').on(t.websiteId, t.platform),
  index('wsl_website_idx').on(t.websiteId),
]);

// ── Website Media (favicon, cover, screenshots) ──────────────────────────────
// Stores URL strings only — swap storage provider by changing URL generation
export const websiteMedia = sqliteTable('website_media', {
  id:        text('id').primaryKey(),
  websiteId: text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  mediaType: text('media_type', { enum: ['favicon', 'cover', 'screenshot', 'logo', 'banner', 'video'] }).notNull(),
  url:       text('url').notNull(),
  sortOrder: integer('sort_order').default(0),
}, (t) => [
  index('wm_website_idx').on(t.websiteId),
  index('wm_type_idx').on(t.websiteId, t.mediaType),
]);

// ── Website Alternatives (self-referencing many-to-many) ─────────────────────
export const websiteAlternatives = sqliteTable('website_alternatives', {
  id:                  text('id').primaryKey(),
  websiteId:           text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  alternativeWebsiteId: text('alternative_website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
}, (t) => [
  uniqueIndex('wa_unique_idx').on(t.websiteId, t.alternativeWebsiteId),
  index('wa_website_idx').on(t.websiteId),
]);

// ── Website Ownership Claims ─────────────────────────────────────────────────
export const websiteOwnership = sqliteTable('website_ownership', {
  id:                 text('id').primaryKey(),
  websiteId:          text('website_id').notNull().references(() => websites.id, { onDelete: 'cascade' }),
  userId:             text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  status:             text('status', { enum: ['pending', 'verified', 'rejected'] }).default('pending').notNull(),
  verificationCode:   text('verification_code'),
  verificationMethod: text('verification_method').default('dns_txt'),
  claimedAt:          text('claimed_at').default(sql`(datetime('now'))`).notNull(),
  verifiedAt:         text('verified_at'),
}, (t) => [
  uniqueIndex('wo_unique_idx').on(t.websiteId, t.userId),
  index('wo_website_idx').on(t.websiteId),
  index('wo_user_idx').on(t.userId),
]);
