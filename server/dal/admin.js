import { eq, and, isNull, desc, like, or, sql, count } from 'drizzle-orm';
import { db } from '../db/index.js';
import {
  users, websites, collections, reviews, bookmarks, websiteLikes,
  websiteCategories, websiteTags, websiteMedia, categories, tags, blogPosts,
  collectionWebsites
} from '../db/schema/index.js';
import { enrichWebsiteList } from './websites.js';
import { generateSecret, generateURI, verify } from 'otplib';
import QRCode from 'qrcode';
import bcrypt from 'bcryptjs';

const ADMIN_EMAIL = 'sayan@browsey.space';
const ADMIN_DEFAULT_PASS = 'Sayan@145890';
const JWT_SECRET = process.env.JWT_SECRET || 'browsey-admin-secret-key-2026-x9z2';

/** Ensure sayan@browsey.space admin user exists with admin role & correct password */
export async function ensureAdminUser() {
  try {
    const [existing] = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).limit(1);
    if (!existing) {
      const passwordHash = await bcrypt.hash(ADMIN_DEFAULT_PASS, 10);
      const adminId = 'admin-' + crypto.randomUUID().slice(0, 8);
      await db.insert(users).values({
        id: adminId,
        username: 'sayan',
        displayName: 'Sayan',
        email: ADMIN_EMAIL,
        passwordHash: passwordHash,
        role: 'admin',
        isVerified: true,
        bio: 'Founder & Admin of Browsey.',
        avatarUrl: '/sayan.png',
        bannerUrl: '',
      });
      console.log(`[Admin Setup] Created admin user ${ADMIN_EMAIL}`);
    } else {
      // Ensure role is admin
      if (existing.role !== 'admin') {
        await db.update(users).set({ role: 'admin' }).where(eq(users.id, existing.id));
      }
    }
  } catch (err) {
    console.error('[Admin Setup Error]', err);
  }
}

/** Step 1: Validate Admin Credentials */
export async function adminLoginStep1(email, password) {
  if (email.toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase()) {
    throw new Error('Unauthorized admin access');
  }

  const [user] = await db.select().from(users).where(eq(users.email, ADMIN_EMAIL)).limit(1);
  if (!user) {
    throw new Error('Admin user not found');
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash || '');
  if (!isValidPassword) {
    throw new Error('Invalid email or password');
  }

  let secret = user.totpSecret;
  let qrCodeUrl = null;
  let isFirstTimeSetup = false;

  if (!secret) {
    // Generate new secret for initial 2FA setup
    secret = generateSecret();
    isFirstTimeSetup = true;
    const otpauth = generateURI({ label: ADMIN_EMAIL, issuer: 'Browsey Admin', secret });
    qrCodeUrl = await QRCode.toDataURL(otpauth);
  }

  // Issue temporary 2FA pending token
  const tempToken = jwt.sign(
    { userId: user.id, email: user.email, stage: '2fa_pending', secretPending: isFirstTimeSetup ? secret : null },
    JWT_SECRET,
    { expiresIn: '10m' }
  );

  return {
    requiresTotp: true,
    setupTotp: isFirstTimeSetup,
    qrCodeUrl,
    secretKey: secret,
    tempToken,
  };
}

/** Step 2: Verify TOTP Code */
export async function adminVerifyTotp(tempToken, totpCode) {
  let decoded;
  try {
    decoded = jwt.verify(tempToken, JWT_SECRET);
  } catch (err) {
    throw new Error('Invalid or expired 2FA session token. Please log in again.');
  }

  if (decoded.stage !== '2fa_pending') {
    throw new Error('Invalid 2FA session stage');
  }

  const [user] = await db.select().from(users).where(eq(users.id, decoded.userId)).limit(1);
  if (!user) throw new Error('User not found');

  let secretToVerify = user.totpSecret || decoded.secretPending;
  if (!secretToVerify) {
    throw new Error('2FA secret is missing. Please restart login.');
  }

  const result = await verify({ token: String(totpCode).trim(), secret: secretToVerify });
  if (!result || !result.valid) {
    throw new Error('Invalid Google Authenticator code. Please try again.');
  }

  // Save TOTP secret if first-time setup
  if (!user.totpSecret && decoded.secretPending) {
    await db.update(users).set({
      totpSecret: decoded.secretPending,
      totpEnabled: true,
      totpVerifiedAt: new Date().toISOString(),
    }).where(eq(users.id, user.id));
  }

  // Issue final authenticated admin token
  const adminToken = jwt.sign(
    { userId: user.id, email: user.email, role: 'admin', totpVerified: true },
    JWT_SECRET,
    { expiresIn: '24h' }
  );

  return {
    adminToken,
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
    },
  };
}

/** Verify JWT Admin Token */
export function verifyAdminSessionToken(token) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin' || !decoded.totpVerified) {
      return null;
    }
    return decoded;
  } catch (err) {
    return null;
  }
}

/** Get Platform Overview Stats */
export async function getAdminOverviewStats() {
  const [[usersCount], [websitesCount], [pendingCount], [collectionsCount], [reviewsCount], [likesCount]] = await Promise.all([
    db.select({ count: count() }).from(users).where(isNull(users.deletedAt)),
    db.select({ count: count() }).from(websites).where(isNull(websites.deletedAt)),
    db.select({ count: count() }).from(websites).where(and(isNull(websites.deletedAt), eq(websites.status, 'pending'))),
    db.select({ count: count() }).from(collections),
    db.select({ count: count() }).from(reviews).where(isNull(reviews.deletedAt)),
    db.select({ count: count() }).from(websiteLikes),
  ]);

  return {
    totalUsers: Number(usersCount?.count || 0),
    totalWebsites: Number(websitesCount?.count || 0),
    pendingWebsites: Number(pendingCount?.count || 0),
    totalCollections: Number(collectionsCount?.count || 0),
    totalReviews: Number(reviewsCount?.count || 0),
    totalLikes: Number(likesCount?.count || 0),
  };
}

/** List Users for Admin */
export async function getAdminUsers({ search = '', limit = 50, offset = 0 } = {}) {
  let query = db.select().from(users).where(isNull(users.deletedAt));

  const allUsers = await query;
  let filtered = allUsers;
  if (search.trim()) {
    const q = search.toLowerCase().trim();
    filtered = allUsers.filter(u =>
      (u.username && u.username.toLowerCase().includes(q)) ||
      (u.displayName && u.displayName.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q))
    );
  }

  // Fetch count of websites & collections per user
  const [userWebsites, userCollections] = await Promise.all([
    db.select({ userId: websites.userId, count: count() }).from(websites).where(isNull(websites.deletedAt)).groupBy(websites.userId),
    db.select({ userId: collections.userId, count: count() }).from(collections).groupBy(collections.userId),
  ]);

  const websiteMap = {};
  for (const w of userWebsites) if (w.userId) websiteMap[w.userId] = Number(w.count || 0);

  const collectionMap = {};
  for (const c of userCollections) if (c.userId) collectionMap[c.userId] = Number(c.count || 0);

  const enriched = filtered.map(u => ({
    ...u,
    websitesCount: websiteMap[u.id] || 0,
    collectionsCount: collectionMap[u.id] || 0,
  }));

  enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const pageData = enriched.slice(offset, offset + limit);

  return { data: pageData, total: enriched.length };
}

/** Update Any User Profile */
export async function updateAdminUser(userId, data) {
  const updates = { updatedAt: new Date().toISOString() };
  if (data.displayName !== undefined) updates.displayName = data.displayName;
  if (data.username !== undefined) updates.username = data.username.toLowerCase().trim();
  if (data.email !== undefined) updates.email = data.email.toLowerCase().trim();
  if (data.bio !== undefined) updates.bio = data.bio;
  if (data.avatarUrl !== undefined) updates.avatarUrl = data.avatarUrl;
  if (data.bannerUrl !== undefined) updates.bannerUrl = data.bannerUrl;
  if (data.role !== undefined) updates.role = data.role;
  if (data.isVerified !== undefined) updates.isVerified = Boolean(data.isVerified);

  await db.update(users).set(updates).where(eq(users.id, userId));
  const [updated] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return updated;
}

/** Delete User */
export async function deleteAdminUser(userId) {
  await db.update(users).set({ deletedAt: new Date().toISOString() }).where(eq(users.id, userId));
  return { success: true };
}

/** List Websites for Admin */
export async function getAdminWebsites({ search = '', status = 'all', limit = 50, offset = 0 } = {}) {
  let allRows = await db.select().from(websites).where(isNull(websites.deletedAt));
  let enriched = await enrichWebsiteList(allRows);

  if (status && status !== 'all') {
    enriched = enriched.filter(w => w.status === status);
  }

  if (search.trim()) {
    const q = search.toLowerCase().trim();
    enriched = enriched.filter(w =>
      (w.name && w.name.toLowerCase().includes(q)) ||
      (w.tagline && w.tagline.toLowerCase().includes(q)) ||
      (w.url && w.url.toLowerCase().includes(q)) ||
      (w.slug && w.slug.toLowerCase().includes(q))
    );
  }

  enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const pageData = enriched.slice(offset, offset + limit);
  return { data: pageData, total: enriched.length };
}

/** Update Website by Admin */
export async function updateAdminWebsite(siteId, data) {
  const updates = { updatedAt: new Date().toISOString() };
  if (data.name !== undefined) updates.name = data.name;
  if (data.tagline !== undefined) updates.tagline = data.tagline;
  if (data.description !== undefined) updates.description = data.description;
  if (data.url !== undefined) updates.url = data.url;
  if (data.pricing !== undefined) updates.pricing = data.pricing;
  if (data.status !== undefined) updates.status = data.status;
  if (data.isTrending !== undefined) updates.isTrending = Boolean(data.isTrending);
  if (data.isFeatured !== undefined) updates.isFeatured = Boolean(data.isFeatured);

  await db.update(websites).set(updates).where(eq(websites.id, siteId));

  // Update Media if provided
  if (data.coverImage !== undefined) {
    await db.delete(websiteMedia).where(and(eq(websiteMedia.websiteId, siteId), eq(websiteMedia.mediaType, 'cover')));
    if (data.coverImage) {
      await db.insert(websiteMedia).values({
        id: crypto.randomUUID(),
        websiteId: siteId,
        url: data.coverImage,
        mediaType: 'cover',
        sortOrder: 0,
      });
    }
  }

  if (data.favicon !== undefined) {
    await db.delete(websiteMedia).where(and(eq(websiteMedia.websiteId, siteId), eq(websiteMedia.mediaType, 'favicon')));
    if (data.favicon) {
      await db.insert(websiteMedia).values({
        id: crypto.randomUUID(),
        websiteId: siteId,
        url: data.favicon,
        mediaType: 'favicon',
        sortOrder: 0,
      });
    }
  }

  const [site] = await db.select().from(websites).where(eq(websites.id, siteId)).limit(1);
  const [enriched] = await enrichWebsiteList([site]);
  return enriched;
}

/** Delete Website by Admin */
export async function deleteAdminWebsite(siteId) {
  await db.update(websites).set({ deletedAt: new Date().toISOString() }).where(eq(websites.id, siteId));
  return { success: true };
}

/** List Collections for Admin */
export async function getAdminCollections({ search = '', limit = 50, offset = 0 } = {}) {
  const rows = await db.select().from(collections);
  let filtered = rows;

  if (search.trim()) {
    const q = search.toLowerCase().trim();
    filtered = rows.filter(c =>
      (c.title && c.title.toLowerCase().includes(q)) ||
      (c.description && c.description.toLowerCase().includes(q)) ||
      (c.slug && c.slug.toLowerCase().includes(q))
    );
  }

  filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const pageData = filtered.slice(offset, offset + limit);
  return { data: pageData, total: filtered.length };
}

/** Update Collection by Admin */
export async function updateAdminCollection(collectionId, data) {
  const updates = { updatedAt: new Date().toISOString() };
  if (data.title !== undefined) updates.title = data.title;
  if (data.description !== undefined) updates.description = data.description;
  if (data.coverImage !== undefined) updates.coverImage = data.coverImage;
  if (data.isFeatured !== undefined) updates.isFeatured = Boolean(data.isFeatured);

  await db.update(collections).set(updates).where(eq(collections.id, collectionId));
  const [updated] = await db.select().from(collections).where(eq(collections.id, collectionId)).limit(1);
  return updated;
}

/** Delete Collection by Admin */
export async function deleteAdminCollection(collectionId) {
  await db.delete(collections).where(eq(collections.id, collectionId));
  return { success: true };
}

/** List Blog Posts */
export async function getAdminBlogPosts() {
  const posts = await db.select().from(blogPosts).orderBy(desc(blogPosts.createdAt));
  return posts;
}

/** Create Blog Post */
export async function createAdminBlogPost(data) {
  const id = 'post-' + crypto.randomUUID().slice(0, 8);
  const slug = (data.slug || data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')).trim();

  await db.insert(blogPosts).values({
    id,
    slug,
    title: data.title,
    subtitle: data.subtitle || '',
    category: data.category || 'Editorial',
    author: data.author || 'Sayan Maitra',
    coverImage: data.coverImage || '',
    content: data.content,
    status: data.status || 'published',
  });

  const [post] = await db.select().from(blogPosts).where(eq(blogPosts.id, id)).limit(1);
  return post;
}

/** Update Blog Post */
export async function updateAdminBlogPost(postId, data) {
  const updates = { updatedAt: new Date().toISOString() };
  if (data.title !== undefined) updates.title = data.title;
  if (data.slug !== undefined) updates.slug = data.slug.toLowerCase().trim();
  if (data.subtitle !== undefined) updates.subtitle = data.subtitle;
  if (data.category !== undefined) updates.category = data.category;
  if (data.author !== undefined) updates.author = data.author;
  if (data.coverImage !== undefined) updates.coverImage = data.coverImage;
  if (data.content !== undefined) updates.content = data.content;
  if (data.status !== undefined) updates.status = data.status;

  await db.update(blogPosts).set(updates).where(eq(blogPosts.id, postId));
  const [updated] = await db.select().from(blogPosts).where(eq(blogPosts.id, postId)).limit(1);
  return updated;
}

/** Delete Blog Post */
export async function deleteAdminBlogPost(postId) {
  await db.delete(blogPosts).where(eq(blogPosts.id, postId));
  return { success: true };
}
