import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import AdminNav from '@/components/Admin/AdminNav/AdminNav';
import styles from '@/components/Panel/Panel.module.css';
import { isAdmin } from '@/lib/admin';
import { getProposals } from '@/lib/proposals';
import { getServerSession } from 'next-auth/next';
import { notFound } from 'next/navigation';

// Anyone who is not an admin gets a plain 404 on every admin page, so the section does not reveal it exists.
export default async function AdminLayout({ children }) {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session?.id)) notFound();

  const waiting = await getProposals()
    .then((proposals) => proposals.filter((proposal) => !proposal.listed).length)
    .catch(() => null);

  return (
    <main className={styles.page}>
      <AdminNav waiting={waiting} />
      {children}
    </main>
  );
}
