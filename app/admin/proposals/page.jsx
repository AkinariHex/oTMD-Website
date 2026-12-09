import Proposals from '@/components/Admin/Proposals/Proposals';
import { getProposals } from '@/lib/proposals';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Proposals | o!TMD', description: 'Review tournaments proposed from the o!TMD app', robots: { index: false } };

// The admin check lives in app/admin/layout.jsx.
export default async function AdminProposals() {
  let proposals = null;
  try {
    proposals = await getProposals();
  } catch {
    console.error('Proposal list failed');
  }

  return <Proposals proposals={proposals} />;
}
