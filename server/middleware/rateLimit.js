// In-memory sliding window rate limiter for Hono
const rateLimitStore = new Map();

// Periodically clean up expired records (every 60 seconds)
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (record.resetTime <= now) {
      rateLimitStore.delete(key);
    }
  }
}, 60 * 1000);

export function rateLimitMiddleware({
  windowMs = 15 * 60 * 1000, // 15 minutes window
  max = 100,                  // max requests per window
  message = 'Too many requests, please try again later.',
} = {}) {
  return async (c, next) => {
    const ip =
      c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
      c.req.header('x-real-ip') ||
      'client-ip';

    const key = `${c.req.path}:${ip}`;
    const now = Date.now();

    let record = rateLimitStore.get(key);
    if (!record || record.resetTime <= now) {
      record = { count: 1, resetTime: now + windowMs };
      rateLimitStore.set(key, record);
    } else {
      record.count += 1;
    }

    const remaining = Math.max(0, max - record.count);
    const resetSeconds = Math.ceil((record.resetTime - now) / 1000);

    c.header('X-RateLimit-Limit', String(max));
    c.header('X-RateLimit-Remaining', String(remaining));
    c.header('X-RateLimit-Reset', String(resetSeconds));

    if (record.count > max) {
      c.header('Retry-After', String(resetSeconds));
      return c.json({ error: message, code: 'TOO_MANY_REQUESTS' }, 429);
    }

    await next();
  };
}
