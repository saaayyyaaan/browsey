import 'dotenv/config';
import { db } from './index.js';
import {
  users, badges, userBadges, categories, tags, technologies,
  websites, websiteCategories, websiteTags, websiteTechnologies,
  websiteSocialLinks, websiteMedia, websiteAlternatives, websiteOwnership,
  reviews, collections, collectionWebsites,
} from './schema/index.js';

// Import existing hardcoded data
import { users as usersData } from '../../src/data/users.js';
import { websites as websitesData } from '../../src/data/websites.js';
import { categories as categoriesData } from '../../src/data/categories.js';
import { reviews as reviewsData } from '../../src/data/reviews.js';
import { collections as collectionsData } from '../../src/data/collections.js';

function uid() { return crypto.randomUUID(); }
function slugify(str) { return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

async function seed() {
  console.log('🌱 Seeding Turso cloud database...\n');

  // ── 1. Badges ──────────────────────────────────────────────────────────────
  const allBadges = [];
  for (const u of usersData) {
    if (u.badges) {
      for (const b of u.badges) {
        if (!allBadges.find(x => x.id === b.id)) {
          allBadges.push({ id: b.id, name: b.name, icon: b.icon, description: b.description || '' });
        }
      }
    }
  }
  if (allBadges.length > 0) {
    await db.insert(badges).values(allBadges).onConflictDoNothing();
    console.log(`  ✅ ${allBadges.length} badges`);
  }

  // ── 2. Users ───────────────────────────────────────────────────────────────
  const userRows = usersData.map(u => ({
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    email: `${u.username}@browsey.app`,
    bio: u.bio || '',
    avatarUrl: u.avatar || '',
    role: 'user',
    isVerified: true,
    createdAt: u.joinedAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
  await db.insert(users).values(userRows).onConflictDoNothing();
  console.log(`  ✅ ${userRows.length} users`);

  // ── 3. User Badges ─────────────────────────────────────────────────────────
  const ubRows = [];
  for (const u of usersData) {
    if (u.badges) {
      for (const b of u.badges) {
        ubRows.push({ id: uid(), userId: u.id, badgeId: b.id, earnedAt: b.earnedAt || new Date().toISOString() });
      }
    }
  }
  if (ubRows.length > 0) {
    await db.insert(userBadges).values(ubRows).onConflictDoNothing();
    console.log(`  ✅ ${ubRows.length} user badges`);
  }

  // ── 4. Categories ──────────────────────────────────────────────────────────
  const catRows = categoriesData.map(c => ({
    id: c.id || c.slug,
    slug: c.slug,
    name: c.name,
    description: c.description || '',
    icon: c.icon || '',
  }));
  await db.insert(categories).values(catRows).onConflictDoNothing();
  console.log(`  ✅ ${catRows.length} categories`);

  // ── 5. Tags (extract from all websites) ────────────────────────────────────
  const tagSet = new Map();
  for (const w of websitesData) {
    if (w.tags) {
      for (const t of w.tags) {
        const s = slugify(t);
        if (!tagSet.has(s)) tagSet.set(s, { id: uid(), slug: s, name: t });
      }
    }
  }
  const tagRows = [...tagSet.values()];
  if (tagRows.length > 0) {
    await db.insert(tags).values(tagRows).onConflictDoNothing();
    console.log(`  ✅ ${tagRows.length} tags`);
  }

  // ── 6. Technologies (extract from all websites) ────────────────────────────
  const techSet = new Map();
  for (const w of websitesData) {
    if (w.technologies) {
      for (const t of w.technologies) {
        const s = slugify(t);
        if (!techSet.has(s)) techSet.set(s, { id: uid(), slug: s, name: t });
      }
    }
  }
  const techRows = [...techSet.values()];
  if (techRows.length > 0) {
    await db.insert(technologies).values(techRows).onConflictDoNothing();
    console.log(`  ✅ ${techRows.length} technologies`);
  }

  // ── 7. Websites ────────────────────────────────────────────────────────────
  // Build a username→userId map for ownership
  const userMap = Object.fromEntries(usersData.map(u => [u.username, u.id]));

  const siteRows = websitesData.map(w => ({
    id: w.id,
    slug: w.slug,
    name: w.name,
    tagline: w.tagline || '',
    description: w.description || '',
    url: w.url,
    pricing: w.pricing || 'free',
    launchYear: w.launchYear || null,
    founder: w.founder || null,
    company: w.company || null,
    ratingAvg: w.rating || 0,
    reviewCount: w.reviewCount || 0,
    bookmarkCount: w.bookmarkCount || 0,
    viewCount: w.viewCount || 0,
    isFeatured: w.featured || false,
    isVerified: w.verified || false,
    isTrending: w.trending || false,
    status: 'published',
    submittedBy: userMap[w.ownerUsername] || null,
    mark: w.mark || '',
    tint: w.tint || '',
    createdAt: w.createdAt || new Date().toISOString(),
    updatedAt: w.updatedAt || new Date().toISOString(),
  }));
  await db.insert(websites).values(siteRows).onConflictDoNothing();
  console.log(`  ✅ ${siteRows.length} websites`);

  // ── 8. Website ↔ Category joins ────────────────────────────────────────────
  const wcRows = [];
  for (const w of websitesData) {
    if (w.categories) {
      for (const catSlug of w.categories) {
        const cat = catRows.find(c => c.slug === catSlug);
        if (cat) wcRows.push({ id: uid(), websiteId: w.id, categoryId: cat.id });
      }
    }
  }
  if (wcRows.length > 0) {
    await db.insert(websiteCategories).values(wcRows).onConflictDoNothing();
    console.log(`  ✅ ${wcRows.length} website↔category links`);
  }

  // ── 9. Website ↔ Tag joins ─────────────────────────────────────────────────
  const wtRows = [];
  for (const w of websitesData) {
    if (w.tags) {
      for (const t of w.tags) {
        const tagObj = tagSet.get(slugify(t));
        if (tagObj) wtRows.push({ id: uid(), websiteId: w.id, tagId: tagObj.id });
      }
    }
  }
  if (wtRows.length > 0) {
    await db.insert(websiteTags).values(wtRows).onConflictDoNothing();
    console.log(`  ✅ ${wtRows.length} website↔tag links`);
  }

  // ── 10. Website ↔ Technology joins ─────────────────────────────────────────
  const wtechRows = [];
  for (const w of websitesData) {
    if (w.technologies) {
      for (const t of w.technologies) {
        const techObj = techSet.get(slugify(t));
        if (techObj) wtechRows.push({ id: uid(), websiteId: w.id, technologyId: techObj.id });
      }
    }
  }
  if (wtechRows.length > 0) {
    await db.insert(websiteTechnologies).values(wtechRows).onConflictDoNothing();
    console.log(`  ✅ ${wtechRows.length} website↔technology links`);
  }

  // ── 11. Website Social Links ───────────────────────────────────────────────
  const slRows = [];
  for (const w of websitesData) {
    if (w.socialLinks) {
      for (const [platform, url] of Object.entries(w.socialLinks)) {
        if (url) slRows.push({ id: uid(), websiteId: w.id, platform, url });
      }
    }
  }
  if (slRows.length > 0) {
    await db.insert(websiteSocialLinks).values(slRows).onConflictDoNothing();
    console.log(`  ✅ ${slRows.length} social links`);
  }

  // ── 12. Website Media ──────────────────────────────────────────────────────
  const mediaRows = [];
  for (const w of websitesData) {
    if (w.coverImage) mediaRows.push({ id: uid(), websiteId: w.id, mediaType: 'cover', url: w.coverImage, sortOrder: 0 });
    if (w.favicon) mediaRows.push({ id: uid(), websiteId: w.id, mediaType: 'favicon', url: w.favicon, sortOrder: 0 });
    if (w.screenshots) {
      w.screenshots.forEach((url, i) => {
        mediaRows.push({ id: uid(), websiteId: w.id, mediaType: 'screenshot', url, sortOrder: i });
      });
    }
  }
  if (mediaRows.length > 0) {
    await db.insert(websiteMedia).values(mediaRows).onConflictDoNothing();
    console.log(`  ✅ ${mediaRows.length} media entries`);
  }

  // ── 13. Website Alternatives ───────────────────────────────────────────────
  // Build slug→id map
  const slugToId = Object.fromEntries(websitesData.map(w => [w.slug, w.id]));
  const altRows = [];
  for (const w of websitesData) {
    if (w.alternatives) {
      for (const altSlug of w.alternatives) {
        if (slugToId[altSlug]) {
          altRows.push({ id: uid(), websiteId: w.id, alternativeWebsiteId: slugToId[altSlug] });
        }
      }
    }
  }
  if (altRows.length > 0) {
    await db.insert(websiteAlternatives).values(altRows).onConflictDoNothing();
    console.log(`  ✅ ${altRows.length} alternative links`);
  }

  // ── 14. Website Ownership ──────────────────────────────────────────────────
  const ownerRows = [];
  for (const w of websitesData) {
    if (w.ownerUsername && userMap[w.ownerUsername]) {
      ownerRows.push({
        id: uid(),
        websiteId: w.id,
        userId: userMap[w.ownerUsername],
        status: 'verified',
        claimedAt: w.createdAt || new Date().toISOString(),
        verifiedAt: w.createdAt || new Date().toISOString(),
      });
    }
  }
  if (ownerRows.length > 0) {
    await db.insert(websiteOwnership).values(ownerRows).onConflictDoNothing();
    console.log(`  ✅ ${ownerRows.length} ownership claims`);
  }

  // ── 15. Reviews ────────────────────────────────────────────────────────────
  // Need to map websiteSlug to websiteId
  const reviewRows = reviewsData.map(r => ({
    id: r.id,
    websiteId: slugToId[r.websiteSlug] || '',
    userId: r.userId,
    rating: r.rating,
    title: r.title || '',
    body: r.body || '',
    helpfulCount: r.helpfulCount || 0,
    status: 'published',
    createdAt: r.createdAt || new Date().toISOString(),
    updatedAt: r.createdAt || new Date().toISOString(),
  })).filter(r => r.websiteId);
  if (reviewRows.length > 0) {
    await db.insert(reviews).values(reviewRows).onConflictDoNothing();
    console.log(`  ✅ ${reviewRows.length} reviews`);
  }

  // ── 16. Collections ────────────────────────────────────────────────────────
  const colRows = collectionsData.map(c => ({
    id: c.id,
    title: c.title,
    description: c.description || '',
    coverImageUrl: c.coverImage || '',
    creatorId: c.creatorId,
    isPublic: c.isPublic !== false,
    bookmarkCount: c.bookmarkCount || 0,
    viewCount: c.viewCount || 0,
    createdAt: c.createdAt || new Date().toISOString(),
    updatedAt: c.updatedAt || new Date().toISOString(),
  }));
  await db.insert(collections).values(colRows).onConflictDoNothing();
  console.log(`  ✅ ${colRows.length} collections`);

  // ── 17. Collection ↔ Website joins ─────────────────────────────────────────
  const cwRows = [];
  for (const c of collectionsData) {
    if (c.websiteSlugs) {
      c.websiteSlugs.forEach((slug, i) => {
        if (slugToId[slug]) {
          cwRows.push({ id: uid(), collectionId: c.id, websiteId: slugToId[slug], sortOrder: i });
        }
      });
    }
  }
  if (cwRows.length > 0) {
    await db.insert(collectionWebsites).values(cwRows).onConflictDoNothing();
    console.log(`  ✅ ${cwRows.length} collection↔website links`);
  }

  console.log('\n✅ Seed complete! All data pushed to Turso cloud.\n');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
