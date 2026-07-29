import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID || '07822c24451d00e23e8ffdb98dc291cb';
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME || 'browsey';
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL || 'https://cdn.browsey.space';

let s3Client = null;

function getS3Client() {
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accessKeyId || !secretAccessKey) {
    return null;
  }

  if (!s3Client) {
    s3Client = new S3Client({
      region: 'auto',
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: accessKeyId.trim(),
        secretAccessKey: secretAccessKey.trim(),
      },
    });
  }
  return s3Client;
}

/**
 * Upload a buffer or Uint8Array to Cloudflare R2 bucket
 * @param {Buffer|ArrayBuffer|Uint8Array} fileBuffer 
 * @param {string} filename e.g. "avatars/u_123.png" or "screenshots/site_456.jpg"
 * @param {string} contentType e.g. "image/png"
 * @returns {Promise<string>} Public URL of uploaded image (e.g. https://cdn.browsey.space/avatars/u_123.png)
 */
export async function uploadToR2(fileBuffer, filename, contentType = 'image/jpeg') {
  const client = getS3Client();
  if (!client) {
    throw new Error('Cloudflare R2 is missing S3 credentials (R2_ACCESS_KEY_ID and R2_SECRET_ACCESS_KEY in .env).');
  }

  const key = filename.replace(/^\/+/, '');

  const command = new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
    CacheControl: 'public, max-age=31536000', // 1 year CDN cache
  });

  await client.send(command);

  const baseUrl = R2_PUBLIC_URL.replace(/\/+$/, '');
  return `${baseUrl}/${key}`;
}

/**
 * Delete an object from Cloudflare R2
 * @param {string} keyOrUrl 
 */
export async function deleteFromR2(keyOrUrl) {
  const client = getS3Client();
  if (!client) return;

  let key = keyOrUrl;
  if (key.startsWith('http://') || key.startsWith('https://')) {
    try {
      const url = new URL(keyOrUrl);
      key = url.pathname.replace(/^\/+/, '');
    } catch {
      // Ignore
    }
  }

  const command = new DeleteObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: key,
  });

  await client.send(command);
}
