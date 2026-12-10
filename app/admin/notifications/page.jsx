import Announcement from '@/components/Admin/Announcement/Announcement';

export const metadata = { title: 'Notifications | o!TMD', description: 'Send notifications to o!TMD app users', robots: { index: false } };

// The admin check lives in app/admin/layout.jsx.
export default function AdminNotifications() {
  return <Announcement />;
}
