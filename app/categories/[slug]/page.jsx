import CategoryDetailPage from '../../../src/views/CategoryDetailPage';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const slug = resolved?.slug || 'category';
  const formatted = slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, ' ');
  return {
    title: `${formatted} Websites & Tools`,
    description: `Discover top curated websites and web applications in ${formatted}.`,
  };
}

export default function Page() {
  return <CategoryDetailPage />;
}
