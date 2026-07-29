import { db } from '../server/db/index.js';
import { users, bookmarks, websites } from '../server/db/schema/index.js';
import { eq } from 'drizzle-orm';

async function check() {
  const allUsers = await db.select().from(users);
  console.log('Users in DB:');
  for (const u of allUsers) {
    console.log(`- ID: ${u.id}, Username: ${u.username}, Email: ${u.email}, isVerified: ${u.isVerified}`);
  }

  const allBms = await db.select().from(bookmarks);
  console.log('\nAll Bookmarks in DB (count:', allBms.length, '):');
  console.log(allBms);
}

check().catch(console.error);
