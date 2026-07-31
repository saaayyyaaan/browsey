import AccountSettingsPage from '../../../src/views/AccountSettingsPage';

export const metadata = {
  title: 'Account Settings',
  description: 'Manage email address, password, passkeys, two-factor authentication, and account security.',
};

export default function Page() {
  return <AccountSettingsPage />;
}
