import { supabaseAdmin } from '@/config/supabaseClient';
import { expiryCutoff } from '@/lib/notifications';
import { clientIp, consumeRateLimit, readJsonBody } from '@/lib/osuOAuthBroker';
import { bearerToken, osuUserId } from '@/lib/osuIdentity';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const MAX_IDS = 50;
const reply = (status, body, headers = {}) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });

// The account always comes from the osu! token, so an app only ever sees and changes its own notifications.
async function authenticate(request, bucket) {
  const now = Date.now();
  const retryAfter = consumeRateLimit(`${bucket}:${clientIp(request)}`, now);
  if (retryAfter) return { response: reply(429, { error: 'rate_limited' }, { 'Retry-After': String(retryAfter) }) };
  try {
    const userId = await osuUserId(bearerToken(request), now);
    return userId ? { userId } : { response: reply(401, { error: 'invalid_token' }) };
  } catch {
    return { response: reply(502, { error: 'upstream_unavailable' }) };
  }
}

// The last 30 days, newest first, read or not.
export async function GET(request) {
  const { userId, response } = await authenticate(request, 'notifications-ip');
  if (response) return response;

  try {
    const { data, error } = await supabaseAdmin
      .from('app_notifications')
      .select('id, kind, payload, created_at, read_at')
      .eq('osu_user_id', userId)
      .gte('created_at', expiryCutoff())
      .order('created_at', { ascending: false })
      .limit(MAX_IDS);
    if (error) throw error;
    return reply(200, {
      notifications: data.map(({ id, kind, payload, created_at, read_at }) => ({
        id,
        kind,
        acronym: String(payload?.acronym ?? ''),
        name: String(payload?.name ?? ''),
        title: String(payload?.title ?? ''),
        body: String(payload?.body ?? ''),
        link: String(payload?.link ?? ''),
        createdAt: created_at,
        readAt: read_at,
      })),
    });
  } catch {
    console.error('Notification read failed');
    return reply(500, { error: 'Internal server error' });
  }
}

// Marks notifications as read; ones already read keep their first read time.
export async function PATCH(request) {
  const { userId, response } = await authenticate(request, 'notifications-read-ip');
  if (response) return response;

  const ids = (await readJsonBody(request))?.ids;
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_IDS || !ids.every((id) => Number.isSafeInteger(id) && id > 0)) {
    return reply(400, { error: 'invalid_ids' });
  }

  try {
    const { error } = await supabaseAdmin
      .from('app_notifications')
      .update({ read_at: new Date().toISOString() })
      .eq('osu_user_id', userId)
      .in('id', ids)
      .is('read_at', null);
    if (error) throw error;
    return reply(200, { message: 'read' });
  } catch {
    console.error('Notification update failed');
    return reply(500, { error: 'Internal server error' });
  }
}
