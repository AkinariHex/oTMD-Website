import { supabaseAdmin } from '@/config/supabaseClient';

export const TOURNAMENT_ADDED = 'tournament_added';
const KEEP_DAYS = 30;

export const expiryCutoff = (now = Date.now()) => new Date(now - KEEP_DAYS * 86_400_000).toISOString();

// Everyone who proposed this acronym gets a notification; anything older than 30 days is cleared on the way.
export async function notifyProposers({ acronym, name }) {
  await supabaseAdmin.from('app_notifications').delete().lt('created_at', expiryCutoff());

  const { data: proposers, error } = await supabaseAdmin
    .from('tournament_proposals')
    .select('osu_user_id')
    .ilike('acronym', acronym.replace(/[\\%_]/g, '\\$&'));
  if (error) throw error;
  if (!proposers.length) return 0;

  const rows = [...new Set(proposers.map(({ osu_user_id }) => osu_user_id))].map((osu_user_id) => ({
    osu_user_id,
    kind: TOURNAMENT_ADDED,
    payload: { acronym, name },
  }));
  const { error: insertError } = await supabaseAdmin.from('app_notifications').insert(rows);
  if (insertError) throw insertError;
  return rows.length;
}
