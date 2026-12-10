'use client';

import ConfirmButton from '@/components/ConfirmButton/ConfirmButton';
import styles from '@/components/Panel/Panel.module.css';
import clsx from 'clsx';
import { useState } from 'react';
import own from './Announcement.module.css';

const KINDS = [
  { value: 'announcement_info', label: 'Info' },
  { value: 'announcement_action', label: 'Action required' },
  { value: 'announcement_update', label: 'Update' },
];
const MAX_TITLE = 80;
const MAX_BODY = 500;

// Accepts osu! IDs separated by commas, spaces or new lines; null when any of them is not an ID.
function parseIds(value) {
  const parts = value.split(/[\s,]+/).filter(Boolean);
  if (!parts.length || !parts.every((part) => /^\d+$/.test(part))) return null;
  return [...new Set(parts.map(Number))];
}

export default function Announcement() {
  const [kind, setKind] = useState(KINDS[0].value);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [link, setLink] = useState('');
  const [everyone, setEveryone] = useState(true);
  const [ids, setIds] = useState('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const users = everyone ? null : parseIds(ids);
  const ready = title.trim() && body.trim() && (everyone || users);

  const send = async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/admin/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, title, body, link, users }),
      });
      const result = await response.json();
      if (result.message === 'sent') {
        setStatus(`Sent to ${result.sent} ${result.sent === 1 ? 'user' : 'users'}.`);
        setTitle('');
        setBody('');
        setLink('');
      } else {
        setStatus(result.error === 'invalid_notification' ? 'Check the fields: title, message and an https link only.' : 'Something went wrong.');
      }
    } catch {
      setStatus('Could not reach the server.');
    }
    setBusy(false);
  };

  return (
    <form className={styles.section} onSubmit={(event) => event.preventDefault()}>
      <div className={styles.header}>
        <h2 className={styles.subtitle}>Send a notification</h2>
        <p className={styles.description}>Shown in the Notifications page of the desktop app for 30 days. Everyone means whoever has used the app or signed in on the site so far.</p>
      </div>
      <label className={styles.label}>
        Type
        <select className={styles.input} value={kind} onChange={(event) => setKind(event.target.value)}>
          {KINDS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className={styles.label}>
        Title
        <input className={styles.input} value={title} maxLength={MAX_TITLE} onChange={(event) => setTitle(event.target.value)} placeholder="Invite the bot again" />
      </label>
      <label className={styles.label}>
        Message
        <textarea className={clsx(styles.input, own.textarea)} value={body} maxLength={MAX_BODY} rows={4} onChange={(event) => setBody(event.target.value)} />
      </label>
      <label className={styles.label}>
        Link (optional)
        <input className={styles.input} type="url" value={link} onChange={(event) => setLink(event.target.value)} placeholder="https://..." spellCheck={false} />
      </label>
      <fieldset className={own.audience}>
        <legend className={styles.label}>Send to</legend>
        <label className={own.option}>
          <input type="radio" name="audience" checked={everyone} onChange={() => setEveryone(true)} />
          Everyone
        </label>
        <label className={own.option}>
          <input type="radio" name="audience" checked={!everyone} onChange={() => setEveryone(false)} />
          Only these osu! IDs
        </label>
      </fieldset>
      {!everyone && (
        <label className={styles.label}>
          osu! IDs, separated by commas or spaces
          <input className={styles.input} value={ids} onChange={(event) => setIds(event.target.value)} placeholder="2, 124493" spellCheck={false} aria-invalid={Boolean(ids.trim()) && !users} />
        </label>
      )}
      <div className={styles.actions}>
        <ConfirmButton disabled={busy || !ready} confirmLabel={everyone ? 'Click again to send to everyone' : 'Click again to send'} onConfirm={send}>
          Send
        </ConfirmButton>
        <span className={styles.status} role="status">
          {status}
        </span>
      </div>
    </form>
  );
}
