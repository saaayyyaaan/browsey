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
    const res = await fetch(`${apiUrl}/api/websites?limit=1000`, { cache: 'no-store' });
    if (res.ok) {
      const sites = await res.json();
      websiteRoutes = (Array.isArray(sites) ? sites : []).map((site) => ({
        url: `${baseUrl}/website/${site.slug}`,
        lastModified: site.updatedAt || new Date(),
        changeFrequency: 'daily',
        priority: 0.9,
      }));
    }
  } catch (e) {}

  let collectionRoutes = [];
  try {
    const res = await fetch(`${apiUrl}/api/collections`, { cache: 'no-store' });
    if (res.ok) {
      const collections = await res.json();
      collectionRoutes = (Array.isArray(collections) ? collections : []).map((col) => ({
        url: `${baseUrl}/collections/${col.id}`,
        lastModified: col.updatedAt || new Date(),
        changeFrequency: 'weekly',
        priority: 0.8,
      }));
    }
  } catch (e) {}

  return [...staticRoutes, ...websiteRoutes, ...collectionRoutes];
}
