// Server-side response cache for Turso DB query acceleration
const cacheStore = new Map();

export function clearServerCache() {
  cacheStore.clear();
}

// Paths that must NEVER be cached because they return user-specific or
// interaction-critical data (likes, saves, bookmarks, auth, payments, uploads).
// Caching these causes stale state and can leak sensitive data across users.
const NO_CACHE_PATTERNS = [
  /\/me\b/,
  /\/users?\b/,
  /\/likes/,
  /\/bookmarks?\b/,
  /\/auth\//,
  /\/payments\//,
  /\/upload\//,
  /\/waitlist\//,
  /\/newsletter\//,
];

export function cacheMiddleware(ttlSeconds = 60) {
  return async (c, next) => {
    // Only cache GET requests; any mutation invalidates the whole cache
    if (c.req.method !== 'GET') {
      clearServerCache();
      await next();
      return;
    }

    const authHeader = c.req.header('Authorization');
    const cookieHeader = c.req.header('Cookie');
    const path = c.req.path;

    // Never cache authenticated requests or user-specific/sensitive endpoints
    if (authHeader || cookieHeader || NO_CACHE_PATTERNS.some((re) => re.test(path))) {
      await next();
      return;
    }

    const cacheKey = c.req.url;
    const cached = cacheStore.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < (ttlSeconds * 1000)) {
      c.header('X-Server-Cache', 'HIT');
      return c.json(cached.body, cached.status);
    }

    await next();

    if (c.res.status === 200) {
      try {
        const clone = c.res.clone();
        const json = await clone.json();
        cacheStore.set(cacheKey, {
          body: json,
          status: c.res.status,
          timestamp: Date.now(),
        });
        c.header('X-Server-Cache', 'MISS');
        c.header('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
      } catch (_) {}
    }
  };
}
