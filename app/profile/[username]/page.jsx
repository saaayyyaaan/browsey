import ProfilePage from '../../../src/views/ProfilePage';

export async function generateMetadata({ params }) {
  const resolved = await params;
  const username = resolved?.username || 'User';
  let displayName = username;
  let avatarUrl = null;
  let bio = '';

  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
    const res = await fetch(`${apiUrl}/api/users/${username}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const user = data?.user || data?.data;
      if (user) {
        displayName = user.displayName || user.username || username;
        avatarUrl = user.avatarUrl;
        bio = user.bio || '';
      }
    }
  } catch (e) {}

  const firstName = (displayName.trim().split(' ')[0]) || username;
  const title = `${firstName} (@${username}) — Profile & Collections`;
  const description = bio ? `${firstName}'s profile on Browsey: ${bio}` : `Discover ${firstName}'s hand-curated website collections, favorite web tools, and design inspiration on Browsey.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'profile',
      username: username,
      images: avatarUrl ? [{ url: avatarUrl }] : [],
    },
    twitter: {
      card: 'summary',
      title,
      description,
      images: avatarUrl ? [avatarUrl] : [],
    },
  };
}

export default function Page() {
  return <ProfilePage />;
}
