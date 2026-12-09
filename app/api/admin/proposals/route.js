import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { supabaseAdmin } from '@/config/supabaseClient';
import { isAdmin } from '@/lib/admin';
import { readJsonBody } from '@/lib/osuOAuthBroker';
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

const ACRONYM = /^[A-Za-z0-9][A-Za-z0-9 _.-]{0,15}$/;
const reply = (status, body) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

// Dismisses one user's proposal by id, or every proposal for an acronym.
export async function DELETE(request) {
  const session = await getServerSession(authOptions);
  if (!isAdmin(session?.id)) return reply(404, { error: 'not_found' });

  const body = await readJsonBody(request);
  const byId = Number.isSafeInteger(body?.id) && body.id > 0;
  const byAcronym = typeof body?.acronym === 'string' && ACRONYM.test(body.acronym);
  if (!byId && !byAcronym) return reply(400, { error: 'invalid_proposal' });

  try {
    const query = supabaseAdmin.from('tournament_proposals').delete();
    const { error } = byId ? await query.eq('id', body.id) : await query.ilike('acronym', body.acronym.replace(/[\\%_]/g, '\\$&'));
    if (error) throw error;
    return reply(200, { message: 'deleted' });
  } catch {
    console.error('Proposal delete failed');
    return reply(500, { error: 'Internal server error' });
  }
}
