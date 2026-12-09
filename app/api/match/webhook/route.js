import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { supabaseAdmin } from '@/config/supabaseClient';
import { getServerSession } from 'next-auth';
import { readJsonBody } from '@/lib/osuOAuthBroker';
import { NextResponse } from 'next/server';

// PUT with a JSON body: a GET that changes settings could be triggered by any link the user opens.
export async function PUT(request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await readJsonBody(request);
    if (typeof body?.enabled !== 'boolean') {
      return NextResponse.json({ error: 'Missing enabled flag' }, { status: 400 });
    }

    const sendMatches = body.enabled;

    const { error } = await supabaseAdmin
      .from('users')
      .update({ sendMatchesDiscord: sendMatches })
      .eq('ID', session.id);

    if (error) {
      console.error('sendMatchesDiscord update failed');
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }

    return NextResponse.json({ success: true, sendMatchesDiscord: sendMatches });
  } catch {
    console.error('sendMatchesDiscord update failed');
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
