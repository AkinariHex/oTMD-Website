'use client';

import ConfirmButton from '@/components/ConfirmButton/ConfirmButton';
import styles from '@/components/Panel/Panel.module.css';
import { faCopy, faEye, faEyeSlash, faKey } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import clsx from 'clsx';
import { useState } from 'react';

const MASK = '•'.repeat(32);

async function request(method) {
  try {
    const response = await fetch('/api/users/apikey', { method });
    const result = await response.json();
    return response.ok ? result : null;
  } catch {
    return null;
  }
}

export default function ApikeySettings({ apiKey: initialKey }) {
  const [apiKey, setApiKey] = useState(initialKey ?? '');
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const generate = async () => {
    setBusy(true);
    const result = await request('POST');
    if (result?.api_key) {
      setApiKey(result.api_key);
      setVisible(true);
      setStatus(apiKey ? 'New key created. Paste it in the app: the old one no longer works.' : 'Key created. Copy it into the app.');
    } else {
      setStatus('Could not create a key. Try again.');
    }
    setBusy(false);
  };

  const remove = async () => {
    setBusy(true);
    const result = await request('DELETE');
    if (result) {
      setApiKey('');
      setStatus('Key deleted. The app can no longer save matches to your account.');
    } else {
      setStatus('Could not delete the key. Try again.');
    }
    setBusy(false);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(apiKey);
      setStatus('Copied to the clipboard.');
    } catch {
      setStatus('Could not copy. Show the key and copy it by hand.');
    }
  };

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.subtitle}>o!TMD API key</h2>
        <p className={styles.description}>
          Lets the o!TMD app save your matches to this account. Paste it in the app under Settings, in the o!TMD website API key field. Keep it private.
        </p>
      </div>

      {apiKey ? (
        <>
          <div className={styles.keyRow}>
            <input className={clsx(styles.input, styles.mono)} value={visible ? apiKey : MASK} readOnly aria-label="API key" onFocus={(event) => visible && event.target.select()} />
            <button type="button" className={styles.button} onClick={() => setVisible(!visible)} aria-pressed={visible}>
              <FontAwesomeIcon icon={visible ? faEyeSlash : faEye} size="sm" />
              {visible ? 'Hide' : 'Show'}
            </button>
            <button type="button" className={clsx(styles.button, styles.primary)} onClick={copy}>
              <FontAwesomeIcon icon={faCopy} size="sm" />
              Copy
            </button>
          </div>
          <div className={styles.actions}>
            <ConfirmButton disabled={busy} confirmLabel="Old key stops working: confirm" onConfirm={generate}>
              Create a new key
            </ConfirmButton>
            <ConfirmButton disabled={busy} onConfirm={remove}>
              Delete key
            </ConfirmButton>
            <span className={styles.status} role="status">
              {status}
            </span>
          </div>
        </>
      ) : (
        <div className={styles.actions}>
          <button type="button" className={clsx(styles.button, styles.primary)} disabled={busy} onClick={generate}>
            <FontAwesomeIcon icon={faKey} size="sm" />
            Create API key
          </button>
          <span className={styles.status} role="status">
            {status || 'You have no key yet.'}
          </span>
        </div>
      )}
    </section>
  );
}
