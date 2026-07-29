import { eq, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { categories, websiteCategories } from '../db/schema/index.js';

/** Get all categories with website counts */
export async function getAllCategories() {
  const [cats, counts] = await Promise.all([
    db.select().from(categories),
    db.select({
      categoryId: websiteCategories.categoryId,
      count: sql`count(*)`.as('count'),
    })
    .from(websiteCategories)
    .groupBy(websiteCategories.categoryId),
  ]);

  const countMap = Object.fromEntries(counts.map(c => [c.categoryId, Number(c.count)]));
  return cats.map(c => ({ ...c, websiteCount: countMap[c.id] || 0 }));
}

/** Get a single category by slug */
export async function getCategoryBySlug(slug) {
  const [cat] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return cat || null;
}
