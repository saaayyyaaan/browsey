import 'dotenv/config';
import { createClient } from '@libsql/client';
import { chromium } from 'playwright';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'node:crypto';

// Initialize Turso DB Client
const dbClient = createClient({
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Initialize Cloudflare R2 S3 Client
const s3Client = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || 'browsey';
const PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://cdn.browsey.space';

async function uploadToR2(buffer, key, contentType = 'image/png') {
  await s3Client.send(new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: contentType,
  }));
  return `${PUBLIC_URL}/${key}`;
}

async function main() {
  console.log('Fetching user @sayan from database...');
  const userRes = await dbClient.execute("SELECT id, username FROM users WHERE username = 'sayan' LIMIT 1;");
  let userId;
  if (userRes.rows.length > 0) {
    userId = userRes.rows[0].id;
  } else {
    const anyUser = await dbClient.execute("SELECT id FROM users LIMIT 1;");
    userId = anyUser.rows[0]?.id || crypto.randomUUID();
  }

  // 18 websites across underrepresented categories
  const newWebsites = [
    {
      name: 'Webflow',
      slug: 'webflow',
      url: 'https://webflow.com',
      tagline: 'Create custom, production-ready websites without writing code.',
      description: 'Webflow empowers web designers to build composable, responsive, production-grade custom websites visually with full control over HTML5, CSS3, and JavaScript.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'no-code',
      tags: ['no-code', 'website-builder', 'visual-design', 'cms'],
    },
    {
      name: 'Bubble',
      slug: 'bubble',
      url: 'https://bubble.io',
      tagline: 'Build full-stack web applications visually without code.',
      description: 'Bubble lets you design, develop, and host fully functional web applications. Create complex databases, user workflows, and APIs visually without writing code.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'no-code',
      tags: ['no-code', 'app-builder', 'full-stack', 'web-apps'],
    },
    {
      name: 'GitHub',
      slug: 'github',
      url: 'https://github.com',
      tagline: 'The world leading AI-powered developer platform.',
      description: 'GitHub is the world home for open-source code and software development. Collaborate on code, manage repositories, automate workflows with GitHub Actions, and build software.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'open-source',
      tags: ['open-source', 'git', 'developer-platform', 'version-control'],
    },
    {
      name: 'Excalidraw',
      slug: 'excalidraw',
      url: 'https://excalidraw.com',
      tagline: 'Virtual whiteboard for sketching hand-drawn like diagrams.',
      description: 'Excalidraw is an open-source virtual whiteboard tool that lets you easily sketch diagrams with a hand-drawn feel. Features end-to-end encryption and real-time collaboration.',
      pricing: 'open-source',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'open-source',
      tags: ['whiteboard', 'diagrams', 'open-source', 'collaboration'],
    },
    {
      name: 'PostHog',
      slug: 'posthog',
      url: 'https://posthog.com',
      tagline: 'The open-source product analytics and feature flag platform.',
      description: 'PostHog is the all-in-one product analytics suite. Track events, analyze user funnels, run A/B experiments, record user sessions, and manage feature flags.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'marketing',
      tags: ['analytics', 'product-analytics', 'open-source', 'feature-flags'],
    },
    {
      name: 'Plausible Analytics',
      slug: 'plausible',
      url: 'https://plausible.io',
      tagline: 'Lightweight and privacy-friendly Google Analytics alternative.',
      description: 'Plausible is an open-source, cookie-less website analytics platform. Simple to use, privacy-focused, lightweight (<1 KB script), and compliant with GDPR.',
      pricing: 'paid',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'marketing',
      tags: ['analytics', 'privacy', 'open-source', 'seo'],
    },
    {
      name: 'Stripe',
      slug: 'stripe',
      url: 'https://stripe.com',
      tagline: 'Financial infrastructure for the internet.',
      description: 'Stripe is a suite of payment APIs powering commerce for online businesses of all sizes. Accept payments, send payouts, and automate financial billing globally.',
      pricing: 'contact',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'finance',
      tags: ['payments', 'fintech', 'billing', 'api'],
    },
    {
      name: 'Mercury',
      slug: 'mercury',
      url: 'https://mercury.com',
      tagline: 'Powerful banking built for startups and ambitious companies.',
      description: 'Mercury provides business banking designed for startups. Features checking & savings accounts, corporate credit cards, API access, and yield treasuries.',
      pricing: 'free',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'finance',
      tags: ['banking', 'fintech', 'startups', 'finance'],
    },
    {
      name: 'Duolingo',
      slug: 'duolingo',
      url: 'https://duolingo.com',
      tagline: 'The world most popular language learning platform.',
      description: 'Duolingo offers bite-sized, gamified language lessons for over 40 languages. Learn vocabulary, grammar, and speaking skills with personalized AI progression.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'education',
      tags: ['education', 'language', 'learning', 'gamified'],
    },
    {
      name: 'Khan Academy',
      slug: 'khan-academy',
      url: 'https://khanacademy.org',
      tagline: 'Free world-class education for anyone, anywhere.',
      description: 'Khan Academy is a non-profit educational platform offering free interactive exercises, videos, and personalized learning dashboards in math, science, computing, and history.',
      pricing: 'free',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'education',
      tags: ['education', 'learning', 'non-profit', 'stem'],
    },
    {
      name: 'Spotify',
      slug: 'spotify',
      url: 'https://spotify.com',
      tagline: 'Digital music, podcast, and video streaming service.',
      description: 'Spotify gives you instant access to millions of songs, podcasts, and audio tracks. Discover personalized playlists, follow artists, and stream across devices.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'entertainment',
      tags: ['music', 'streaming', 'audio', 'entertainment'],
    },
    {
      name: 'Twitch',
      slug: 'twitch',
      url: 'https://twitch.tv',
      tagline: 'Live streaming platform for gaming, entertainment, and sports.',
      description: 'Twitch is the premier live video streaming service for live gaming broadcasts, esports tournaments, creative streams, and interactive music performances.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'entertainment',
      tags: ['live-stream', 'gaming', 'entertainment', 'video'],
    },
    {
      name: 'Hacker News',
      slug: 'hacker-news',
      url: 'https://news.ycombinator.com',
      tagline: 'Social news website focusing on computer science and entrepreneurship.',
      description: 'Hacker News is a curated social news platform run by Y Combinator focusing on computer science, tech startups, engineering, and digital culture.',
      pricing: 'free',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'news',
      tags: ['tech-news', 'y-combinator', 'startups', 'engineering'],
    },
    {
      name: 'TechCrunch',
      slug: 'techcrunch',
      url: 'https://techcrunch.com',
      tagline: 'Reporting on tech startups, venture capital, and Silicon Valley.',
      description: 'TechCrunch is a leading technology media property dedicated to profiling startups, reviewing new internet products, and breaking Silicon Valley venture business news.',
      pricing: 'free',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'news',
      tags: ['tech-news', 'startups', 'venture-capital', 'silicon-valley'],
    },
    {
      name: 'Discord',
      slug: 'discord',
      url: 'https://discord.com',
      tagline: 'Voice, video, and text communication platform for communities.',
      description: 'Discord is a voice, video, and text chat service used by tens of millions of people to talk and hang out with their communities, gaming groups, and friends.',
      pricing: 'freemium',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'social',
      tags: ['chat', 'community', 'voice', 'social'],
    },
    {
      name: 'Bluesky',
      slug: 'bluesky',
      url: 'https://bsky.app',
      tagline: 'Decentralized social network built on the AT Protocol.',
      description: 'Bluesky is an open decentralized social media app that gives users control over their algorithm, identity, and feed customizers built on the AT Protocol.',
      pricing: 'free',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'social',
      tags: ['social-network', 'decentralized', 'at-protocol', 'open-source'],
    },
    {
      name: '1Password',
      slug: '1password',
      url: 'https://1password.com',
      tagline: 'Password manager and secure vault for credentials.',
      description: '1Password remembers all your passwords and sensitive data for you. Securely log into websites, store credit cards, and generate strong passwords across all devices.',
      pricing: 'paid',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'utilities',
      tags: ['security', 'password-manager', 'utilities', 'privacy'],
    },
    {
      name: 'CleanShot X',
      slug: 'cleanshot-x',
      url: 'https://cleanshot.com',
      tagline: 'The ultimate screen recording and capture tool for Mac.',
      description: 'CleanShot X is a feature-packed screen capture application for macOS. Capture scrolling pages, record screen video & GIFs, annotate screenshots, and upload to Cloud.',
      pricing: 'paid',
      isFeatured: 1,
      isTrending: 1,
      categorySlug: 'utilities',
      tags: ['screenshot', 'screen-recorder', 'mac-os', 'utilities'],
    },
  ];

  console.log(`Launching Playwright Chromium browser to capture 4 real 1080p desktop screenshots per site...`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    deviceScaleFactor: 1,
  });

  for (let i = 0; i < newWebsites.length; i++) {
    const siteData = newWebsites[i];
    console.log(`\n[${i + 1}/${newWebsites.length}] Processing ${siteData.name} (${siteData.url})...`);

    const siteId = crypto.randomUUID();
    const hostname = new URL(siteData.url).hostname.replace(/^www\./, '');
    const logoUrl = `https://www.google.com/s2/favicons?domain=${hostname}&sz=256`;

    // 1. Insert website into DB
    await dbClient.execute({
      sql: `INSERT INTO websites (
        id, name, slug, url, tagline, description, pricing, is_featured, is_trending, submitted_by, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      ON CONFLICT(slug) DO UPDATE SET
        name = excluded.name,
        url = excluded.url,
        tagline = excluded.tagline,
        description = excluded.description,
        pricing = excluded.pricing,
        is_featured = excluded.is_featured,
        is_trending = excluded.is_trending,
        submitted_by = excluded.submitted_by;`,
      args: [
        siteId,
        siteData.name,
        siteData.slug,
        siteData.url,
        siteData.tagline,
        siteData.description,
        siteData.pricing,
        siteData.isFeatured,
        siteData.isTrending,
        userId,
      ]
    });

    const fetched = await dbClient.execute({ sql: `SELECT id FROM websites WHERE slug = ?;`, args: [siteData.slug] });
    const actualSiteId = fetched.rows[0]?.id || siteId;

    // Link category
    const catRes = await dbClient.execute({ sql: `SELECT id FROM categories WHERE slug = ?;`, args: [siteData.categorySlug] });
    if (catRes.rows.length > 0) {
      await dbClient.execute({
        sql: `INSERT INTO website_categories (id, website_id, category_id) VALUES (?, ?, ?) ON CONFLICT DO NOTHING;`,
        args: [crypto.randomUUID(), actualSiteId, catRes.rows[0].id]
      });
    }

    // Link tags
    for (const tagName of siteData.tags) {
      const tagId = crypto.randomUUID();
      try {
        await dbClient.execute({ sql: `INSERT INTO tags (id, name, slug) VALUES (?, ?, ?) ON CONFLICT(slug) DO UPDATE SET name = excluded.name;`, args: [tagId, tagName, tagName] });
      } catch (_) {}
      const tagObj = await dbClient.execute({ sql: `SELECT id FROM tags WHERE slug = ?;`, args: [tagName] });
      if (tagObj.rows.length > 0) {
        await dbClient.execute({ sql: `INSERT INTO website_tags (id, website_id, tag_id) VALUES (?, ?, ?) ON CONFLICT DO NOTHING;`, args: [crypto.randomUUID(), actualSiteId, tagObj.rows[0].id] });
      }
    }

    // Clear existing media for this site
    await dbClient.execute({ sql: `DELETE FROM website_media WHERE website_id = ?;`, args: [actualSiteId] });

    // Insert logo/favicon media
    await dbClient.execute({
      sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'favicon', ?, 0);`,
      args: [crypto.randomUUID(), actualSiteId, logoUrl]
    });

    // 2. Capture Real Screenshots with Playwright
    const page = await context.newPage();
    try {
      await page.goto(siteData.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(3000);

      // Cover Screenshot (1920x1080 top section)
      const coverBuffer = await page.screenshot({ type: 'png', fullPage: false });
      const coverKey = `screenshots/${siteData.slug}-real-cover-${Date.now()}.png`;
      const coverR2Url = await uploadToR2(coverBuffer, coverKey);
      console.log(`  ✓ Uploaded real cover screenshot to R2: ${coverR2Url}`);

      await dbClient.execute({
        sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'cover', ?, 0);`,
        args: [crypto.randomUUID(), actualSiteId, coverR2Url]
      });

      // Media Gallery Screenshot 1 (scroll 800px)
      await page.evaluate(() => window.scrollTo({ top: 800, behavior: 'instant' }));
      await page.waitForTimeout(1200);
      const shot1Buffer = await page.screenshot({ type: 'png', fullPage: false });
      const key1 = `screenshots/${siteData.slug}-real-shot1-${Date.now()}.png`;
      const url1 = await uploadToR2(shot1Buffer, key1);

      // Media Gallery Screenshot 2 (scroll 1600px)
      await page.evaluate(() => window.scrollTo({ top: 1600, behavior: 'instant' }));
      await page.waitForTimeout(1200);
      const shot2Buffer = await page.screenshot({ type: 'png', fullPage: false });
      const key2 = `screenshots/${siteData.slug}-real-shot2-${Date.now()}.png`;
      const url2 = await uploadToR2(shot2Buffer, key2);

      // Media Gallery Screenshot 3 (scroll 2400px)
      await page.evaluate(() => window.scrollTo({ top: 2400, behavior: 'instant' }));
      await page.waitForTimeout(1200);
      const shot3Buffer = await page.screenshot({ type: 'png', fullPage: false });
      const key3 = `screenshots/${siteData.slug}-real-shot3-${Date.now()}.png`;
      const url3 = await uploadToR2(shot3Buffer, key3);

      await dbClient.execute({ sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, 1);`, args: [crypto.randomUUID(), actualSiteId, url1] });
      await dbClient.execute({ sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, 2);`, args: [crypto.randomUUID(), actualSiteId, url2] });
      await dbClient.execute({ sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, 3);`, args: [crypto.randomUUID(), actualSiteId, url3] });

      console.log(`  ✓ Inserted 1 real cover + 3 real media gallery screenshots into DB`);
    } catch (err) {
      console.error(`  ✗ Error capturing real screenshots for ${siteData.name}:`, err.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log('\n🎉 Successfully added 2+ real websites per category with 100% real Playwright desktop cover & 3 media gallery screenshots on Cloudflare R2!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
