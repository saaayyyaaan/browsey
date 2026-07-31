export default function robots() {
  const baseUrl = 'https://browsey.space';
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/settings/', '/reset-password'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
