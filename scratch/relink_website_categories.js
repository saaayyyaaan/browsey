import 'dotenv/config';
import { client } from '../server/db/index.js';

const CATEGORY_MAPPINGS = {
  // AI Tools
  'ai-tools': ['ai', 'gpt', 'llm', 'copilot', 'midjourney', 'claude', 'chatgpt', 'artificial-intelligence', 'machine-learning'],
  // Developer Tools
  'developer-tools': ['developer-tools', 'dev-tools', 'code', 'api', 'hosting', 'github', 'git', 'terminal', 'compiler', 'cloud', 'database', 'sql', 'backend'],
  // Design & Visuals
  'design': ['design', 'ui', 'ux', 'css', 'figma', 'icons', 'fonts', 'typography', '3d', 'assets', 'illustrations', 'colors', 'palettes'],
  // Productivity
  'productivity': ['productivity', 'notes', 'tasks', 'todo', 'notion', 'collaboration', 'calendar', 'workflow', 'time-tracking', 'docs'],
  // Marketing & Analytics
  'marketing': ['marketing', 'analytics', 'seo', 'growth', 'traffic', 'social-media', 'metrics', 'conversion'],
  // No-Code & Builders
  'no-code': ['no-code', 'builder', 'framer', 'webflow', 'website-builder', 'forms'],
  // Open Source
  'open-source': ['open-source', 'self-hosted', 'free-software', 'github-repo'],
  // Business & Finance
  'finance': ['finance', 'business', 'startup', 'invoicing', 'stripe', 'crm', 'accounting', 'legal'],
  // Media & Entertainment
  'entertainment': ['entertainment', 'media', 'video', 'audio', 'music', 'podcast', 'youtube', 'streaming', 'games'],
  // Education & Learning
  'education': ['education', 'learning', 'courses', 'tutorials', 'books', 'career', 'interview'],
  // Community & Social
  'social': ['social', 'community', 'forum', 'discord', 'chat', 'twitter', 'network'],
  // News & Utilities
  'news': ['news', 'utilities', 'tools', 'extension', 'browser', 'rss', 'reading', 'pdf', 'converter'],
};

async function run() {
  console.log('🔄 Re-linking all websites in Turso DB to the clean 12 Main Categories...\n');

  // Fetch all websites
  const res = await client.execute(`SELECT id, name, tagline, description FROM websites`);
  const websites = res.rows;

  let insertedCount = 0;

  for (const site of websites) {
    const text = `${site.name} ${site.tagline} ${site.description}`.toLowerCase();
    const assignedCats = new Set();

    // Determine matching categories
    for (const [catId, keywords] of Object.entries(CATEGORY_MAPPINGS)) {
      if (keywords.some(kw => text.includes(kw))) {
        assignedCats.add(catId);
      }
    }

    // Default fallback if no keyword matches
    if (assignedCats.size === 0) {
      if (text.includes('tool') || text.includes('app')) {
        assignedCats.add('developer-tools');
      } else {
        assignedCats.add('productivity');
      }
    }

    // Insert into website_categories
    for (const catId of assignedCats) {
      const id = 'wc_' + Math.random().toString(36).slice(2, 10);
      await client.execute({
        sql: `INSERT OR IGNORE INTO website_categories (id, website_id, category_id) VALUES (?, ?, ?)`,
        args: [id, site.id, catId],
      });
      insertedCount++;
    }
  }

  console.log(`  ✅ Successfully linked ${websites.length} websites to categories (${insertedCount} total linkages)\n`);

  // Verify final counts
  const counts = await client.execute(`
    SELECT c.name, c.slug, COUNT(wc.website_id) as website_count
    FROM categories c
    LEFT JOIN website_categories wc ON c.id = wc.category_id
    GROUP BY c.id
    ORDER BY website_count DESC, c.name ASC
  `);

  console.log('📊 FINAL CLEAN CATEGORY BREAKDOWN:');
  console.table(counts.rows);
}

run().catch(console.error);
