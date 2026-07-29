import 'dotenv/config';
import { migrate } from 'drizzle-orm/libsql/migrator';
import { db } from './index.js';

async function runMigrations() {
  console.log('⏳ Running migrations against Turso cloud...');
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('✅ Migrations applied successfully.');
  process.exit(0);
}

runMigrations().catch((err) => {
  console.error('❌ Migration failed:', err);
  process.exit(1);
});
