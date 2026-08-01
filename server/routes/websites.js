import { Hono } from 'hono';
import crypto from 'node:crypto';
import * as dal from '../dal/websites.js';
import { authMiddleware, requireVerifiedMiddleware } from './auth.js';
import { fetchSiteMetadata } from '../services/scraper.js';
import { validateUrlSafety } from '../services/linkModeration.js';
import { db } from '../db/index.js';
import { websiteMedia, websiteOwnership, websiteCategories, websiteTags, categories, tags, users } from '../db/schema/index.js';
import { eq, and, or } from 'drizzle-orm';

const app = new Hono();

// GET /api/websites — list with filters
app.get('/', async (c) => {
  const { categories, pricing, minRating, sort, query, limit, offset } = c.req.query();
  const result = await dal.listWebsites({
    categories: categories ? categories.split(',') : [],
    pricing: pricing ? pricing.split(',') : [],
    minRating: minRating ? parseFloat(minRating) : 0,
    sort: sort || 'trending',
    query: query || '',
    limit: limit ? parseInt(limit) : 20,
    offset: offset ? parseInt(offset) : 0,
  });
  return c.json(result);
});

// GET /api/websites/stats
app.get('/stats', async (c) => {
  const data = await dal.getWebsiteStats();
  return c.json({ data });
});

// GET /api/websites/featured
app.get('/featured', async (c) => {
  const limit = parseInt(c.req.query('limit') || '8');
  const data = await dal.getFeaturedWebsites(limit);
  return c.json({ data });
});

// GET /api/websites/sponsored
app.get('/sponsored', async (c) => {
  const limit = parseInt(c.req.query('limit') || '4');
  const data = await dal.getSponsoredWebsites(limit);
  return c.json({ data });
});

// POST /api/websites/:id/sponsor — Activate website sponsorship (verified owner or submitter or admin)
app.post('/:id/sponsor', authMiddleware, async (c) => {
  const id = c.req.param('id');
  const site = await dal.getWebsiteById(id);
  if (!site) return c.json({ error: 'Website not found' }, 404);

  const user = c.get('user');
  const [claim] = await db.select().from(websiteOwnership)
    .where(and(
      eq(websiteOwnership.websiteId, id),
      eq(websiteOwnership.userId, user.id),
      eq(websiteOwnership.status, 'verified')
    ))
    .limit(1);

  const isSubmitter = site && site.submittedBy === user.id;

  if (!claim && !isSubmitter && user.role !== 'admin') {
    return c.json({ error: 'Only website submitter, verified owner, or admin can sponsor this website' }, 403);
  }

  const updated = await dal.activateWebsiteSponsorship(id);
  return c.json({ data: updated });
});

// GET /api/websites/trending
app.get('/trending', async (c) => {
  const limit = parseInt(c.req.query('limit') || '8');
  const data = await dal.getTrendingWebsites(limit);
  return c.json({ data });
});

// GET /api/websites/top-rated
app.get('/top-rated', async (c) => {
  const limit = parseInt(c.req.query('limit') || '6');
  const data = await dal.getTopRatedWebsites(limit);
  return c.json({ data });
});

// GET /api/websites/newest
app.get('/newest', async (c) => {
  const limit = parseInt(c.req.query('limit') || '12');
  const data = await dal.getNewestWebsites(limit);
  return c.json({ data });
});

// GET /api/websites/search
app.get('/search', async (c) => {
  const query = c.req.query('q') || '';
  const limit = parseInt(c.req.query('limit') || '20');
  const data = await dal.searchWebsites(query, limit);
  return c.json({ data });
});

// GET /api/websites/fetch-meta — scrape website metadata
app.get('/fetch-meta', async (c) => {
  const url = c.req.query('url');
  if (!url) return c.json({ error: 'URL is required' }, 400);

  // Link Moderation Check: Protocol, SSRF, Private IP, File Extension Check
  const urlSafety = validateUrlSafety(url);
  if (!urlSafety.safe) {
    return c.json({ error: urlSafety.error }, 400);
  }

  // Check duplicate domain before fetching metadata
  const existing = await dal.getWebsiteByDomain(url);
  if (existing) {
    const domainName = dal.extractDomain(url);
    return c.json({
      error: `"${existing.name}" (${domainName}) has already been submitted to Browsey directory. Duplicate submissions are not allowed.`,
      isDuplicate: true,
      existingSite: { id: existing.id, slug: existing.slug, name: existing.name, url: existing.url }
    }, 409);
  }

  try {
    const meta = await fetchSiteMetadata(url);
    return c.json({ data: meta });
  } catch (err) {
    console.error('Metadata fetch error:', err.message);
    const statusCode = (err.message && err.message.startsWith('Security Alert:')) ? 400 : 500;
    return c.json({ error: err.message || 'Failed to fetch metadata' }, statusCode);
  }
});

// GET /api/websites/check-slug — Check if custom URL slug is available
app.get('/check-slug', async (c) => {
  const rawSlug = c.req.query('slug') || '';
  const currentId = c.req.query('currentId') || '';

  const cleanSlug = rawSlug.trim().toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  if (!cleanSlug) {
    return c.json({ available: false, slug: '', message: 'Slug cannot be empty' });
  }

  // Check if slug belongs to another website
  const existing = await dal.getWebsiteBySlug(cleanSlug);
  if (existing && String(existing.id) !== String(currentId)) {
    return c.json({ available: false, slug: cleanSlug, message: 'This custom URL slug is already taken' });
  }

  return c.json({ available: true, slug: cleanSlug, message: 'URL slug is available!' });
});

// GET /api/websites/:slug
app.get('/:slug', async (c) => {
  const param = c.req.param('slug');
  let site = await dal.getWebsiteBySlug(param);
  if (!site) {
    site = await dal.getWebsiteById(param);
  }
  if (!site) return c.json({ error: 'Website not found' }, 404);
  return c.json({ data: site });
});

// POST /api/websites — email verification required
app.post('/', requireVerifiedMiddleware, async (c) => {
  const user = c.get('user');
  const body = await c.req.json();
  body.id = body.id || crypto.randomUUID();
  body.submittedBy = user.id;

  // Link Moderation Check: Protocol, SSRF, Private IP, File Extension Check
  const urlSafety = validateUrlSafety(body.url || body.slug);
  if (!urlSafety.safe) {
    return c.json({ error: urlSafety.error }, 400);
  }

  // Domain Uniqueness Check: Prevent duplicate website domain submissions!
  const targetUrl = body.url || body.slug;
  const existingWebsite = await dal.getWebsiteByDomain(targetUrl);
  if (existingWebsite) {
    const domainName = dal.extractDomain(targetUrl);
    return c.json({
      error: `The website domain (${domainName}) has already been listed on Browsey as "${existingWebsite.name}". Duplicate listings are not allowed.`
    }, 400);
  }

  const categoryId = body.categoryId;
  const categoriesList = body.categories;
  const tagsList = body.tags;
  delete body.categoryId;
  delete body.categories;
  delete body.tags;

  const site = await dal.createWebsite(body);

  // Save category relations if provided
  const catIdsToInsert = [];
  if (categoryId) catIdsToInsert.push(categoryId);
  if (Array.isArray(categoriesList)) catIdsToInsert.push(...categoriesList);

  for (const catIdOrSlug of catIdsToInsert) {
    if (!catIdOrSlug) continue;
    let targetCatId = catIdOrSlug;
    const [existingCat] = await db.select().from(categories)
      .where(or(eq(categories.id, catIdOrSlug), eq(categories.slug, catIdOrSlug)))
      .limit(1);
    if (existingCat) {
      targetCatId = existingCat.id;
    }
    await db.insert(websiteCategories).values({
      id: crypto.randomUUID(),
      websiteId: site.id,
      categoryId: targetCatId,
    }).onConflictDoNothing();
  }

  // Save tags if provided (max 5 tags, deduplicated)
  let tagList = [];
  if (typeof tagsList === 'string') {
    tagList = tagsList.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  } else if (Array.isArray(tagsList)) {
    tagList = tagsList.map(s => String(s).trim().toLowerCase()).filter(Boolean);
  }
  tagList = Array.from(new Set(tagList)).slice(0, 5);

  if (tagList.length > 0) {
    for (const tagName of tagList) {
      const cleanSlug = tagName.replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '') || tagName;
      if (!cleanSlug) continue;

      let [existingTag] = await db.select().from(tags).where(or(eq(tags.slug, cleanSlug), eq(tags.name, tagName))).limit(1);
      if (!existingTag) {
        const newTagId = crypto.randomUUID();
        await db.insert(tags).values({ id: newTagId, slug: cleanSlug, name: tagName }).onConflictDoNothing();
        existingTag = { id: newTagId, slug: cleanSlug, name: tagName };
      }

      if (existingTag && existingTag.id) {
        await db.insert(websiteTags).values({
          id: crypto.randomUUID(),
          websiteId: site.id,
          tagId: existingTag.id,
        }).onConflictDoNothing();
      }
    }
  }

  // Save media entries if provided
  let faviconUrl = body.favicon;
  if (!faviconUrl && body.url) {
    try {
      const cleanHost = new URL(body.url.startsWith('http') ? body.url : 'https://' + body.url).hostname.replace(/^www\./, '');
      if (cleanHost) faviconUrl = `https://www.google.com/s2/favicons?domain=${cleanHost}&sz=256`;
    } catch { }
  }

  if (faviconUrl) {
    await db.insert(websiteMedia).values({
      id: crypto.randomUUID(),
      websiteId: site.id,
      mediaType: 'favicon',
      url: faviconUrl,
      sortOrder: 0,
    }).onConflictDoNothing();
  }
  if (body.coverImage) {
    await db.insert(websiteMedia).values({
      id: crypto.randomUUID(),
      websiteId: site.id,
      mediaType: 'cover',
      url: body.coverImage,
      sortOrder: 0,
    }).onConflictDoNothing();
  }

  const enriched = await dal.getWebsiteById(site.id);
  return c.json({ data: enriched || site }, 201);
});

// PATCH /api/websites/:id — require auth & verified owner permissions
app.patch('/:id', authMiddleware, async (c) => {
  const user = c.get('user');
  const websiteId = c.req.param('id');
  const body = await c.req.json();

  // Check verified owner permissions
  const [claim] = await db.select().from(websiteOwnership)
    .where(and(
      eq(websiteOwnership.websiteId, websiteId),
      eq(websiteOwnership.userId, user.id),
      eq(websiteOwnership.status, 'verified')
    ))
    .limit(1);

  if (!claim && user.role !== 'admin') {
    return c.json({ error: 'Only verified website owners can edit website details. Please claim and verify ownership first.' }, 403);
  }

  // Handle custom slug update
  if (body.slug) {
    const cleanSlug = body.slug.trim().toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (cleanSlug) {
      const existing = await dal.getWebsiteBySlug(cleanSlug);
      if (existing && String(existing.id) !== String(websiteId)) {
        return c.json({ error: 'This custom URL slug is already taken by another website' }, 400);
      }
      body.slug = cleanSlug;
    } else {
      delete body.slug;
    }
  }

  // Handle category update
  if (body.categoryId !== undefined || body.categories !== undefined) {
    const catIdOrSlug = body.categoryId || (Array.isArray(body.categories) ? body.categories[0] : body.categories);
    delete body.categoryId;
    delete body.categories;

    await db.delete(websiteCategories).where(eq(websiteCategories.websiteId, websiteId));

    if (catIdOrSlug) {
      let targetCatId = catIdOrSlug;
      const [existingCat] = await db.select().from(categories)
        .where(or(eq(categories.id, catIdOrSlug), eq(categories.slug, catIdOrSlug)))
        .limit(1);
      if (existingCat) {
        targetCatId = existingCat.id;
      }
      await db.insert(websiteCategories).values({
        id: crypto.randomUUID(),
        websiteId,
        categoryId: targetCatId,
      }).onConflictDoNothing();
    }
  }

  // Handle tags update (comma-separated string or array, max 5 tags)
  if (body.tags !== undefined) {
    let tagList = [];
    if (typeof body.tags === 'string') {
      tagList = body.tags.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
    } else if (Array.isArray(body.tags)) {
      tagList = body.tags.map(s => String(s).trim().toLowerCase()).filter(Boolean);
    }
    // Filter duplicates and limit to max 5 tags
    tagList = Array.from(new Set(tagList)).slice(0, 5);
    delete body.tags;

    const { websiteTags, tags } = await import('../db/schema/index.js');
    await db.delete(websiteTags).where(eq(websiteTags.websiteId, websiteId));

    for (const tagName of tagList) {
      const slug = tagName.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || tagName;
      let [existingTag] = await db.select().from(tags)
        .where(or(eq(tags.slug, slug), eq(tags.name, tagName)))
        .limit(1);

      if (!existingTag) {
        const tagId = crypto.randomUUID();
        await db.insert(tags).values({ id: tagId, slug, name: tagName }).onConflictDoNothing();
        existingTag = { id: tagId, slug, name: tagName };
      }

      await db.insert(websiteTags).values({
        id: crypto.randomUUID(),
        websiteId,
        tagId: existingTag.id,
      }).onConflictDoNothing();
    }
  }

  // Handle coverImage media update
  if (body.coverImage !== undefined) {
    await db.delete(websiteMedia)
      .where(and(eq(websiteMedia.websiteId, websiteId), eq(websiteMedia.mediaType, 'cover')));
    if (body.coverImage) {
      await db.insert(websiteMedia).values({
        id: crypto.randomUUID(),
        websiteId,
        mediaType: 'cover',
        url: body.coverImage,
        sortOrder: 0,
      });
    }
    delete body.coverImage;
  }

  // Handle favicon media update
  if (body.favicon !== undefined) {
    await db.delete(websiteMedia)
      .where(and(eq(websiteMedia.websiteId, websiteId), eq(websiteMedia.mediaType, 'favicon')));
    if (body.favicon) {
      await db.insert(websiteMedia).values({
        id: crypto.randomUUID(),
        websiteId,
        mediaType: 'favicon',
        url: body.favicon,
        sortOrder: 0,
      });
    }
    delete body.favicon;
  }

  // Handle screenshots gallery update
  if (Array.isArray(body.screenshots)) {
    await db.delete(websiteMedia)
      .where(and(eq(websiteMedia.websiteId, websiteId), eq(websiteMedia.mediaType, 'screenshot')));
    for (let i = 0; i < body.screenshots.length; i++) {
      await db.insert(websiteMedia).values({
        id: crypto.randomUUID(),
        websiteId,
        mediaType: 'screenshot',
        url: body.screenshots[i],
        sortOrder: i,
      });
    }
    delete body.screenshots;
  }

  // Handle demoVideo media update
  if (body.demoVideo !== undefined) {
    await db.delete(websiteMedia)
      .where(and(eq(websiteMedia.websiteId, websiteId), eq(websiteMedia.mediaType, 'video')));
    if (body.demoVideo) {
      await db.insert(websiteMedia).values({
        id: crypto.randomUUID(),
        websiteId,
        mediaType: 'video',
        url: body.demoVideo.trim(),
        sortOrder: 0,
      });
    }
    delete body.demoVideo;
  }

  // Handle socialLinks update
  if (body.socialLinks && typeof body.socialLinks === 'object') {
    const { websiteSocialLinks } = await import('../db/schema/index.js');
    await db.delete(websiteSocialLinks).where(eq(websiteSocialLinks.websiteId, websiteId));
    for (const [platform, url] of Object.entries(body.socialLinks)) {
      if (url && typeof url === 'string' && url.trim()) {
        await db.insert(websiteSocialLinks).values({
          id: crypto.randomUUID(),
          websiteId,
          platform: platform.toLowerCase(),
          url: url.trim(),
        });
      }
    }
    delete body.socialLinks;
  }

  const site = await dal.updateWebsite(websiteId, body);
  if (!site) return c.json({ error: 'Website not found' }, 404);

  const enriched = await dal.getWebsiteById(websiteId);
  return c.json({ data: enriched });
});

// DELETE /api/websites/:id (soft delete)
app.delete('/:id', authMiddleware, async (c) => {
  const site = await dal.softDeleteWebsite(c.req.param('id'));
  if (!site) return c.json({ error: 'Website not found' }, 404);
  return c.json({ success: true });
});

// POST /api/websites/:id/view — track unique view per IP footprint
app.post('/:id/view', async (c) => {
  const visitorIp =
    c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
    c.req.header('x-real-ip') ||
    c.req.header('cf-connecting-ip') ||
    c.req.header('user-agent') ||
    '127.0.0.1';

  let userId = null;
  const authHeader = c.req.header('Authorization') || c.req.header('authorization');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.substring(7);
      const jwt = (await import('jsonwebtoken')).default;
      const JWT_SECRET = process.env.JWT_SECRET || 'browsey-secret-key-2026';
      const payload = jwt.verify(token, JWT_SECRET);
      if (payload && payload.id) userId = payload.id;
    } catch { }
  }

  const websiteIdOrSlug = c.req.param('id');
  const viewCount = await dal.trackUniqueWebsiteView(websiteIdOrSlug, visitorIp, userId);
  return c.json({ success: true, viewCount });
});

// POST /api/websites/:id/claim — initiate ownership claim (uses fixed deterministic token)
app.post('/:id/claim', authMiddleware, async (c) => {
  const user = c.get('user');
  const websiteId = c.req.param('id');

  const site = await dal.getWebsiteById(websiteId);
  if (!site) return c.json({ error: 'Website not found' }, 404);

  // Check existing verified claim
  const [existingVerified] = await db.select().from(websiteOwnership)
    .where(and(eq(websiteOwnership.websiteId, websiteId), eq(websiteOwnership.status, 'verified')))
    .limit(1);
  if (existingVerified) return c.json({ error: 'This website is already claimed and verified by its owner.' }, 400);

  let domain;
  try { domain = new URL(site.url).hostname; } catch { domain = site.url; }
  const cleanDomain = domain.replace(/^www\./, '').toLowerCase();

  // Permanent deterministic verification token calculated from cleanDomain MD5 hash (never changes!)
  const domainHash = crypto.createHash('md5').update(cleanDomain).digest('hex').slice(0, 10);
  const verificationCode = `browsey-verify-${domainHash}`;

  // Check if pending claim exists for user
  let [claim] = await db.select().from(websiteOwnership)
    .where(and(eq(websiteOwnership.websiteId, websiteId), eq(websiteOwnership.userId, user.id), eq(websiteOwnership.status, 'pending')))
    .limit(1);

  if (!claim) {
    const id = crypto.randomUUID();
    await db.insert(websiteOwnership).values({
      id,
      websiteId,
      userId: user.id,
      status: 'pending',
      verificationCode,
      verificationMethod: 'dns_txt',
    });
  } else {
    // ALWAYS force verificationCode in DB to be the permanent domainHash code so it NEVER changes!
    await db.update(websiteOwnership)
      .set({ verificationCode })
      .where(eq(websiteOwnership.id, claim.id));
  }

  return c.json({
    data: {
      websiteId,
      domain: cleanDomain,
      verificationCode,
      dnsTxt: {
        host: '@',
        type: 'TXT',
        value: verificationCode,
      },
      dnsCname: {
        host: 'browsey-verify',
        type: 'CNAME',
        value: 'verify.browsey.space',
      },
      htmlTag: {
        name: 'browsey-verification',
        content: verificationCode,
        snippet: `<meta name="browsey-verification" content="${verificationCode}">`,
      },
      htmlFile: {
        filename: `${verificationCode}.html`,
        url: `https://${cleanDomain}/${verificationCode}.html`,
        content: `browsey-site-verification: ${verificationCode}`,
      }
    }
  });
});

// Strict parallel DNS TXT resolver helper - MUST match exact unique code
async function checkTxtParallel(domain, code) {
  if (!code || code.length < 15) return false;
  const domainsToCheck = [domain, `browsey-verify.${domain}`, `_browsey.${domain}`];
  const promises = [];

  for (const d of domainsToCheck) {
    // 1. Node Direct Resolver querying 8.8.8.8, 1.1.1.1, 9.9.9.9 directly
    promises.push((async () => {
      try {
        const { Resolver } = await import('dns/promises');
        const resolver = new Resolver();
        resolver.setServers(['8.8.8.8', '1.1.1.1', '9.9.9.9']);
        const records = await resolver.resolveTxt(d);
        const flat = records.flat();
        return flat.some(r => r === code || r.includes(code));
      } catch (e) { return false; }
    })());

    // 2. Google DNS-over-HTTPS (uncached)
    promises.push((async () => {
      try {
        const res = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(d)}&type=TXT&nocache=${Date.now()}`);
        if (res.ok) {
          const json = await res.json();
          return json.Answer && json.Answer.some(a => a.data && a.data.includes(code));
        }
      } catch (e) { return false; }
    })());

    // 3. Cloudflare DNS-over-HTTPS (uncached)
    promises.push((async () => {
      try {
        const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(d)}&type=TXT&nocache=${Date.now()}`, {
          headers: { 'Accept': 'application/dns-json' }
        });
        if (res.ok) {
          const json = await res.json();
          return json.Answer && json.Answer.some(a => a.data && a.data.includes(code));
        }
      } catch (e) { return false; }
    })());

    // 4. Quad9 DoH
    promises.push((async () => {
      try {
        const res = await fetch(`https://dns.quad9.net:5053/dns-query?name=${encodeURIComponent(d)}&type=TXT`, {
          headers: { 'Accept': 'application/dns-json' }
        });
        if (res.ok) {
          const json = await res.json();
          return json.Answer && json.Answer.some(a => a.data && a.data.includes(code));
        }
      } catch (e) { return false; }
    })());
  }

  const results = await Promise.allSettled(promises);
  return results.some(r => r.status === 'fulfilled' && r.value === true);
}

// POST /api/websites/:id/verify-ownership — verify ownership with multiple methods
app.post('/:id/verify-ownership', authMiddleware, async (c) => {
  const user = c.get('user');
  const websiteId = c.req.param('id');
  const body = await c.req.json().catch(() => ({}));
  const method = body.method; // MUST be explicitly provided — no fallback to 'all'

  // Reject if no method specified
  if (!method || !['dns_txt', 'dns_cname', 'html_tag', 'html_file'].includes(method)) {
    return c.json({ error: 'Invalid verification method. Please select DNS TXT, DNS CNAME, HTML Tag, or HTML File.' }, 400);
  }

  const [claim] = await db.select().from(websiteOwnership)
    .where(and(
      eq(websiteOwnership.websiteId, websiteId),
      eq(websiteOwnership.userId, user.id),
      eq(websiteOwnership.status, 'pending'),
    ))
    .limit(1);

  if (!claim) return c.json({ error: 'No pending ownership claim found for this website.' }, 404);

  const site = await dal.getWebsiteById(websiteId);
  let domain;
  try { domain = new URL(site.url).hostname; } catch { domain = site.url; }
  const cleanDomain = domain.replace(/^www\./, '');
  const code = claim.verificationCode;

  console.log(`[VERIFY] Attempting verification for ${cleanDomain} | method=${method} | code=${code}`);

  let verified = false;
  let errorMsg = '';

  // 1. Check DNS TXT Record ONLY
  if (method === 'dns_txt') {
    verified = await checkTxtParallel(cleanDomain, code);
    console.log(`[VERIFY] DNS TXT result for ${cleanDomain}: ${verified}`);
    if (!verified) {
      errorMsg = `DNS TXT record not detected for ${cleanDomain}. Please add a TXT record with value "${code}" to your domain\'s DNS settings and wait 1-5 minutes for propagation.`;
    }
  }

  // 2. Check DNS CNAME Record ONLY
  if (method === 'dns_cname') {
    try {
      const { promises: dns } = await import('dns');
      const cnames = await dns.resolveCname(`browsey-verify.${cleanDomain}`);
      console.log(`[VERIFY] CNAME records for browsey-verify.${cleanDomain}:`, cnames);
      // CNAME must point EXACTLY to verify.browsey.space
      if (cnames.some(cname => cname === 'verify.browsey.space' || cname === 'verify.browsey.space.')) {
        verified = true;
      }
    } catch (err) {
      console.log(`[VERIFY] CNAME lookup failed for browsey-verify.${cleanDomain}: ${err.code || err.message}`);
    }
    if (!verified) {
      errorMsg = `DNS CNAME record not detected. Please add a CNAME record for "browsey-verify.${cleanDomain}" pointing to "verify.browsey.space" and wait 1-5 minutes for propagation.`;
    }
  }

  // 3. Check HTML Meta Tag ONLY
  if (method === 'html_tag') {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(`https://${cleanDomain}`, {
        headers: { 'User-Agent': 'BrowseyBot-Verification/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (resp.ok) {
        const html = await resp.text();
        // Must find the EXACT meta tag with our verification code
        const metaRegex = new RegExp(`<meta\\s+name=["']browsey-verification["']\\s+content=["']${code.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}["']`, 'i');
        verified = metaRegex.test(html);
        console.log(`[VERIFY] HTML meta tag check for ${cleanDomain}: ${verified}`);
      }
    } catch (err) {
      console.log(`[VERIFY] HTML fetch failed for ${cleanDomain}: ${err.message}`);
    }
    if (!verified) {
      errorMsg = `HTML meta tag not detected on ${cleanDomain}. Please add <meta name="browsey-verification" content="${code}"> to the <head> of your homepage.`;
    }
  }

  // 4. Check HTML Verification File ONLY
  if (method === 'html_file') {
    try {
      const fileUrl = `https://${cleanDomain}/${code}.html`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      const resp = await fetch(fileUrl, {
        headers: { 'User-Agent': 'BrowseyBot-Verification/1.0' },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (resp.ok) {
        const text = await resp.text();
        verified = text.trim().includes(`browsey-site-verification: ${code}`);
        console.log(`[VERIFY] HTML file check for ${fileUrl}: ${verified}`);
      } else {
        console.log(`[VERIFY] HTML file returned status ${resp.status} for ${fileUrl}`);
      }
    } catch (err) {
      console.log(`[VERIFY] HTML file fetch failed for ${cleanDomain}: ${err.message}`);
    }
    if (!verified) {
      errorMsg = `HTML verification file not found at https://${cleanDomain}/${code}.html. Please upload a file named "${code}.html" containing "browsey-site-verification: ${code}" to your site root.`;
    }
  }

  console.log(`[VERIFY] Final result for ${cleanDomain}: verified=${verified}`);

  if (verified) {
    await db.update(websiteOwnership)
      .set({ status: 'verified', verifiedAt: new Date().toISOString() })
      .where(eq(websiteOwnership.id, claim.id));

    return c.json({ success: true, message: 'Ownership verified! You are now the official verified owner of this website.' });
  } else {
    return c.json({ error: errorMsg || 'Verification failed. Please set up the verification record and try again.' }, 400);
  }
});

export default app;
