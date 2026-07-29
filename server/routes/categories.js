import { Hono } from 'hono';
import * as dal from '../dal/categories.js';

const app = new Hono();

// GET /api/categories
app.get('/', async (c) => {
  const data = await dal.getAllCategories();
  return c.json({ data });
});

// GET /api/categories/:slug
app.get('/:slug', async (c) => {
  const cat = await dal.getCategoryBySlug(c.req.param('slug'));
  if (!cat) return c.json({ error: 'Category not found' }, 404);
  return c.json({ data: cat });
});

export default app;
