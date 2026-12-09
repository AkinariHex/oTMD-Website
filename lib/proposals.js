import { supabaseAdmin } from '@/config/supabaseClient';
import { getUsernames } from '@/lib/osuUsers';
import { cache } from 'react';

// Proposals are unique per user and acronym, so one entry per acronym collects every user who asked for it.
// Cached per request: the admin layout and page both read it.
export const getProposals = cache(async () => {
  const [proposals, tournaments] = await Promise.all([
    supabaseAdmin.from('tournament_proposals').select('id, osu_user_id, acronym, name, link, created_at').order('created_at', { ascending: false }),
    supabaseAdmin.from(process.env.NEXT_PUBLIC_DB_TOURNAMENTS).select('acronym').eq('isActive', true),
  ]);
  if (proposals.error) throw proposals.error;
  if (tournaments.error) throw tournaments.error;

  const usernames = await getUsernames(proposals.data.map(({ osu_user_id }) => osu_user_id));
  const listed = new Set(tournaments.data.map(({ acronym }) => acronym.toLowerCase()));
  const groups = new Map();
  for (const row of proposals.data) {
    const key = row.acronym.toLowerCase();
    const group = groups.get(key);
    const proposer = { id: row.id, osuId: row.osu_user_id, username: usernames.get(String(row.osu_user_id)) ?? null, name: row.name, link: row.link, createdAt: row.created_at };
    if (group) {
      group.proposers.push(proposer);
      group.link ??= row.link;
    } else {
      groups.set(key, {
        acronym: row.acronym,
        name: row.name,
        link: row.link,
        lastProposedAt: row.created_at,
        listed: listed.has(key),
        proposers: [proposer],
      });
    }
  }
  return [...groups.values()].sort((a, b) => b.proposers.length - a.proposers.length || b.lastProposedAt.localeCompare(a.lastProposedAt));
});
