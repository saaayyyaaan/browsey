import 'dotenv/config';
import { client } from '../server/db/index.js';

const MAIN_CATEGORIES = [
  {
    id: 'ai-tools',
    slug: 'ai-tools',
    name: 'AI Tools',
    description: 'Artificial intelligence, machine learning, and generative AI tools',
    icon: 'Spark',
  },
  {
    id: 'developer-tools',
    slug: 'developer-tools',
    name: 'Developer Tools',
    description: 'Code editors, APIs, cloud infrastructure, hosting, and developer utilities',
    icon: 'Code',
  },
  {
    id: 'design',
    slug: 'design',
    name: 'Design & Visuals',
    description: 'UI kits, icons, typography, 3D assets, and graphic design tools',
    icon: 'ImageIcon',
  },
  {
    id: 'productivity',
    slug: 'productivity',
    name: 'Productivity',
    description: 'Task management, note-taking, workflow automation, and team collaboration',
    icon: 'Zap',
  },
  {
    id: 'marketing',
    slug: 'marketing',
    name: 'Marketing & Analytics',
    description: 'Analytics, SEO, site growth, and social media management',
    icon: 'TrendUp',
  },
  {
    id: 'no-code',
    slug: 'no-code',
    name: 'No-Code & Builders',
    description: 'Website builders, app creators, and form generators',
    icon: 'Grid',
  },
  {
    id: 'open-source',
    slug: 'open-source',
    name: 'Open Source',
    description: 'Free, self-hosted, and community-driven software projects',
    icon: 'Globe',
  },
  {
    id: 'finance',
    slug: 'finance',
    name: 'Business & Finance',
    description: 'Startup tools, invoicing, CRM, legal, and financial management',
    icon: 'Building',
  },
  {
    id: 'entertainment',
    slug: 'entertainment',
    name: 'Media & Entertainment',
    description: 'Video creation, music, podcasts, and streaming platforms',
    icon: 'Video',
  },
  {
    id: 'education',
    slug: 'education',
    name: 'Education & Learning',
    description: 'Online courses, developer guides, and learning resources',
    icon: 'Tag',
  },
  {
    id: 'social',
    slug: 'social',
    name: 'Community & Social',
    description: 'Messaging, community forums, and social platforms',
    icon: 'Users',
  },
  {
    id: 'news',
    slug: 'news',
    name: 'News & Utilities',
    description: 'News aggregators, browser extensions, and web utilities',
    icon: 'Search',
  },
];

const MAP = {
  'ai-tools': 'ai-tools',
  'developer-tools': 'developer-tools',
  'hosting': 'developer-tools',
  'cloud-devops': 'developer-tools',
  'database-storage': 'developer-tools',
  'developer-utilities': 'developer-tools',
  'testing-qa': 'developer-tools',
  'design': 'design',
  'design-systems': 'design',
  'graphics-assets': 'design',
  '3d-ar': 'design',
  'productivity': 'productivity',
  'communication': 'productivity',
  'collaboration': 'productivity',
  'documentation': 'productivity',
  'marketing': 'marketing',
  'analytics': 'marketing',
  'seo-growth': 'marketing',
  'social-media-management': 'marketing',
  'no-code': 'no-code',
  'cms': 'no-code',
  'open-source': 'open-source',
  'finance': 'finance',
  'business-operations': 'finance',
  'crm-support': 'finance',
  'startup-tools': 'finance',
  'entertainment': 'entertainment',
  'audio-music': 'entertainment',
  'video-creation': 'entertainment',
  'gaming': 'entertainment',
  'education': 'education',
  'career-jobs': 'education',
  'personal-growth': 'education',
  'social': 'social',
  'creator-economy': 'social',
  'news': 'news',
  'utility-web-tools': 'news',
  'browser-extensions': 'news',
  'writing-copywriting': 'news',
  'blogging-publishing': 'news',
};

async function run() {
  console.log('🔄 Cleaning up category table in Turso database...\n');

  // 1. Remap existing website_categories entries to official main category IDs
  for (const [oldCat, newCat] of Object.entries(MAP)) {
    if (oldCat !== newCat) {
      await client.execute({
        sql: `UPDATE OR IGNORE website_categories SET category_id = ? WHERE category_id = ?`,
        args: [newCat, oldCat],
      });
      await client.execute({
        sql: `DELETE FROM website_categories WHERE category_id = ?`,
        args: [oldCat],
      });
    }
  }

  // 2. Clear categories table completely
  await client.execute(`DELETE FROM categories`);

  // 3. Re-insert the 12 clean main categories
  for (const cat of MAIN_CATEGORIES) {
    await client.execute({
      sql: `INSERT INTO categories (id, slug, name, description, icon) VALUES (?, ?, ?, ?, ?)`,
      args: [cat.id, cat.slug, cat.name, cat.description, cat.icon],
    });
  }

  // 4. Print clean list with counts
  const finalCats = await client.execute(`
    SELECT c.name, c.slug, COUNT(wc.website_id) as website_count
    FROM categories c
    LEFT JOIN website_categories wc ON c.id = wc.category_id
    GROUP BY c.id
    ORDER BY website_count DESC, c.name ASC
  `);

  console.log('📊 FINAL CLEAN 12 MAIN CATEGORIES:');
  console.table(finalCats.rows);
}

run().catch(console.error);
