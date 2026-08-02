import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import {
  adminLoginStep1, adminVerifyTotp, verifyAdminSessionToken,
  getAdminOverviewStats, getAdminUsers, updateAdminUser, deleteAdminUser,
  getAdminWebsites, updateAdminWebsite, deleteAdminWebsite,
  getAdminCollections, updateAdminCollection, deleteAdminCollection,
  getAdminBlogPosts, createAdminBlogPost, updateAdminBlogPost, deleteAdminBlogPost
} from '../dal/admin.js';

const admin = new Hono();

// Auth Middleware for Admin routes
const adminAuthMiddleware = async (c, next) => {
  const token = getCookie(c, 'admin_token') || c.req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return c.json({ error: 'Unauthorized admin session' }, 401);
  }

  const adminSession = verifyAdminSessionToken(token);
  if (!adminSession) {
    return c.json({ error: 'Invalid or expired admin session token. Please re-authenticate.' }, 401);
  }

  c.set('adminSession', adminSession);
  await next();
};

// ── Auth Endpoints ─────────────────────────────────────────────────────────

/** Step 1 Login */
admin.post('/login', async (c) => {
  try {
    const { email, password } = await c.req.json();
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const res = await adminLoginStep1(email, password);
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message || 'Admin authentication failed' }, 401);
  }
});

/** Step 2 TOTP 2FA Verification */
admin.post('/verify-2fa', async (c) => {
  try {
    const { tempToken, totpCode } = await c.req.json();
    if (!tempToken || !totpCode) {
      return c.json({ error: 'Session token and 6-digit TOTP code are required' }, 400);
    }

    const { adminToken, user } = await adminVerifyTotp(tempToken, totpCode);

    setCookie(c, 'admin_token', adminToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      path: '/',
      maxAge: 86400, // 24 hours
    });

    return c.json({ success: true, token: adminToken, user });
  } catch (err) {
    return c.json({ error: err.message || 'Invalid Google Authenticator code' }, 400);
  }
});

/** Check Session */
admin.get('/me', adminAuthMiddleware, async (c) => {
  const adminSession = c.get('adminSession');
  return c.json({ authenticated: true, admin: adminSession });
});

/** Logout */
admin.post('/logout', async (c) => {
  deleteCookie(c, 'admin_token', { path: '/' });
  return c.json({ success: true });
});

// ── Protected Admin Endpoints ──────────────────────────────────────────────

admin.use('*', adminAuthMiddleware);

/** Overview Stats */
admin.get('/stats', async (c) => {
  try {
    const stats = await getAdminOverviewStats();
    return c.json(stats);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

/** Users Management */
admin.get('/users', async (c) => {
  try {
    const search = c.req.query('search') || '';
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = parseInt(c.req.query('offset') || '0');
    const res = await getAdminUsers({ search, limit, offset });
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

admin.patch('/users/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const updated = await updateAdminUser(id, body);
    return c.json({ success: true, user: updated });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

admin.delete('/users/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const res = await deleteAdminUser(id);
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

/** Websites Management */
admin.get('/websites', async (c) => {
  try {
    const search = c.req.query('search') || '';
    const status = c.req.query('status') || 'all';
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = parseInt(c.req.query('offset') || '0');
    const res = await getAdminWebsites({ search, status, limit, offset });
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

admin.patch('/websites/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const updated = await updateAdminWebsite(id, body);
    return c.json({ success: true, website: updated });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

admin.delete('/websites/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const res = await deleteAdminWebsite(id);
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

/** Collections Management */
admin.get('/collections', async (c) => {
  try {
    const search = c.req.query('search') || '';
    const limit = parseInt(c.req.query('limit') || '50');
    const offset = parseInt(c.req.query('offset') || '0');
    const res = await getAdminCollections({ search, limit, offset });
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

admin.patch('/collections/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const updated = await updateAdminCollection(id, body);
    return c.json({ success: true, collection: updated });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

admin.delete('/collections/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const res = await deleteAdminCollection(id);
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

/** Blog Posts Management */
admin.get('/blogs', async (c) => {
  try {
    const posts = await getAdminBlogPosts();
    return c.json({ posts });
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

admin.post('/blogs', async (c) => {
  try {
    const body = await c.req.json();
    const post = await createAdminBlogPost(body);
    return c.json({ success: true, post });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

admin.patch('/blogs/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const body = await c.req.json();
    const updated = await updateAdminBlogPost(id, body);
    return c.json({ success: true, post: updated });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

admin.delete('/blogs/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const res = await deleteAdminBlogPost(id);
    return c.json(res);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

export default admin;
