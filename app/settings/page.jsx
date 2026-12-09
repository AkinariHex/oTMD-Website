import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import styles from '@/components/Panel/Panel.module.css';
import ApikeySettings from '@/components/Settings/ApikeySettings/ApikeySettings';
import WebhookSettings from '@/components/Settings/WebhookSettings/WebhookSettings';
import { supabaseAdmin } from '@/config/supabaseClient';
import { getServerSession } from 'next-auth/next';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function getSettings(userId) {
  const { data, error } = await supabaseAdmin.from('users').select('api_key, sendMatchesDiscord, discordChannelsMatch').eq('ID', userId).maybeSingle();
  if (error) throw error;
  return data ?? {};
}

export default async function Settings() {
  const session = await getServerSession(authOptions);
  if (!session) redirect('/');

  let settings = null;
  try {
    settings = await getSettings(session.id);
  } catch {
    console.error('Settings read failed');
  }

  return (
    <>
      <h1 className={styles.pageTitle}>Settings</h1>
      {settings ? (
        <>
          <ApikeySettings apiKey={settings.api_key} />
          <WebhookSettings sendMatchesDiscord={settings.sendMatchesDiscord} discordChannelsMatch={settings.discordChannelsMatch} />
        </>
      ) : (
        <p className={styles.empty}>Could not load your settings. Reload the page to try again.</p>
      )}
    </>
  );
}
