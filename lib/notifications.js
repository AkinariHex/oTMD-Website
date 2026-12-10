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

export const ANNOUNCEMENT_KINDS = ['announcement_info', 'announcement_action', 'announcement_update'];
const PAGE = 1000;

async function allIds(table, column) {
  const ids = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabaseAdmin.from(table).select(column).range(from, from + PAGE - 1);
    if (error) throw error;
    ids.push(...data.map((row) => row[column]));
    if (data.length < PAGE) return ids;
  }
}

// Everyone means whoever has app settings or has signed in on the site, at the moment it is sent.
export async function sendAnnouncement({ kind, title, body, link }, userIds = null) {
  await supabaseAdmin.from('app_notifications').delete().lt('created_at', expiryCutoff());

  const recipients = userIds ?? [...(await allIds('app_settings', 'osu_user_id')), ...(await allIds('users', 'ID'))];
  const payload = { title, body, ...(link && { link }) };
  const rows = [...new Set(recipients.map(Number))].filter((id) => Number.isSafeInteger(id) && id > 0).map((osu_user_id) => ({ osu_user_id, kind, payload }));

  for (let from = 0; from < rows.length; from += PAGE) {
    const { error } = await supabaseAdmin.from('app_notifications').insert(rows.slice(from, from + PAGE));
    if (error) throw error;
  }
  return rows.length;
}
