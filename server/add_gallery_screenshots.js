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
  console.log('Fetching websites from Turso DB to add extra gallery screenshots...');
  const res = await dbClient.execute("SELECT id, name, slug, url FROM websites WHERE deleted_at IS NULL;");
  const websites = res.rows;
  console.log(`Found ${websites.length} websites.`);

  console.log('Launching Playwright Chromium browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36',
    deviceScaleFactor: 1,
  });

  for (let i = 0; i < websites.length; i++) {
    const site = websites[i];
    console.log(`\n[${i + 1}/${websites.length}] Capturing additional gallery screenshots for ${site.name} (${site.url})...`);

    const page = await context.newPage();
    try {
      await page.goto(site.url, { waitUntil: 'domcontentloaded', timeout: 25000 });
      await page.waitForTimeout(3000);

      // Section 1: Scroll down ~1000px
      await page.evaluate(() => window.scrollTo({ top: 1000, behavior: 'instant' }));
      await page.waitForTimeout(1500);
      const shot1Buffer = await page.screenshot({ type: 'png', fullPage: false });
      const key1 = `screenshots/${site.slug}-media-shot1-${Date.now()}.png`;
      const url1 = await uploadToR2(shot1Buffer, key1);
      console.log(`  ✓ Uploaded gallery shot 1 to R2: ${url1}`);

      // Section 2: Scroll down ~2000px
      await page.evaluate(() => window.scrollTo({ top: 2000, behavior: 'instant' }));
      await page.waitForTimeout(1500);
      const shot2Buffer = await page.screenshot({ type: 'png', fullPage: false });
      const key2 = `screenshots/${site.slug}-media-shot2-${Date.now()}.png`;
      const url2 = await uploadToR2(shot2Buffer, key2);
      console.log(`  ✓ Uploaded gallery shot 2 to R2: ${url2}`);

      // Insert both new real gallery screenshots into website_media (leaving cover & favicon untouched)
      await dbClient.execute({
        sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, 1);`,
        args: [crypto.randomUUID(), site.id, url1]
      });

      await dbClient.execute({
        sql: `INSERT INTO website_media (id, website_id, media_type, url, sort_order) VALUES (?, ?, 'screenshot', ?, 2);`,
        args: [crypto.randomUUID(), site.id, url2]
      });

      console.log(`  ✓ Added 2 new real gallery screenshots for ${site.name} in DB`);
    } catch (err) {
      console.error(`  ✗ Error capturing additional screenshots for ${site.name}:`, err.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  console.log('\n🎉 Successfully added 2-3 real gallery screenshots for all websites!');
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
