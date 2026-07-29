import { Hono } from 'hono';
import { authMiddleware } from './auth.js';
import { uploadToR2 } from '../services/r2.js';

const app = new Hono();

// Allowed image mime types
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB limit

/**
 * POST /api/upload
 * Requires Auth. Accepts multipart/form-data with "file" and optional "folder" (e.g. avatars, banners, screenshots)
 */
app.post('/', authMiddleware, async (c) => {
  try {
    const body = await c.req.parseBody();
    const file = body['file'];
    const folder = (body['folder'] || 'uploads').replace(/[^a-z0-9_-]/gi, '');

    if (!file || !(file instanceof File)) {
      return c.json({ error: 'No image file provided' }, 400);
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Only JPG, PNG, WebP, GIF, and SVG images are supported.' }, 400);
    }

    if (folder === 'avatars' && file.size > 5 * 1024 * 1024) {
      return c.json({ error: 'Profile picture must be smaller than 5MB.' }, 400);
    }

    if (folder === 'banners' && file.size > 10 * 1024 * 1024) {
      return c.json({ error: 'Banner image must be smaller than 10MB.' }, 400);
    }

    if (file.size > MAX_FILE_SIZE) {
      return c.json({ error: 'File size exceeds 10MB limit.' }, 400);
    }

    // Get arrayBuffer from uploaded File
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Determine extension
    const extParts = file.name.split('.');
    const ext = extParts.length > 1 ? extParts.pop().toLowerCase() : 'jpg';
    
    // Generate clean filename
    const user = c.get('user');
    const randomId = crypto.randomUUID().slice(0, 8);
    const filename = `${folder}/${user.id}_${Date.now()}_${randomId}.${ext}`;

    // Upload to R2
    const publicUrl = await uploadToR2(buffer, filename, file.type);

    return c.json({
      success: true,
      url: publicUrl,
      filename,
      size: file.size,
      type: file.type,
    });
  } catch (err) {
    console.error('Upload error:', err);
    return c.json({ error: err.message || 'Failed to upload image' }, 500);
  }
});

export default app;
