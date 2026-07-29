import { sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const newsletterSubscribers = sqliteTable('newsletter_subscribers', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  source: text('source').default('website'),
  status: text('status').default('active'),
  createdAt: text('created_at').notNull(),
});
