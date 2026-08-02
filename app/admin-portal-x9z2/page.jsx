import AdminPortalPage from '../../src/views/AdminPortalPage';

export const metadata = {
  title: 'Admin Portal — Browsey',
  description: 'Restricted administrative gateway for Browsey.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return <AdminPortalPage />;
}
