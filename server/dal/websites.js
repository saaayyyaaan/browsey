import { eq, and, isNull, like, or, desc, asc, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  websites, websiteCategories, websiteTags, websiteTechnologies,
  websiteSocialLinks, websiteMedia, websiteAlternatives, websiteOwnership, websiteViews,
  categories, tags, technologies, bookmarks, websiteLikes,
  collections, reviews, users
} from '../db/schema/index.js';

/** Get a single website by slug with all relations */
export async function getWebsiteBySlug(slug) {
  const [site] = await db.select().from(websites)
    .where(and(eq(websites.slug, slug), isNull(websites.deletedAt)))
    .limit(1);
  if (!site) return null;
  return enrichWebsite(site);
}

/** Get a single website by ID */
export async function getWebsiteById(id) {
  const [site] = await db.select().from(websites)
    .where(and(eq(websites.id, id), isNull(websites.deletedAt)))
    .limit(1);
  if (!site) return null;
  return enrichWebsite(site);
}

/** Enrich multiple website rows */
async function enrichWebsites(siteList) {
  if (!siteList || siteList.length === 0) return [];
  return Promise.all(siteList.map(s => enrichWebsite(s)));
}

/** Enrich a website row with its relations */
async function enrichWebsite(site) {
  const { users } = await import('../db/schema/index.js');

  const [cats, tagRows, techRows, socials, media, alts, [bmCountRow], [likeCountRow], [submitter], [ownerClaim], pendingClaims] = await Promise.all([
    db.select({ slug: categories.slug, name: categories.name, icon: categories.icon })
      .from(websiteCategories)
      .innerJoin(categories, eq(websiteCategories.categoryId, categories.id))
      .where(eq(websiteCategories.websiteId, site.id)),
    db.select({ slug: tags.slug, name: tags.name })
      .from(websiteTags)
      .innerJoin(tags, eq(websiteTags.tagId, tags.id))
      .where(eq(websiteTags.websiteId, site.id)),
    db.select({ slug: technologies.slug, name: technologies.name })
      .from(websiteTechnologies)
      .innerJoin(technologies, eq(websiteTechnologies.technologyId, technologies.id))
      .where(eq(websiteTechnologies.websiteId, site.id)),
    db.select({ platform: websiteSocialLinks.platform, url: websiteSocialLinks.url })
      .from(websiteSocialLinks).where(eq(websiteSocialLinks.websiteId, site.id)),
    db.select().from(websiteMedia).where(eq(websiteMedia.websiteId, site.id)),
    db.select({ slug: websites.slug })
      .from(websiteAlternatives)
      .innerJoin(websites, eq(websiteAlternatives.alternativeWebsiteId, websites.id))
      .where(eq(websiteAlternatives.websiteId, site.id)),
    db.select({ count: sql`count(*)` }).from(bookmarks).where(eq(bookmarks.websiteId, site.id)),
    db.select({ count: sql`count(*)` }).from(websiteLikes).where(eq(websiteLikes.websiteId, site.id)),
    site.submittedBy ? db.select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    }).from(users).where(eq(users.id, site.submittedBy)).limit(1) : Promise.resolve([]),
    db.select()
      .from(websiteOwnership)
      .where(and(eq(websiteOwnership.websiteId, site.id), eq(websiteOwnership.status, 'verified')))
      .limit(1),
    db.select({
      userId: websiteOwnership.userId,
      verificationCode: websiteOwnership.verificationCode,
      claimedAt: websiteOwnership.claimedAt,
    })
      .from(websiteOwnership)
      .where(and(eq(websiteOwnership.websiteId, site.id), eq(websiteOwnership.status, 'pending'))),
  ]);

  const socialLinks = {};
  for (const s of socials) socialLinks[s.platform] = s.url;

  const submittedByUser = submitter || null;

  let owner = null;
  if (ownerClaim) {
    const [ownerUser] = await db.select({
      id: users.id,
      username: users.username,
      displayName: users.displayName,
      avatarUrl: users.avatarUrl,
    }).from(users).where(eq(users.id, ownerClaim.userId)).limit(1);
    owner = ownerUser || null;
  }

  return {
    ...site,
    bookmarkCount: Math.max(Number(site.bookmarkCount || 0), Number(bmCountRow?.count || 0)),
    likeCount: Math.max(Number(site.likeCount || 0), Number(likeCountRow?.count || 0)),
    categories: cats.map(c => c.slug),
    tags: tagRows.map(t => t.slug),
    technologies: techRows.map(t => t.name),
    socialLinks,
    coverImage: media.find(m => m.mediaType === 'cover')?.url || '',
    favicon: media.find(m => m.mediaType === 'favicon')?.url || '',
    screenshots: media.filter(m => m.mediaType === 'screenshot').sort((a, b) => a.sortOrder - b.sortOrder).map(m => m.url),
    demoVideo: media.find(m => m.mediaType === 'video')?.url || site.demoVideo || site.videoUrl || '',
    alternatives: alts.map(a => a.slug),
    submittedByUser,
    owner,
    pendingClaims: pendingClaims || [],
  };
}

/** List websites with filtering, sorting, pagination */
export async function listWebsites({ categories: catSlugs = [], pricing = [], minRating = 0, sort = 'trending', query = '', limit = 20, offset = 0 } = {}) {
  let q = db.select().from(websites).where(and(isNull(websites.deletedAt), eq(websites.status, 'published')));

  let rawResults = await q;

  // Enrich raw database results first so relations (categories, tags, media) are available for filtering
  let results = await enrichWebsiteList(rawResults);

  // Category filter
  if (catSlugs.length > 0) {
    results = results.filter(w => Array.isArray(w.categories) && w.categories.some(c => catSlugs.includes(c)));
  }

  // Pricing filter
  if (pricing.length > 0) {
    results = results.filter(w => pricing.some(p => p.toLowerCase() === (w.pricing || '').toLowerCase()));
  }

  // Rating filter
  if (minRating > 0) {
    results = results.filter(w => w.ratingAvg >= minRating);
  }

  // Search query
  if (query) {
    const qStr = query.replace(/^#/, '').toLowerCase().trim();
    if (qStr) {
      results = results.filter(w =>
        (w.name && w.name.toLowerCase().includes(qStr)) ||
        (w.slug && w.slug.toLowerCase().includes(qStr)) ||
        (w.tagline && w.tagline.toLowerCase().includes(qStr)) ||
        (w.description && w.description.toLowerCase().includes(qStr)) ||
        (w.url && w.url.toLowerCase().includes(qStr)) ||
        (w.founder && w.founder.toLowerCase().includes(qStr)) ||
        (w.company && w.company.toLowerCase().includes(qStr)) ||
        (w.pricing && w.pricing.toLowerCase().includes(qStr)) ||
        (Array.isArray(w.categories) && w.categories.some(c => String(c).toLowerCase().includes(qStr))) ||
        (Array.isArray(w.tags) && w.tags.some(t => String(t).toLowerCase().includes(qStr)))
      );
    }
  }

  // Calculate popularity score based on real user engagement & recency
  const getPopularityScore = (w) => {
    const likes = Number(w.likeCount || 0);
    const saves = Number(w.bookmarkCount || 0);
    const rating = Number(w.ratingAvg || 0);
    const reviews = Number(w.reviewCount || 0);
    const views = Number(w.viewCount || 0);

    const ageInDays = w.createdAt ? (Date.now() - new Date(w.createdAt).getTime()) / (1000 * 60 * 60 * 24) : 30;
    const recencyBonus = ageInDays <= 7 ? Math.max(0, 35 - ageInDays * 4) : 0;

    return (likes * 50) + (saves * 40) + (reviews * 30) + (rating * 10) + (views * 0.1) + recencyBonus;
  };

  // Sort
  switch (sort) {
    case 'newest':
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'top-rated':
      results.sort((a, b) => (b.ratingAvg * b.reviewCount) - (a.ratingAvg * a.reviewCount) || b.ratingAvg - a.ratingAvg);
      break;
    case 'most-bookmarked':
      results.sort((a, b) => b.bookmarkCount - a.bookmarkCount);
      break;
    case 'most-liked':
      results.sort((a, b) => b.likeCount - a.likeCount);
      break;
    case 'alphabetical':
      results.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'trending':
    default:
      results.sort((a, b) => getPopularityScore(b) - getPopularityScore(a));
      break;
  }

  const total = results.length;
  results = results.slice(offset, offset + limit);

  return { data: results, total };
}

/** Enrich a list of website rows with coverImage, favicon, interaction counts, categories, and tags */
export async function enrichWebsiteList(siteList) {
  if (!siteList || siteList.length === 0) return [];

  const [allMedia, allLikes, allBookmarks, allWebsiteCats, allWebsiteTags] = await Promise.all([
    db.select().from(websiteMedia),
    db.select({ websiteId: websiteLikes.websiteId, count: sql`count(*)` })
      .from(websiteLikes)
      .groupBy(websiteLikes.websiteId),
    db.select({ websiteId: bookmarks.websiteId, count: sql`count(*)` })
      .from(bookmarks)
      .groupBy(bookmarks.websiteId),
    db.select({ websiteId: websiteCategories.websiteId, categorySlug: categories.slug })
      .from(websiteCategories)
      .innerJoin(categories, eq(websiteCategories.categoryId, categories.id)),
    db.select({ websiteId: websiteTags.websiteId, tagSlug: tags.slug, tagName: tags.name })
      .from(websiteTags)
      .innerJoin(tags, eq(websiteTags.tagId, tags.id)),
  ]);

  const mediaBySite = {};
  for (const m of allMedia) {
    if (!mediaBySite[m.websiteId]) mediaBySite[m.websiteId] = [];
    mediaBySite[m.websiteId].push(m);
  }

  const likesMap = {};
  for (const l of allLikes) likesMap[l.websiteId] = Number(l.count || 0);

  const bookmarksMap = {};
  for (const b of allBookmarks) bookmarksMap[b.websiteId] = Number(b.count || 0);

  const catsBySite = {};
  for (const wc of allWebsiteCats) {
    if (!catsBySite[wc.websiteId]) catsBySite[wc.websiteId] = [];
    catsBySite[wc.websiteId].push(wc.categorySlug);
  }

  const tagsBySite = {};
  for (const wt of allWebsiteTags) {
    if (!tagsBySite[wt.websiteId]) tagsBySite[wt.websiteId] = [];
    if (wt.tagSlug) tagsBySite[wt.websiteId].push(wt.tagSlug);
    if (wt.tagName && !tagsBySite[wt.websiteId].includes(wt.tagName)) {
      tagsBySite[wt.websiteId].push(wt.tagName);
    }
  }

  return siteList.map(w => {
    const siteMedia = mediaBySite[w.id] || [];
    const cover = siteMedia.find(m => m.mediaType === 'cover' || m.mediaType === 'screenshot' || m.mediaType === 'banner')?.url || '';
    const favicon = siteMedia.find(m => m.mediaType === 'favicon' || m.mediaType === 'logo')?.url || '';
    return {
      ...w,
      likeCount: Math.max(Number(w.likeCount || 0), Number(likesMap[w.id] || 0)),
      bookmarkCount: Math.max(Number(w.bookmarkCount || 0), Number(bookmarksMap[w.id] || 0)),
      coverImage: cover,
      imageUrl: cover || favicon,
      favicon: favicon,
      categories: catsBySite[w.id] || [],
      tags: tagsBySite[w.id] || [],
    };
  });
}

/** Get featured websites */
export async function getFeaturedWebsites(limit = 8) {
  const rows = await db.select().from(websites)
    .where(and(eq(websites.isFeatured, true), isNull(websites.deletedAt), eq(websites.status, 'published')))
    .limit(limit);
  return enrichWebsiteList(rows);
}

/** Get trending & popular websites based on likes, saves, reviews, rating, views */
export async function getTrendingWebsites(limit = 8) {
  const rows = await db.select().from(websites)
    .where(and(isNull(websites.deletedAt), eq(websites.status, 'published')));
  const enriched = await enrichWebsiteList(rows);

  const getPopularityScore = (w) => {
    const likes = Number(w.likeCount || 0);
    const saves = Number(w.bookmarkCount || 0);
    const rating = Number(w.ratingAvg || 0);
    const reviews = Number(w.reviewCount || 0);
    const views = Number(w.viewCount || 0);

    const ageInDays = w.createdAt ? (Date.now() - new Date(w.createdAt).getTime()) / (1000 * 60 * 60 * 24) : 30;
    const recencyBonus = ageInDays <= 7 ? Math.max(0, 35 - ageInDays * 4) : 0;

    return (likes * 50) + (saves * 40) + (reviews * 30) + (rating * 10) + (views * 0.1) + recencyBonus;
  };

  enriched.sort((a, b) => getPopularityScore(b) - getPopularityScore(a));
  return enriched.slice(0, limit);
}

/** Get top-rated websites */
export async function getTopRatedWebsites(limit = 6) {
  const rows = await db.select().from(websites)
    .where(and(isNull(websites.deletedAt), eq(websites.status, 'published')))
    .orderBy(desc(websites.ratingAvg), desc(websites.reviewCount))
    .limit(limit);
  return enrichWebsiteList(rows);
}

/** Get newest websites */
export async function getNewestWebsites(limit = 12) {
  const rows = await db.select().from(websites)
    .where(and(isNull(websites.deletedAt), eq(websites.status, 'published')))
    .orderBy(desc(websites.createdAt))
    .limit(limit);
  return enrichWebsiteList(rows);
}

/** Get websites by category slug */
export async function getWebsitesByCategory(categorySlug, limit = 20, offset = 0) {
  const rows = await db.select({ websiteId: websiteCategories.websiteId })
    .from(websiteCategories)
    .innerJoin(categories, eq(websiteCategories.categoryId, categories.id))
    .where(eq(categories.slug, categorySlug));
  const ids = rows.map(r => r.websiteId);
  if (ids.length === 0) return [];

  const all = await db.select().from(websites)
    .where(and(isNull(websites.deletedAt), eq(websites.status, 'published')));
  const filtered = all.filter(w => ids.includes(w.id)).slice(offset, offset + limit);
  return enrichWebsiteList(filtered);
}

/** Get websites submitted by a user */
export async function getWebsitesByOwner(username) {
  // Look up ownership through websiteOwnership → user
  const { users } = await import('../db/schema/index.js');
  const [user] = await db.select().from(users).where(eq(users.username, username)).limit(1);
  if (!user) return [];
  const ownedRows = await db.select({ websiteId: websiteOwnership.websiteId })
    .from(websiteOwnership)
    .where(and(eq(websiteOwnership.userId, user.id), eq(websiteOwnership.status, 'verified')));
  const ids = ownedRows.map(r => r.websiteId);
  if (ids.length === 0) return [];
  const all = await db.select().from(websites).where(isNull(websites.deletedAt));
  const filtered = all.filter(w => ids.includes(w.id));
  return enrichWebsiteList(filtered);
}

/** Search websites by name, tagline, description, url, tags, categories */
export async function searchWebsites(query, limit = 20) {
  const allSites = await db.select().from(websites)
    .where(and(isNull(websites.deletedAt), eq(websites.status, 'published')));

  const enriched = await enrichWebsiteList(allSites);
  const qStr = query.replace(/^#/, '').toLowerCase().trim();
  if (!qStr) return enriched.slice(0, limit);

  const filtered = enriched.filter(w =>
    (w.name && w.name.toLowerCase().includes(qStr)) ||
    (w.slug && w.slug.toLowerCase().includes(qStr)) ||
    (w.tagline && w.tagline.toLowerCase().includes(qStr)) ||
    (w.description && w.description.toLowerCase().includes(qStr)) ||
    (w.url && w.url.toLowerCase().includes(qStr)) ||
    (w.founder && w.founder.toLowerCase().includes(qStr)) ||
    (w.company && w.company.toLowerCase().includes(qStr)) ||
    (Array.isArray(w.categories) && w.categories.some(c => String(c).toLowerCase().includes(qStr))) ||
    (Array.isArray(w.tags) && w.tags.some(t => String(t).toLowerCase().includes(qStr)))
  );

  return filtered.slice(0, limit);
}

/** Create a new website */
export async function createWebsite(data) {
  const [site] = await db.insert(websites).values(data).returning();
  return site;
}

/** Update a website */
export async function updateWebsite(id, data) {
  const [site] = await db.update(websites)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(websites.id, id))
    .returning();
  return site || null;
}

/** Soft delete a website */
export async function softDeleteWebsite(id) {
  return updateWebsite(id, { deletedAt: new Date().toISOString() });
}

/** Increment view count */
export async function incrementViewCount(websiteId) {
  await db.update(websites)
    .set({ viewCount: sql`${websites.viewCount} + 1` })
    .where(eq(websites.id, websiteId));
}

/** Track unique website page view per visitor IP footprint */
export async function trackUniqueWebsiteView(websiteIdOrSlug, visitorIp, userId = null) {
  const [site] = await db.select({ id: websites.id, viewCount: websites.viewCount })
    .from(websites)
    .where(or(eq(websites.id, websiteIdOrSlug), eq(websites.slug, websiteIdOrSlug)))
    .limit(1);

  if (!site) return 0;

  try {
    const id = crypto.randomUUID();
    // Insert into website_views table with UNIQUE constraint on (website_id, visitor_ip)
    await db.insert(websiteViews).values({
      id,
      websiteId: site.id,
      visitorIp,
      userId: userId || null,
    }).onConflictDoNothing();

    // Recalculate unique view count (distinct visitor IPs)
    const [{ count }] = await db.select({ count: sql`count(distinct ${websiteViews.visitorIp})` })
      .from(websiteViews)
      .where(eq(websiteViews.websiteId, site.id));

    const totalViews = Number(count || 0);

    // Update viewCount on websites table
    await db.update(websites)
      .set({ viewCount: totalViews })
      .where(eq(websites.id, site.id));

    return totalViews;
  } catch (err) {
    console.error('Error tracking unique view:', err);
    return site.viewCount || 0;
  }
}

/** Claim ownership */
export async function claimOwnership(websiteId, userId) {
  const id = crypto.randomUUID();
  await db.insert(websiteOwnership).values({ id, websiteId, userId, status: 'pending' }).onConflictDoNothing();
}

/** Domain normalization helper */
export function extractDomain(urlStr) {
  if (!urlStr) return '';
  let clean = String(urlStr).trim().toLowerCase();
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = 'https://' + clean;
  }
  try {
    const parsed = new URL(clean);
    return parsed.hostname.replace(/^www\./, '');
  } catch (e) {
    return clean.replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
}

/** Check if a website with the same domain is already listed */
export async function getWebsiteByDomain(urlStr) {
  const domain = extractDomain(urlStr);
  if (!domain) return null;

  const allSites = await db.select({
    id: websites.id,
    name: websites.name,
    url: websites.url,
    slug: websites.slug
  }).from(websites).where(isNull(websites.deletedAt));

  const match = allSites.find(s => {
    const d1 = extractDomain(s.url);
    const d2 = extractDomain(s.slug);
    return (d1 && d1 === domain) || (d2 && d2 === domain);
  });

  return match || null;
}

/** Get active sponsored websites */
export async function getSponsoredWebsites(limit = 4) {
  const sponsored = await db.select().from(websites)
    .where(and(eq(websites.isSponsored, true), eq(websites.status, 'published'), isNull(websites.deletedAt)))
    .orderBy(desc(websites.createdAt))
    .limit(limit);

  if (sponsored.length === 0) {
    const fallback = await db.select().from(websites)
      .where(and(eq(websites.status, 'published'), isNull(websites.deletedAt)))
      .orderBy(desc(websites.likeCount), desc(websites.ratingAvg))
      .limit(limit);
    return enrichWebsites(fallback.map(s => ({ ...s, isSponsored: true })));
  }

  return enrichWebsites(sponsored);
}

/** Activate sponsorship for a website */
export async function activateWebsiteSponsorship(websiteId) {
  await db.update(websites)
    .set({ isSponsored: true, updatedAt: new Date().toISOString() })
    .where(eq(websites.id, websiteId));
  return getWebsiteById(websiteId);
}

/** Get live platform statistics */
export async function getWebsiteStats() {
  const [
    [{ count: totalWebsites }],
    [{ count: totalCollections }],
    [{ count: totalReviews }],
    [{ count: totalCurators }],
    [{ count: totalBookmarks }]
  ] = await Promise.all([
    db.select({ count: sql`count(*)` }).from(websites).where(isNull(websites.deletedAt)),
    db.select({ count: sql`count(*)` }).from(collections),
    db.select({ count: sql`count(*)` }).from(reviews),
    db.select({ count: sql`count(*)` }).from(users),
    db.select({ count: sql`count(*)` }).from(bookmarks),
  ]);

  return {
    totalWebsites: Number(totalWebsites || 0),
    totalCollections: Number(totalCollections || 0),
    totalReviews: Number(totalReviews || 0),
    totalCurators: Number(totalCurators || 0),
    totalBookmarks: Number(totalBookmarks || 0),
  };
}

