import { eq, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { reports, moderationActions } from '../db/schema/index.js';

/** Create a report */
export async function createReport(data) {
  const [r] = await db.insert(reports).values(data).returning();
  return r;
}

/** Get reports by status */
export async function getReports(status = 'pending', limit = 20, offset = 0) {
  return db.select().from(reports)
    .where(eq(reports.status, status))
    .orderBy(desc(reports.createdAt))
    .limit(limit)
    .offset(offset);
}

/** Resolve a report */
export async function resolveReport(reportId, moderatorId, action) {
  const [r] = await db.update(reports)
    .set({ status: action === 'dismiss' ? 'dismissed' : 'resolved', resolvedBy: moderatorId, resolvedAt: new Date().toISOString() })
    .where(eq(reports.id, reportId))
    .returning();
  return r || null;
}

/** Log a moderation action */
export async function logModerationAction(data) {
  const [a] = await db.insert(moderationActions).values(data).returning();
  return a;
}

/** Get moderation log */
export async function getModerationLog(limit = 50, offset = 0) {
  return db.select().from(moderationActions)
    .orderBy(desc(moderationActions.createdAt))
    .limit(limit)
    .offset(offset);
}
