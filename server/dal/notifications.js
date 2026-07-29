import { eq, and, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { notifications } from '../db/schema/index.js';

/** Get notifications for a user */
export async function getNotifications(userId, limit = 20, offset = 0) {
  return db.select().from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit)
    .offset(offset);
}

/** Get unread count */
export async function getUnreadCount(userId) {
  const rows = await db.select({ id: notifications.id })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  return rows.length;
}

/** Create a notification */
export async function createNotification(data) {
  const [n] = await db.insert(notifications).values(data).returning();
  return n;
}

/** Mark a single notification as read */
export async function markAsRead(notificationId) {
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.id, notificationId));
}

/** Mark all notifications as read for a user */
export async function markAllAsRead(userId) {
  await db.update(notifications).set({ isRead: true }).where(eq(notifications.userId, userId));
}
