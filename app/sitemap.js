export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function sitemap() {
  const baseUrl = 'https://browsey.space';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

  const staticRoutes = [
    '',
    '/explore',
    '/categories',
    '/collections',
    '/trending',
    '/submit',
    '/advertise',
    '/blog',
    '/privacy',
    '/terms',
    '/support',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'daily',
    priority: route === '' ? 1.0 : 0.8,
  }));

  let websiteRoutes = [];
  try {
    const res = await fetch(`${apiUrl}/api/websites?limit=5000`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const sites = json?.data || (Array.isArray(json) ? json : []);
      websiteRoutes = sites.map((site) => ({
        url: `${baseUrl}/website/${site.slug}`,
        lastModified: site.updatedAt ? new Date(site.updatedAt) : new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      }));
    }
  } catch (e) {}

  let collectionRoutes = [];
  try {
    const res = await fetch(`${apiUrl}/api/collections?limit=5000`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const collections = json?.data || (Array.isArray(json) ? json : []);
      collectionRoutes = collections.map((col) => ({
        url: `${baseUrl}/collections/${col.id}`,
        lastModified: col.updatedAt ? new Date(col.updatedAt) : new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      }));
    }
  } catch (e) {}

  let categoryRoutes = [];
  try {
    const res = await fetch(`${apiUrl}/api/categories`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const categories = json?.data || (Array.isArray(json) ? json : []);
      categoryRoutes = categories.map((cat) => ({
        url: `${baseUrl}/categories/${cat.slug}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      }));
    }
  } catch (e) {}

  let userRoutes = [];
  try {
    const res = await fetch(`${apiUrl}/api/users?limit=5000`, { cache: 'no-store' });
    if (res.ok) {
      const json = await res.json();
      const users = json?.data || (Array.isArray(json) ? json : []);
      userRoutes = users.map((u) => ({
        url: `${baseUrl}/profile/${u.username}`,
        lastModified: new Date(),
        changeFrequency: 'weekly',
        priority: 0.6,
      }));
    }
  } catch (e) {}

  return [...staticRoutes, ...websiteRoutes, ...collectionRoutes, ...categoryRoutes, ...userRoutes];
}
