'use client';

import clsx from 'clsx';
import { useState } from 'react';
import styles from '@/components/Panel/Panel.module.css';

const MESSAGES = {
  saved: 'Saved.',
  sent: 'Test message sent. Check the Discord channel.',
  invalid_webhook: 'That is not a Discord webhook URL.',
  webhook_failed: 'Discord refused the message. Check the webhook URL is saved and still exists.',
};

async function call(method, body) {
  try {
    const response = await fetch('/api/admin/settings', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json();
    return MESSAGES[result.message ?? result.error] ?? 'Something went wrong.';
  } catch {
    return 'Could not reach the server.';
  }
}

export default function ProposalWebhook({ initialWebhook }) {
  const [webhook, setWebhook] = useState(initialWebhook);
  const [saved, setSaved] = useState(initialWebhook);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const changed = webhook.trim() !== saved;

  const run = async (method, body) => {
    setBusy(true);
    const message = await call(method, body);
    if (message === MESSAGES.saved) setSaved(webhook.trim());
    setStatus(message);
    setBusy(false);
  };

  return (
    <form
      className={styles.section}
      onSubmit={(event) => {
        event.preventDefault();
        run('PUT', { proposalWebhook: webhook });
      }}
    >
      <div className={styles.header}>
        <h2 className={styles.subtitle}>Discord notifications</h2>
        <p className={styles.description}>
          Each tournament proposed from the app is posted to this webhook. {saved ? 'Notifications are on.' : 'Notifications are off: no webhook saved.'}
        </p>
      </div>
      <label className={styles.label}>
        Proposal webhook URL
        <input className={styles.input} type="url" value={webhook} onChange={(event) => setWebhook(event.target.value)} placeholder="https://discord.com/api/webhooks/..." spellCheck={false} />
      </label>
      <div className={styles.actions}>
        <button className={clsx(styles.button, styles.primary)} type="submit" disabled={busy || !changed}>
          Save
        </button>
        <button className={styles.button} type="button" disabled={busy || !saved || changed} onClick={() => run('POST', { action: 'test' })}>
          Send test message
        </button>
        <span className={styles.status} role="status">
          {status}
        </span>
      </div>
    </form>
  );
}
