'use client';

import styles from '@/components/Panel/Panel.module.css';
import { faDiscord } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useMemo, useState } from 'react';

const BOT_INVITE = 'https://discord.com/oauth2/authorize?client_id=802887045638651974&permissions=536890368&scope=bot%20applications.commands';

function parseChannels(value) {
  try {
    const channels = JSON.parse(value ?? '[]');
    return Array.isArray(channels) ? channels : [];
  } catch {
    return [];
  }
}

export default function WebhookSettings({ sendMatchesDiscord, discordChannelsMatch }) {
  const [enabled, setEnabled] = useState(Boolean(sendMatchesDiscord));
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const channels = useMemo(() => parseChannels(discordChannelsMatch), [discordChannelsMatch]);

  const toggle = async (next) => {
    setEnabled(next);
    setBusy(true);
    try {
      const response = await fetch('/api/match/webhook', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: next }),
      });
      if (!response.ok) throw new Error('save failed');
      setStatus(next ? 'Your matches will be posted to your channels.' : 'Matches will no longer be posted.');
    } catch {
      setEnabled(!next);
      setStatus('Could not save. Try again.');
    }
    setBusy(false);
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.subtitle}>Discord match posts</h2>
        <p className={styles.description}>When a match ends, the o!TMD bot posts its stats to the Discord channels you pick.</p>
      </div>

      <label className={styles.toggle}>
        <input type="checkbox" role="switch" checked={enabled} disabled={busy} onChange={(event) => toggle(event.target.checked)} />
        <span className={styles.track} aria-hidden="true" />
        Post my matches to Discord
      </label>
      <span className={styles.status} role="status">
        {status}
      </span>

      <h3 className={styles.subheading}>Set up a channel</h3>
      <ol className={styles.steps}>
        <li>
          1. Add the bot to your server.
          <a className={styles.button} href={BOT_INVITE} target="_blank" rel="noreferrer">
            <FontAwesomeIcon icon={faDiscord} />
            Invite o!TMD Bot
          </a>
        </li>
        <li>
          2. In the channel that should receive your matches, run <code className={styles.code}>/channelmatch add</code>
        </li>
        <li>
          3. To stop a channel, run <code className={styles.code}>/channelmatch remove</code> in it.
        </li>
      </ol>

      <h3 className={styles.subheading}>Your channels</h3>
      {channels.length === 0 ? (
        <p className={styles.empty}>No channels yet. Run /channelmatch add in a Discord channel.</p>
      ) : (
        <ul className={styles.chips}>
          {channels.map((channel) => (
            <li key={`${channel.ServerID}-${channel.ChannelID}`}>
              <a className={styles.chip} href={`discord://discord.com/channels/${channel.ServerID}/${channel.ChannelID}`}>
                <span>{channel.ServerName}</span>#{channel.ChannelName}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
