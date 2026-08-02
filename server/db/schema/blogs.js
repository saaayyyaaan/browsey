import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const blogPosts = sqliteTable('blog_posts', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  subtitle: text('subtitle').default(''),
  category: text('category').default('Editorial'),
  author: text('author').default('Sayan Maitra'),
  coverImage: text('cover_image').default(''),
  content: text('content').notNull(),
  status: text('status', { enum: ['draft', 'published'] }).default('published').notNull(),
  views: integer('views').default(0).notNull(),
  createdAt: text('created_at').default(sql`(datetime('now'))`).notNull(),
  updatedAt: text('updated_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  index('blog_slug_idx').on(t.slug),
  index('blog_status_idx').on(t.status),
]);
