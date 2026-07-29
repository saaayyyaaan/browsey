// Server-side response cache for Turso DB query acceleration
const cacheStore = new Map();
const CACHE_TTL_MS = 60 * 1000; // 60 seconds TTL

export function clearServerCache() {
  cacheStore.clear();
}

export function cacheMiddleware(ttlSeconds = 60) {
  return async (c, next) => {
    // Only cache GET requests
    if (c.req.method !== 'GET') {
      clearServerCache();
      await next();
      return;
    }

    const authHeader = c.req.header('Authorization');
    // Skip cache for authenticated user-specific endpoints
    if (authHeader && (c.req.path.includes('/me') || c.req.path.includes('/user'))) {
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
      } catch (_) {}
    }
  };
}
