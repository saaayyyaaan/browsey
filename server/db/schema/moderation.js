import { sqliteTable, text, index } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { users } from './users.js';

// ── Reports ──────────────────────────────────────────────────────────────────
export const reports = sqliteTable('reports', {
  id:          text('id').primaryKey(),
  reporterId:  text('reporter_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType:  text('target_type').notNull(), // 'website', 'review', 'collection', 'user'
  targetId:    text('target_id').notNull(),
  reason:      text('reason').notNull(),
  description: text('description').default(''),
  status:      text('status', { enum: ['pending', 'reviewing', 'resolved', 'dismissed'] }).default('pending').notNull(),
  resolvedBy:  text('resolved_by').references(() => users.id, { onDelete: 'set null' }),
  resolvedAt:  text('resolved_at'),
  createdAt:   text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  index('reports_status_idx').on(t.status),
  index('reports_target_idx').on(t.targetType, t.targetId),
  index('reports_reporter_idx').on(t.reporterId),
]);

// ── Moderation Actions Log ───────────────────────────────────────────────────
export const moderationActions = sqliteTable('moderation_actions', {
  id:          text('id').primaryKey(),
  moderatorId: text('moderator_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType:  text('target_type').notNull(),
  targetId:    text('target_id').notNull(),
  action:      text('action').notNull(), // 'approve', 'reject', 'hide', 'ban', 'warn', etc.
  reason:      text('reason').default(''),
  createdAt:   text('created_at').default(sql`(datetime('now'))`).notNull(),
}, (t) => [
  index('mod_moderator_idx').on(t.moderatorId),
  index('mod_target_idx').on(t.targetType, t.targetId),
  index('mod_created_idx').on(t.createdAt),
]);
