import CollectionDetailPage from '../../../src/views/CollectionDetailPage';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const id = resolved?.id || '';
  let title = 'Curated Collection';
  let description = 'Hand-picked websites collection on Browsey.';

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${apiUrl}/api/collections/${id}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (data?.collection) {
        title = `${data.collection.title} — Collection`;
        if (data.collection.description) {
          description = data.collection.description;
        }
      }
    }
  } catch (e) {}

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'article',
    },
  };
}

export default function Page() {
  return <CollectionDetailPage />;
}
