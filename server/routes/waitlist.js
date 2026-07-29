import { Hono } from 'hono';
import * as dal from '../dal/waitlist.js';
import { isDisposableEmail } from '../services/disposableEmail.js';

const app = new Hono();

// POST /api/waitlist - Subscribe email to waitlist
app.post('/', async (c) => {
  const body = await c.req.json();
  const email = (body.email || '').trim().toLowerCase();

  if (!email || !email.includes('@')) {
    return c.json({ error: 'Please enter a valid email address.' }, 400);
  }

  // Block temporary/disposable emails
  const disposable = await isDisposableEmail(email);
  if (disposable) {
    return c.json({ error: 'Temporary email addresses are not allowed. Please use a different email address.' }, 400);
  }

  try {
    const result = await dal.addWaitlistEmail(email);
    const total = await dal.getWaitlistCount();
    return c.json({
      success: true,
      alreadySubscribed: result.alreadySubscribed,
      totalCount: total,
      message: result.alreadySubscribed
        ? "You're already on the waitlist! We'll email you on launch day."
        : "You're on the list! We'll notify you the moment Browsey launches.",
    });
  } catch (err) {
    console.error('Waitlist error:', err);
    return c.json({ error: 'Failed to join waitlist. Please try again.' }, 500);
  }
});

// GET /api/waitlist/count - Get total subscriber count for live counter
app.get('/count', async (c) => {
  try {
    const total = await dal.getWaitlistCount();
    return c.json({ count: total });
  } catch (err) {
    return c.json({ count: 0 });
  }
});

export default app;
