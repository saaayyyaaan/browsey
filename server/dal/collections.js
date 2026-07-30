import { eq, and, isNull, desc, or, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { collections, collectionWebsites, websites, collectionBookmarks, collectionViews, collectionComments, collectionCommentVotes } from '../db/schema/index.js';
import { users } from '../db/schema/users.js';

/** Enrich an array of collections with batch SQL queries */
async function enrichCollections(cols) {
  if (!cols || cols.length === 0) return [];

  const creatorIds = Array.from(new Set(cols.map(c => c.creatorId).filter(Boolean)));

  const [allWsRows, allCreators] = await Promise.all([
    db.select({
      collectionId: collectionWebsites.collectionId,
      slug: websites.slug,
      id: websites.id,
      name: websites.name,
      tagline: websites.tagline,
      description: websites.description,
      ratingAvg: websites.ratingAvg,
      pricing: websites.pricing,
      isFeatured: websites.isFeatured,
      isTrending: websites.isTrending,
      sortOrder: collectionWebsites.sortOrder,
    })
    .from(collectionWebsites)
    .innerJoin(websites, eq(collectionWebsites.websiteId, websites.id))
    .where(isNull(websites.deletedAt))
    .orderBy(collectionWebsites.sortOrder),
    creatorIds.length > 0
      ? db.select({
          id: users.id,
          username: users.username,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
          isVerified: users.isVerified,
        }).from(users)
      : Promise.resolve([])
  ]);

  const wsByCol = {};
  const wsFullByCol = {};
  for (const w of allWsRows) {
    if (!wsByCol[w.collectionId]) wsByCol[w.collectionId] = [];
    if (!wsFullByCol[w.collectionId]) wsFullByCol[w.collectionId] = [];
    wsByCol[w.collectionId].push(w.slug || w.id);
    wsFullByCol[w.collectionId].push(w);
  }

  const creatorMap = {};
  for (const cr of allCreators) {
    creatorMap[cr.id] = cr;
  }

  return cols.map(col => {
    const creator = creatorMap[col.creatorId];
    let parsedTags = [];
    if (col.tags) {
      try {
        parsedTags = typeof col.tags === 'string' ? JSON.parse(col.tags) : col.tags;
      } catch (e) {
        parsedTags = typeof col.tags === 'string' ? col.tags.split(',').map(s => s.trim()).filter(Boolean) : [];
      }
    }

    return {
      ...col,
      tags: Array.isArray(parsedTags) ? parsedTags : [],
      websiteSlugs: wsByCol[col.id] || [],
      websites: wsFullByCol[col.id] || [],
      creatorUsername: creator?.username || '',
      creatorDisplayName: creator?.displayName || '',
      creatorAvatarUrl: creator?.avatarUrl || '',
      creatorVerified: Boolean(creator?.isVerified),
    };
  });
}

/** Get collection by ID with website slugs and creator info */
export async function getCollectionById(id) {
  const [col] = await db.select().from(collections).where(and(eq(collections.id, id), isNull(collections.deletedAt))).limit(1);
  if (!col) return null;
  const [enriched] = await enrichCollections([col]);
  return enriched || null;
}

/** Get all public collections with optional search, tag & sort filtering */
export async function getPublicCollections(options = {}, offsetParam = 0) {
  let limit = 50;
  let offset = 0;
  let search = '';
  let tag = '';
  let sort = 'saved';

  if (typeof options === 'number') {
    limit = options;
    offset = offsetParam || 0;
  } else if (typeof options === 'object' && options !== null) {
    limit = options.limit || 50;
    offset = options.offset || 0;
    search = (options.search || options.q || '').toLowerCase().trim();
    tag = (options.tag || '').toLowerCase().trim();
    sort = options.sort || 'saved';
  }

  const rows = await db.select().from(collections)
    .where(and(eq(collections.isPublic, true), isNull(collections.deletedAt)));
  
  let enriched = await enrichCollections(rows);

  // Search filter
  if (search) {
    enriched = enriched.filter(c => {
      const titleMatch = c.title?.toLowerCase().includes(search);
      const descMatch = c.description?.toLowerCase().includes(search);
      const tagMatch = Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase().includes(search));
      const creatorMatch = c.creatorDisplayName?.toLowerCase().includes(search) || c.creatorUsername?.toLowerCase().includes(search);
      return titleMatch || descMatch || tagMatch || creatorMatch;
    });
  }

  // Tag filter
  if (tag) {
    const cleanTag = tag.replace(/^#/, '');
    enriched = enriched.filter(c => {
      return Array.isArray(c.tags) && c.tags.some(t => t.toLowerCase().replace(/^#/, '') === cleanTag);
    });
  }

  // Sorting
  if (sort === 'newest') {
    enriched.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  } else if (sort === 'alphabetical') {
    enriched.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  } else if (sort === 'sites') {
    enriched.sort((a, b) => (b.websiteSlugs?.length || 0) - (a.websiteSlugs?.length || 0));
  } else {
    // Default: 'saved'
    enriched.sort((a, b) => (b.bookmarkCount || 0) - (a.bookmarkCount || 0));
  }

  return enriched.slice(offset, offset + limit);
}

/** Get collections by a user */
export async function getCollectionsByUser(userId) {
  const rows = await db.select().from(collections)
    .where(and(eq(collections.creatorId, userId), isNull(collections.deletedAt)))
    .orderBy(desc(collections.updatedAt));
  return enrichCollections(rows);
}

/** Get user collections (with private visibility option) */
export async function getUserCollections(userId, includePrivate = false) {
  let rows;
  if (includePrivate) {
    rows = await db.select().from(collections)
      .where(and(eq(collections.creatorId, userId), isNull(collections.deletedAt)))
      .orderBy(desc(collections.updatedAt));
  } else {
    rows = await db.select().from(collections)
      .where(and(eq(collections.creatorId, userId), eq(collections.isPublic, true), isNull(collections.deletedAt)))
      .orderBy(desc(collections.updatedAt));
  }
  return enrichCollections(rows);
}

/** Get collections containing a specific website */
export async function getCollectionsContainingWebsite(websiteSlug) {
  const [site] = await db.select({ id: websites.id }).from(websites).where(eq(websites.slug, websiteSlug)).limit(1);
  if (!site) return [];
  const cwRows = await db.select({ collectionId: collectionWebsites.collectionId })
    .from(collectionWebsites)
    .where(eq(collectionWebsites.websiteId, site.id));
  const ids = cwRows.map(r => r.collectionId);
  if (ids.length === 0) return [];
  const all = await db.select().from(collections).where(and(eq(collections.isPublic, true), isNull(collections.deletedAt)));
  const matched = all.filter(c => ids.includes(c.id));
  return enrichCollections(matched);
}

/** Create a collection */
export async function createCollection(data) {
  const [col] = await db.insert(collections).values(data).returning();
  return col;
}

/** Update a collection */
export async function updateCollection(id, data) {
  const [col] = await db.update(collections)
    .set({ ...data, updatedAt: new Date().toISOString() })
    .where(eq(collections.id, id))
    .returning();
  return col || null;
}

/** Soft delete a collection */
export async function softDeleteCollection(id) {
  return updateCollection(id, { deletedAt: new Date().toISOString() });
}

/** Add a website to a collection */
export async function addWebsiteToCollection(collectionId, websiteId, sortOrder = 0) {
  const id = crypto.randomUUID();
  await db.insert(collectionWebsites).values({ id, collectionId, websiteId, sortOrder }).onConflictDoNothing();
}

/** Remove a website from a collection */
export async function removeWebsiteFromCollection(collectionId, websiteId) {
  await db.delete(collectionWebsites).where(
    and(eq(collectionWebsites.collectionId, collectionId), eq(collectionWebsites.websiteId, websiteId))
  );
}

/** Replace websites in a collection with given website slugs */
export async function setCollectionWebsites(collectionId, websiteSlugs) {
  await db.delete(collectionWebsites).where(eq(collectionWebsites.collectionId, collectionId));
  if (!websiteSlugs || !Array.isArray(websiteSlugs) || websiteSlugs.length === 0) return;

  for (let i = 0; i < websiteSlugs.length; i++) {
    const slug = websiteSlugs[i];
    if (!slug) continue;
    const [site] = await db.select({ id: websites.id })
      .from(websites)
      .where(or(eq(websites.slug, slug), eq(websites.id, slug)))
      .limit(1);
    if (site) {
      await db.insert(collectionWebsites).values({
        id: crypto.randomUUID(),
        collectionId,
        websiteId: site.id,
        sortOrder: i,
      }).onConflictDoNothing();
    }
  }
}

/** Track a unique view for a collection */
export async function trackUniqueCollectionView(collectionId, visitorKey) {
  if (!collectionId || !visitorKey) return false;
  try {
    const id = crypto.randomUUID();
    await db.insert(collectionViews).values({ id, collectionId, visitorKey }).onConflictDoNothing();
    
    // Count total unique views for this collection
    const views = await db.select({ count: sql`count(*)` }).from(collectionViews).where(eq(collectionViews.collectionId, collectionId));
    const totalViews = Number(views[0]?.count || 0);

    await db.update(collections)
      .set({ viewCount: totalViews })
      .where(eq(collections.id, collectionId));

    return true;
  } catch (err) {
    return false;
  }
}

/** Check if a user has bookmarked a collection */
export async function isCollectionBookmarked(collectionId, userId) {
  if (!collectionId || !userId) return false;
  const [b] = await db.select()
    .from(collectionBookmarks)
    .where(and(eq(collectionBookmarks.collectionId, collectionId), eq(collectionBookmarks.userId, userId)))
    .limit(1);
  return Boolean(b);
}

/**
 * Toggle collection bookmark — race-safe insert-first toggle.
 * The unique (collection, user) index guarantees correctness under rapid clicks.
 */
export async function toggleCollectionBookmark(collectionId, userId) {
  if (!collectionId || !userId) return { bookmarked: false, count: 0 };

  const insertRes = await db.insert(collectionBookmarks)
    .values({ id: crypto.randomUUID(), collectionId, userId })
    .onConflictDoNothing();

  let bookmarked;
  if (insertRes.rowsAffected > 0) {
    bookmarked = true;
  } else {
    // Row already existed — this click is an unsave.
    await db.delete(collectionBookmarks)
      .where(and(eq(collectionBookmarks.collectionId, collectionId), eq(collectionBookmarks.userId, userId)));
    bookmarked = false;
  }

  // Count total bookmarks (exact, never drifts)
  const rows = await db.select({ count: sql`count(*)` })
    .from(collectionBookmarks)
    .where(eq(collectionBookmarks.collectionId, collectionId));
  const totalBookmarks = Number(rows[0]?.count || 0);

  await db.update(collections)
    .set({ bookmarkCount: totalBookmarks })
    .where(eq(collections.id, collectionId));

  return { bookmarked, count: totalBookmarks };
}

/** Get IDs of collections bookmarked by a user */
export async function getBookmarkedCollectionIds(userId) {
  if (!userId) return [];
  const rows = await db.select({ collectionId: collectionBookmarks.collectionId })
    .from(collectionBookmarks)
    .where(eq(collectionBookmarks.userId, userId));
  return rows.map(r => r.collectionId);
}

/** Get bookmarked collections by user */
export async function getBookmarkedCollectionsByUser(userId) {
  if (!userId) return [];
  const rows = await db.select({ collectionId: collectionBookmarks.collectionId })
    .from(collectionBookmarks)
    .where(eq(collectionBookmarks.userId, userId));
  const ids = rows.map(r => r.collectionId);
  if (ids.length === 0) return [];
  const all = await db.select().from(collections).where(isNull(collections.deletedAt));
  const matched = all.filter(c => ids.includes(c.id));
  return enrichCollections(matched);
}

// ── Collection Comments DAL ──────────────────────────────────────────────────

/** Get comments for a collection */
export async function getCollectionComments(collectionId, limit = 100) {
  return db.select({
    id: collectionComments.id,
    parentId: collectionComments.parentId,
    title: collectionComments.title,
    body: collectionComments.body,
    helpfulCount: collectionComments.helpfulCount,
    createdAt: collectionComments.createdAt,
    userId: users.id,
    userName: users.displayName,
    userAvatar: users.avatarUrl,
    username: users.username,
    isVerified: users.isVerified,
  })
  .from(collectionComments)
  .innerJoin(users, eq(collectionComments.userId, users.id))
  .where(and(eq(collectionComments.collectionId, collectionId), isNull(collectionComments.deletedAt), eq(collectionComments.status, 'published')))
  .orderBy(desc(collectionComments.createdAt))
  .limit(limit);
}

/** Create a comment on a collection */
export async function createCollectionComment({ collectionId, userId, parentId = null, title = '', body }) {
  const id = crypto.randomUUID();
  await db.insert(collectionComments).values({
    id,
    collectionId,
    userId,
    parentId,
    title: title || '',
    body,
  });

  const [created] = await db.select({
    id: collectionComments.id,
    parentId: collectionComments.parentId,
    title: collectionComments.title,
    body: collectionComments.body,
    helpfulCount: collectionComments.helpfulCount,
    createdAt: collectionComments.createdAt,
    userId: users.id,
    userName: users.displayName,
    userAvatar: users.avatarUrl,
    username: users.username,
    isVerified: users.isVerified,
  })
  .from(collectionComments)
  .innerJoin(users, eq(collectionComments.userId, users.id))
  .where(eq(collectionComments.id, id))
  .limit(1);

  return created;
}

/** Vote on a collection comment */
export async function voteCollectionComment(commentId, userId) {
  const [existing] = await db.select({ id: collectionCommentVotes.id })
    .from(collectionCommentVotes)
    .where(and(eq(collectionCommentVotes.commentId, commentId), eq(collectionCommentVotes.userId, userId)))
    .limit(1);

  if (existing) {
    await db.delete(collectionCommentVotes).where(eq(collectionCommentVotes.id, existing.id));
    await db.update(collectionComments)
      .set({ helpfulCount: sql`MAX(0, ${collectionComments.helpfulCount} - 1)` })
      .where(eq(collectionComments.id, commentId));
    return false;
  } else {
    const id = crypto.randomUUID();
    await db.insert(collectionCommentVotes).values({ id, commentId, userId });
    await db.update(collectionComments)
      .set({ helpfulCount: sql`${collectionComments.helpfulCount} + 1` })
      .where(eq(collectionComments.id, commentId));
    return true;
  }
}

/** Delete a collection comment */
export async function deleteCollectionComment(commentId, userId) {
  const [comment] = await db.select({ id: collectionComments.id, userId: collectionComments.userId })
    .from(collectionComments)
    .where(eq(collectionComments.id, commentId))
    .limit(1);

  if (!comment) return false;
  const [user] = await db.select({ role: users.role }).from(users).where(eq(users.id, userId)).limit(1);
  if (comment.userId !== userId && user?.role !== 'admin') return false;

  await db.update(collectionComments)
    .set({ deletedAt: new Date().toISOString() })
    .where(eq(collectionComments.id, commentId));
  return true;
}
