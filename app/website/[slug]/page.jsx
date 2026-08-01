import WebsiteProfilePage from '../../../src/views/WebsiteProfilePage';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const slug = resolvedParams?.slug || '';
  let title = `${slug} — Website Profile`;
  let description = `Explore features, reviews, screenshots, and details for ${slug} on Browsey.`;
  let ogImage = null;

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${apiUrl}/api/websites/${slug}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.site) {
        title = `${data.site.title} — Reviews, Pricing & Alternatives`;
        description = data.site.description || data.site.tagline || description;
        ogImage = data.site.coverImage || data.site.screenshotUrl || data.site.imageUrl;
      }
    }
  } catch (e) {}

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: ogImage ? [{ url: ogImage }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

export default function Page() {
  return <WebsiteProfilePage />;
}
