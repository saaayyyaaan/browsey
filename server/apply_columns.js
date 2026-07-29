import 'dotenv/config';
import { createClient } from '@libsql/client';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
  console.log('Adding missing columns and collection tables to Turso database...');
  try {
    await client.execute(`ALTER TABLE users ADD COLUMN two_factor_enabled INTEGER DEFAULT 0 NOT NULL;`);
    console.log('✅ Added two_factor_enabled');
  } catch (e) {
    console.log('two_factor_enabled note:', e.message);
  }

  try {
    await client.execute(`ALTER TABLE users ADD COLUMN backup_code TEXT;`);
    console.log('✅ Added backup_code');
  } catch (e) {
    console.log('backup_code note:', e.message);
  }

  try {
    await client.execute(`ALTER TABLE users ADD COLUMN backup_code_used_at TEXT;`);
    console.log('✅ Added backup_code_used_at');
  } catch (e) {
    console.log('backup_code_used_at note:', e.message);
  }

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
    console.log('✅ Created collection_bookmarks table and index');
  } catch (e) {
    console.log('collection_bookmarks note:', e.message);
  }

  try {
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
    console.log('✅ Created collection_views table and index');
  } catch (e) {
    console.log('collection_views note:', e.message);
  }

  try {
    await client.execute(`ALTER TABLE collections ADD COLUMN tags TEXT DEFAULT '[]';`);
    console.log('✅ Added tags to collections table');
  } catch (e) {
    console.log('collections tags note:', e.message);
  }

  try {
    await client.execute(`ALTER TABLE websites ADD COLUMN like_count INTEGER DEFAULT 0;`);
    console.log('✅ Added like_count to websites table');
  } catch (e) {
    console.log('websites like_count note:', e.message);
  }

  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS website_likes (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        website_id TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')) NOT NULL
      );
    `);
    await client.execute(`CREATE UNIQUE INDEX IF NOT EXISTS wl_unique_idx ON website_likes(user_id, website_id);`);
    console.log('✅ Created website_likes table and index');
  } catch (e) {
    console.log('website_likes note:', e.message);
  }

  console.log('Done!');
}

main();
