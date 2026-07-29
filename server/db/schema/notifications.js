import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './users.js';

// ── Notifications ────────────────────────────────────────────────────────────
export const notifications = sqliteTable('notifications', {
  id:            text('id').primaryKey(),
  userId:        text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type:          text('type').notNull(), // 'review', 'follow', 'bookmark', 'badge', 'moderation', etc.
  title:         text('title').notNull(),
  body:          text('body').default(''),
  referenceType: text('reference_type'), // 'website', 'review', 'collection', 'user'
  referenceId:   text('reference_id'),
  isRead:        integer('is_read', { mode: 'boolean' }).default(false).notNull(),
  createdAt:     text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  index('notifications_user_idx').on(t.userId),
  index('notifications_read_idx').on(t.userId, t.isRead),
  index('notifications_created_idx').on(t.createdAt),
]);
