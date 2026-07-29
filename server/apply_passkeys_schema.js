import 'dotenv/config';
import { createClient } from '@libsql/client';

const client = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function main() {
  console.log('Applying Passkeys and TOTP schema to Turso database...');

  try {
    await client.execute(`ALTER TABLE users ADD COLUMN totp_enabled INTEGER DEFAULT 0 NOT NULL;`);
    console.log('✅ Added totp_enabled');
  } catch (e) {
    console.log('totp_enabled note:', e.message);
  }

  try {
    await client.execute(`ALTER TABLE users ADD COLUMN totp_secret TEXT;`);
    console.log('✅ Added totp_secret');
  } catch (e) {
    console.log('totp_secret note:', e.message);
  }

  try {
    await client.execute(`ALTER TABLE users ADD COLUMN totp_verified_at TEXT;`);
    console.log('✅ Added totp_verified_at');
  } catch (e) {
    console.log('totp_verified_at note:', e.message);
  }

  try {
    await client.execute(`
      CREATE TABLE IF NOT EXISTS user_passkeys (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        credential_id TEXT NOT NULL UNIQUE,
        public_key TEXT NOT NULL,
        counter INTEGER DEFAULT 0 NOT NULL,
        device_type TEXT DEFAULT 'singleDevice',
        backed_up INTEGER DEFAULT 0,
        transports TEXT,
        name TEXT DEFAULT 'Passkey',
        created_at TEXT DEFAULT (datetime('now')) NOT NULL,
        last_used_at TEXT
      );
    `);
    console.log('✅ Created user_passkeys table');
  } catch (e) {
    console.log('user_passkeys table note:', e.message);
  }

  console.log('Done!');
}

main();
