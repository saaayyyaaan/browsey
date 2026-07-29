import { db } from '../db/index.js';
import { newsletterSubscribers } from '../db/schema/newsletter.js';
import { eq, count } from 'drizzle-orm';
import crypto from 'crypto';

/** Add or handle email subscription for newsletter */
export async function addNewsletterSubscriber(email, source = 'website') {
  const cleanEmail = email.trim().toLowerCase();

  const existing = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, cleanEmail)).limit(1);
  if (existing.length > 0) {
    return { alreadySubscribed: true, entry: existing[0] };
  }

  const id = 'sub_' + crypto.randomUUID().slice(0, 8);
  const now = new Date().toISOString();

  await db.insert(newsletterSubscribers).values({
    id,
    email: cleanEmail,
    source: source || 'website',
    status: 'active',
    createdAt: now,
  });

  const [created] = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.id, id));
  return { alreadySubscribed: false, entry: created };
}

/** Get total newsletter subscriber count */
export async function getNewsletterSubscribersCount() {
  const res = await db.select({ total: count() }).from(newsletterSubscribers);
  return res[0]?.total || 0;
}

/** Get all newsletter subscribers */
export async function getNewsletterSubscribers() {
  return db.select().from(newsletterSubscribers).orderBy(newsletterSubscribers.createdAt);
}
