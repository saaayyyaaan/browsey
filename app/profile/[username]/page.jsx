import ProfilePage from '../../../src/views/ProfilePage';

export async function generateMetadata({ params }) {
  const username = params?.username || 'User';
  return {
    title: `${username} — Profile`,
    description: `View ${username}'s curated website collections, bookmarks, and submissions on Browsey.`,
  };
}

export default function Page() {
  return <ProfilePage />;
}
