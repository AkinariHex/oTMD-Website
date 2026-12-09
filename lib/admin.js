import { supabaseAdmin } from '@/config/supabaseClient';

export const PROPOSAL_WEBHOOK = 'proposal_webhook';
const DISCORD_WEBHOOK = /^https:\/\/(?:ptb\.|canary\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;
const WEBHOOK_TIMEOUT_MS = 5000;

// Admins are listed by osu! ID in ADMIN_OSU_IDS (comma-separated), so access never depends on the database.
export function isAdmin(osuId) {
  const admins = (process.env.ADMIN_OSU_IDS ?? '').split(',').map((id) => id.trim()).filter(Boolean);
  return osuId != null && admins.includes(String(osuId));
}

export const isDiscordWebhook = (url) => DISCORD_WEBHOOK.test(url);

export async function getAdminSetting(key) {
  const { data, error } = await supabaseAdmin.from('admin_settings').select('value').eq('key', key).maybeSingle();
  if (error) throw error;
  return data?.value ?? '';
}

export async function setAdminSetting(key, value) {
  const { error } = value
    ? await supabaseAdmin.from('admin_settings').upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: 'key' })
    : await supabaseAdmin.from('admin_settings').delete().eq('key', key);
  if (error) throw error;
}

// Who proposed it sits on top, the tournament is the headline and links to its page when one was given.
export function proposalEmbed({ acronym, name, link }, { id, username }, test = false) {
  const profile = `https://osu.ppy.sh/users/${id}`;
  const fields = [{ name: 'Acronym', value: `\`${acronym}\``, inline: true }];
  if (link) fields.push({ name: 'Link', value: `[${new URL(link).hostname}](${link})`, inline: true });

  return {
    author: { name: `${username || `osu! user ${id}`} proposed a tournament`, url: profile, icon_url: `https://a.ppy.sh/${id}` },
    title: test ? `[Test] ${name}` : name,
    ...(link && { url: link }),
    color: 0x00ffff,
    fields,
    footer: { text: 'o!TMD tournament proposal' },
    timestamp: new Date().toISOString(),
  };
}

// Returns false when no webhook is set or Discord refuses it; a proposal is saved either way.
export async function notifyProposal(proposal, user, test = false) {
  const webhook = await getAdminSetting(PROPOSAL_WEBHOOK);
  if (!isDiscordWebhook(webhook)) return false;

  const response = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS),
    body: JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [proposalEmbed(proposal, user, test)] }),
  }).catch(() => null);
  return Boolean(response?.ok);
}
