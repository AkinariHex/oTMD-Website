import Donations from '@/components/Admin/Donations/Donations';
import ProposalWebhook from '@/components/Admin/ProposalWebhook/ProposalWebhook';
import { supabaseAdmin } from '@/config/supabaseClient';
import { PROPOSAL_WEBHOOK, getAdminSetting } from '@/lib/admin';
import { getUsernames } from '@/lib/osuUsers';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin | o!TMD', description: 'Site administration', robots: { index: false } };

// The admin check lives in app/admin/layout.jsx.
export default async function Admin() {
  const [webhook, supporters, donations] = await Promise.all([
    getAdminSetting(PROPOSAL_WEBHOOK),
    supabaseAdmin.from('supporters').select('*').order('total', { ascending: false }),
    supabaseAdmin.from('donations').select('id, osu_user_id, amount, donated_at, note').order('donated_at', { ascending: false }).order('id', { ascending: false }).limit(50),
  ]);
  const ids = [...(supporters.data ?? []), ...(donations.data ?? [])].map(({ osu_user_id }) => osu_user_id);
  const usernames = Object.fromEntries(await getUsernames(ids));

  return (
    <>
      <Donations supporters={supporters.data ?? []} donations={donations.data ?? []} usernames={usernames} />
      <ProposalWebhook initialWebhook={webhook} />
    </>
  );
}
