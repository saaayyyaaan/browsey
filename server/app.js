import 'dotenv/config';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';

import authRoutes from './routes/auth.js';
import websitesRoutes from './routes/websites.js';
import usersRoutes from './routes/users.js';
import reviewsRoutes from './routes/reviews.js';
import collectionsRoutes from './routes/collections.js';
import categoriesRoutes from './routes/categories.js';
import bookmarksRoutes from './routes/bookmarks.js';
import likesRoutes from './routes/likes.js';
import uploadRoutes from './routes/upload.js';
import waitlistRoutes from './routes/waitlist.js';
import paymentsRoutes from './routes/payments.js';
import newsletterRoutes from './routes/newsletter.js';
import adminRoutes from './routes/admin.js';
import { ensureAdminUser, getAdminBlogPosts } from './dal/admin.js';
import { client } from './db/index.js';


let tablesEnsured = false;

// Auto-initialize collection_bookmarks, collection_views, website_likes, blog_posts tables if missing
export async function ensureTablesExist() {
  if (tablesEnsured) return;
  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS collection_bookmarks (
        id TEXT PRIMARY KEY,
        collection_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    await client.execute(`
      CREATE UNIQUE INDEX IF NOT EXISTS cb_unique_idx ON collection_bookmarks(collection_id, user_id);
    `);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS collection_views (
        id TEXT PRIMARY KEY,
        collection_id TEXT NOT NULL,
        visitor_key TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE
      );
    `);
    await client.execute(`
      CREATE UNIQUE INDEX IF NOT EXISTS cv_unique_idx ON collection_views(collection_id, visitor_key);
    `);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS website_likes (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        website_id TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL
      );
    `);
    await client.execute(`
      CREATE UNIQUE INDEX IF NOT EXISTS wl_unique_idx ON website_likes(user_id, website_id);
    `);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS collection_comments (
        id TEXT PRIMARY KEY,
        collection_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        parent_id TEXT,
        title TEXT DEFAULT '',
        body TEXT NOT NULL,
        helpful_count INTEGER DEFAULT 0,
        status TEXT DEFAULT 'published',
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        updated_at TEXT DEFAULT (datetime('now')) NOT NULL,
        deleted_at TEXT,
        FOREIGN KEY (collection_id) REFERENCES collections(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    await client.execute(`
      CREATE INDEX IF NOT EXISTS cc_collection_idx ON collection_comments(collection_id);
    `);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS collection_comment_votes (
        id TEXT PRIMARY KEY,
        comment_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        FOREIGN KEY (comment_id) REFERENCES collection_comments(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    await client.execute(`
      CREATE UNIQUE INDEX IF NOT EXISTS ccv_unique_idx ON collection_comment_votes(comment_id, user_id);
    `);
    try {
      await client.execute(`ALTER TABLE websites ADD COLUMN like_count INTEGER DEFAULT 0;`);
    } catch (_) {}
    try {
      await client.execute(`ALTER TABLE websites ADD COLUMN is_sponsored INTEGER DEFAULT 0;`);
    } catch (_) {}
    await client.execute(`
      CREATE TABLE IF NOT EXISTS waitlist (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        notified_at TEXT
      );
    `);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS newsletter_subscribers (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        source TEXT DEFAULT 'website',
        status TEXT DEFAULT 'active',
        created_at TEXT DEFAULT (datetime('now')) NOT NULL
      );
    `);
    await client.execute(`
      CREATE TABLE IF NOT EXISTS blog_posts (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        subtitle TEXT DEFAULT '',
        category TEXT DEFAULT 'Editorial',
        author TEXT DEFAULT 'Sayan Maitra',
        cover_image TEXT DEFAULT '',
        content TEXT NOT NULL,
        status TEXT DEFAULT 'published' NOT NULL,
        views INTEGER DEFAULT 0 NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        updated_at TEXT DEFAULT (datetime('now')) NOT NULL
      );
    `);
    await ensureAdminUser();
    tablesEnsured = true;
  } catch (err) {
    console.error('Ensure tables error:', err.message);
  }
}

import { cacheMiddleware } from './middleware/cache.js';

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger());
app.use('/api/*', async (c, next) => {
  c.header('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  c.header('Pragma', 'no-cache');
  c.header('Expires', '0');
  await next();
});
app.use('/api/*', cacheMiddleware(60));

// Health check
app.get('/api/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Public blog posts
app.get('/api/blogs', async (c) => {
  try {
    const posts = await getAdminBlogPosts();
    const published = posts.filter(p => p.status === 'published');
    return c.json({ posts: published });
  } catch (err) {
    return c.json({ posts: [] });
  }
});

// Mount routes
app.route('/api/auth', authRoutes);
app.route('/api/websites', websitesRoutes);
app.route('/api/users', usersRoutes);
app.route('/api/reviews', reviewsRoutes);
app.route('/api/collections', collectionsRoutes);
app.route('/api/categories', categoriesRoutes);
app.route('/api/bookmarks', bookmarksRoutes);
app.route('/api/likes', likesRoutes);
app.route('/api/upload', uploadRoutes);
app.route('/api/waitlist', waitlistRoutes);
app.route('/api/payments', paymentsRoutes);
app.route('/api/newsletter', newsletterRoutes);
app.route('/api/admin', adminRoutes);

// 404 fallback
app.notFound((c) => c.json({ error: 'Not found' }, 404));

// Error handler
app.onError((err, c) => {
  console.error('API Error:', err);
  return c.json({ error: err.message || 'Internal server error' }, 500);
});

export default app;
