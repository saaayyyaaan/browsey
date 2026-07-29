import { Hono } from 'hono';
import * as dal from '../dal/newsletter.js';
import { isDisposableEmail } from '../services/disposableEmail.js';

const app = new Hono();

// POST /api/newsletter/subscribe - Subscribe to newsletter
app.post('/subscribe', async (c) => {
  const body = await c.req.json();
  const email = (body.email || '').trim().toLowerCase();
  const source = (body.source || 'website').trim();

  if (!email || !email.includes('@')) {
    return c.json({ error: 'Please enter a valid email address.' }, 400);
  }

  // Block disposable emails
  const disposable = await isDisposableEmail(email);
  if (disposable) {
    return c.json({ error: 'Temporary email addresses are not allowed. Please use a valid email.' }, 400);
  }

  try {
    const result = await dal.addNewsletterSubscriber(email, source);
    return c.json({
      success: true,
      alreadySubscribed: result.alreadySubscribed,
      message: result.alreadySubscribed
        ? "You're already subscribed to the Browsey newsletter!"
        : "Thank you for subscribing! You'll receive our handpicked weekly updates.",
    });
  } catch (err) {
    console.error('Newsletter error:', err);
    return c.json({ error: 'Failed to subscribe. Please try again.' }, 500);
  }
});

// GET /api/newsletter/count - Get total subscriber count
app.get('/count', async (c) => {
  try {
    const total = await dal.getNewsletterSubscribersCount();
    return c.json({ count: total });
  } catch (err) {
    return c.json({ count: 0 });
  }
});

export default app;
