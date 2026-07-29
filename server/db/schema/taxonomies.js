import { sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// ── Categories ───────────────────────────────────────────────────────────────
export const categories = sqliteTable('categories', {
  id:          text('id').primaryKey(),
  slug:        text('slug').notNull(),
  name:        text('name').notNull(),
  description: text('description').default(''),
  icon:        text('icon').default(''),
}, (t) => [
  uniqueIndex('categories_slug_idx').on(t.slug),
]);

// ── Tags ─────────────────────────────────────────────────────────────────────
export const tags = sqliteTable('tags', {
  id:   text('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
}, (t) => [
  uniqueIndex('tags_slug_idx').on(t.slug),
]);

// ── Technologies ─────────────────────────────────────────────────────────────
export const technologies = sqliteTable('technologies', {
  id:   text('id').primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
}, (t) => [
  uniqueIndex('technologies_slug_idx').on(t.slug),
]);
