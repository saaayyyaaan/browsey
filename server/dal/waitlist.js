import { db } from '../db/index.js';
import { waitlist } from '../db/schema/waitlist.js';
import { eq, sql, count } from 'drizzle-orm';
import crypto from 'crypto';

/** Add email to waitlist */
export async function addWaitlistEmail(email) {
  const cleanEmail = email.trim().toLowerCase();
  
  // Check if already registered
  const existing = await db.select().from(waitlist).where(eq(waitlist.email, cleanEmail)).limit(1);
  if (existing.length > 0) {
    return { alreadySubscribed: true, entry: existing[0] };
  }

  const id = 'wl_' + crypto.randomUUID().slice(0, 8);
  const now = new Date().toISOString();

  await db.insert(waitlist).values({
    id,
    email: cleanEmail,
    createdAt: now,
  });

  const [created] = await db.select().from(waitlist).where(eq(waitlist.id, id));
  return { alreadySubscribed: false, entry: created };
}

/** Get total waitlist count */
export async function getWaitlistCount() {
  const res = await db.select({ total: count() }).from(waitlist);
  return res[0]?.total || 0;
}

/** Get all waitlist subscribers */
export async function getWaitlistEmails() {
  return db.select().from(waitlist).orderBy(waitlist.createdAt);
}
