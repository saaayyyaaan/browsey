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
  console.log('Fetching all listed websites from Turso DB...');
  const res = await dbClient.execute("SELECT id, name, slug, url FROM websites WHERE deleted_at IS NULL;");
  const websites = res.rows;
  console.log(`Found ${websites.length} websites to capture real screenshots for.`);

  console.log('Launching Playwright Chromium browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    deviceScaleFactor: 1,
  });

  for (let i = 0; i < websites.length; i++) {
    const site = websites[i];
    console.log(`\n[${i + 1}/${websites.length}] Capturing real screenshot for ${site.name} (${site.url})...`);

    const page = await context.newPage();
    try {
      // Navigate to real website
      await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(3000); // Allow hero graphics/animations to render

      // Take main cover screenshot (1920x1080)
      const coverBuffer = await page.screenshot({ type: 'png', fullPage: false });
      const coverKey = `screenshots/${site.slug}-cover-${Date.now()}.png`;
      const coverR2Url = await uploadToR2(coverBuffer, coverKey);
      console.log(`  ✓ Uploaded real cover to R2: ${coverR2Url}`);

      // Scroll slightly and take gallery screenshot
      await page.evaluate(() => window.scrollBy(0, 600));
      await page.waitForTimeout(1000);
      const galleryBuffer = await page.screenshot({ type: 'png', fullPage: false });
      const galleryKey = `screenshots/${site.slug}-gallery-${Date.now()}.png`;
      const galleryR2Url = await uploadToR2(galleryBuffer, galleryKey);
      console.log(`  ✓ Uploaded real gallery screenshot to R2: ${galleryR2Url}`);

      // Delete old cover and screenshot media from DB
      await dbClient.execute({
        sql: `DELETE FROM website_media WHERE website_id = ? AND media_type IN ('cover', 'screenshot');`,
        args: [site.id]
      });

      // Insert real cover media
      await dbClient.execute({
        sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'cover', ?, 0);`,
        args: [crypto.randomUUID(), site.id, coverR2Url]
      });

      // Insert real gallery screenshot media
      await dbClient.execute({
        sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, 0);`,
        args: [crypto.randomUUID(), site.id, galleryR2Url]
      });

      console.log(`  ✓ Successfully updated media for ${site.name} in DB`);
    } catch (err) {
      console.error(`  ✗ Error capturing screenshot for ${site.name}:`, err.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log('\n🎉 Real website screenshot capture & Cloudflare R2 upload completed for all websites!');
}

main().catch(err => {
  console.error('Fatal screenshot error:', err);
  process.exit(1);
});
