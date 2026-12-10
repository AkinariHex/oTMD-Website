import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { isAdmin } from '@/lib/admin';
import { ANNOUNCEMENT_KINDS, sendAnnouncement } from '@/lib/notifications';
import { readJsonBody } from '@/lib/osuOAuthBroker';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const MAX_TITLE = 80;
const MAX_BODY = 500;
const MAX_USERS = 500;
const reply = (status, body) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
const text = (value, max) => (typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max ? value.trim() : null);

function httpsLink(value) {
  if (!value) return '';
  try {
    return new URL(value).protocol === 'https:' ? value : null;
  } catch {
    return null;
  }
}

// readJsonBody only accepts application/json, which a cross-site form cannot send without a refused preflight.
export async function POST(request) {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session?.id)) return reply(404, { error: 'not_found' });

  const body = await readJsonBody(request);
  const kind = ANNOUNCEMENT_KINDS.includes(body?.kind) ? body.kind : null;
  const title = text(body?.title, MAX_TITLE);
  const message = text(body?.body, MAX_BODY);
  const link = httpsLink(typeof body?.link === 'string' ? body.link.trim() : '');
  const users = body?.users ?? null;
  const validUsers = users === null || (Array.isArray(users) && users.length > 0 && users.length <= MAX_USERS && users.every((id) => Number.isSafeInteger(id) && id > 0));

  if (!kind || !title || !message || link === null || !validUsers) return reply(400, { error: 'invalid_notification' });

  try {
    const sent = await sendAnnouncement({ kind, title, body: message, link }, users);
    return reply(200, { message: 'sent', sent });
  } catch {
    console.error('Announcement send failed');
    return reply(500, { error: 'Internal server error' });
  }
}
