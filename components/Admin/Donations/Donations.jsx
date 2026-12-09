'use client';

import ConfirmButton from '@/components/ConfirmButton/ConfirmButton';
import UserLink from '@/components/Admin/UserLink/UserLink';
import clsx from 'clsx';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from '@/components/Panel/Panel.module.css';
import own from './Donations.module.css';

const MESSAGES = {
  added: 'Donation added.',
  deleted: 'Donation deleted.',
  invalid_donation: 'Check the osu! user, amount, date and note.',
};
const euros = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' });
const today = () => new Date().toISOString().slice(0, 10);
const EMPTY_FORM = () => ({ osuUser: '', amount: '', donatedAt: today(), note: '' });

async function call(method, body) {
  try {
    const response = await fetch('/api/admin/donations', { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json();
    return { ok: response.ok, message: MESSAGES[result.message ?? result.error] ?? 'Something went wrong.' };
  } catch {
    return { ok: false, message: 'Could not reach the server.' };
  }
}

export default function Donations({ supporters, donations, usernames }) {
  const router = useRouter();
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (method, body) => {
    setBusy(true);
    const { ok, message } = await call(method, body);
    if (ok && method === 'POST') setForm(EMPTY_FORM());
    if (ok) router.refresh();
    setStatus(message);
    setBusy(false);
  };
  const field = (key) => ({ value: form[key], onChange: (event) => setForm({ ...form, [key]: event.target.value }) });
  const user = (id) => <UserLink id={id} username={usernames[id]} />;

  return (
    <>
      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.subtitle}>Add a donation</h2>
          <p className={styles.description}>Record a Ko-fi donation for an osu! account. The app shows the total on that user&apos;s dashboard.</p>
        </div>
        <form
          className={own.form}
          onSubmit={(event) => {
            event.preventDefault();
            run('POST', form);
          }}
        >
          <label className={styles.label}>
            osu! user
            <input className={styles.input} {...field('osuUser')} placeholder="ID or profile URL" required spellCheck={false} />
          </label>
          <label className={styles.label}>
            Amount (EUR)
            <input className={styles.input} {...field('amount')} placeholder="5.00" inputMode="decimal" required />
          </label>
          <label className={styles.label}>
            Date
            <input className={styles.input} {...field('donatedAt')} type="date" required />
          </label>
          <label className={styles.label}>
            Note
            <input className={styles.input} {...field('note')} placeholder="Optional" maxLength={200} />
          </label>
          <div className={styles.actions}>
            <button className={clsx(styles.button, styles.primary)} type="submit" disabled={busy}>
              Add donation
            </button>
            <span className={styles.status} role="status">
              {status}
            </span>
          </div>
        </form>
      </section>

      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.subtitle}>Supporters</h2>
          <p className={styles.description}>Totals per account, highest first.</p>
        </div>
        {supporters.length === 0 ? (
          <p className={styles.empty}>No supporters yet.</p>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th className={styles.number}>Donations</th>
                  <th className={styles.number}>Total</th>
                  <th className={styles.number}>Last donation</th>
                </tr>
              </thead>
              <tbody>
                {supporters.map((supporter) => (
                  <tr key={supporter.osu_user_id}>
                    <td>{user(supporter.osu_user_id)}</td>
                    <td className={styles.number}>{supporter.donations}</td>
                    <td className={styles.number}>{euros.format(supporter.total)}</td>
                    <td className={clsx(styles.number, styles.muted)}>{supporter.last_donated_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.subtitle}>Recent donations</h2>
          <p className={styles.description}>The latest 50. Deleting one also lowers that supporter&apos;s total.</p>
        </div>
        {donations.length === 0 ? (
          <p className={styles.empty}>No donations yet.</p>
        ) : (
          <div className={styles.scroll}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>User</th>
                  <th className={styles.number}>Amount</th>
                  <th className={styles.number}>Date</th>
                  <th>Note</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {donations.map((donation) => (
                  <tr key={donation.id}>
                    <td>{user(donation.osu_user_id)}</td>
                    <td className={styles.number}>{euros.format(donation.amount)}</td>
                    <td className={clsx(styles.number, styles.muted)}>{donation.donated_at}</td>
                    <td className={clsx(styles.muted, own.note)}>{donation.note}</td>
                    <td className={own.end}>
                      <ConfirmButton disabled={busy} onConfirm={() => run('DELETE', { id: donation.id })}>
                        Delete
                      </ConfirmButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
