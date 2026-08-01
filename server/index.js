import 'dotenv/config';
import { serve } from '@hono/node-server';
import app, { ensureTablesExist } from './app.js';

ensureTablesExist();

const port = parseInt(process.env.API_PORT || '3001');

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`\n🚀 Browsey API server running at http://localhost:${info.port}`);
  console.log(`   Database: ${process.env.TURSO_DATABASE_URL}\n`);
});
