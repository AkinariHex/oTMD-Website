'use client';

import ConfirmButton from '@/components/ConfirmButton/ConfirmButton';
import UserLink from '@/components/Admin/UserLink/UserLink';
import { faArrowUpRightFromSquare, faChevronDown, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import clsx from 'clsx';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styles from '@/components/Panel/Panel.module.css';
import own from './Proposals.module.css';

const MESSAGES = { deleted: 'Proposal dismissed.', invalid_proposal: 'Invalid proposal.' };
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });
const formatDate = (value) => dateFormat.format(new Date(value)).replace(/\s/g, ' ');
const MAX_AVATARS = 4;

async function dismiss(body) {
  try {
    const response = await fetch('/api/admin/proposals', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json();
    return { ok: response.ok, message: MESSAGES[result.message ?? result.error] ?? 'Something went wrong.' };
  } catch {
    return { ok: false, message: 'Could not reach the server.' };
  }
}

const hostOf = (link) => {
  try {
    return new URL(link).hostname;
  } catch {
    return link;
  }
};

// The requester is filled in only when one person asked: with several, nobody is credited.
export const addHref = ({ acronym, name, proposers }) => {
  const query = new URLSearchParams({ acronym, name });
  if (proposers.length === 1) query.set('requester', String(proposers[0].osuId));
  return `/tournaments/add?${query}`;
};

function Requesters({ proposal }) {
  const [first] = proposal.proposers;
  if (proposal.proposers.length === 1) {
    return (
      <span className={own.meta}>
        Requested by <UserLink id={first.osuId} username={first.username} size={20} />
        <span className={styles.muted}>on {formatDate(first.createdAt)}</span>
      </span>
    );
  }

  return (
    <span className={own.meta}>
      <span className={own.stack} aria-hidden="true">
        {proposal.proposers.slice(0, MAX_AVATARS).map((proposer) => (
          <Image key={proposer.id} src={`https://a.ppy.sh/${proposer.osuId}`} alt="" width={20} height={20} unoptimized />
        ))}
      </span>
      {proposal.proposers.length} requests
      <span className={styles.muted}>latest {formatDate(proposal.lastProposedAt)}</span>
    </span>
  );
}

function ProposalCard({ proposal, busy, onDismiss }) {
  const [open, setOpen] = useState(false);
  const several = proposal.proposers.length > 1;

  return (
    <li className={clsx(own.card, proposal.listed && own.listedCard)}>
      <div className={own.head}>
        <span className={own.acronym}>{proposal.acronym}</span>
        <span className={own.name} title={proposal.name}>
          {proposal.name}
        </span>
        {proposal.listed && <span className={own.listed}>Already listed</span>}
      </div>

      <div className={own.body}>
        <Requesters proposal={proposal} />
        <div className={styles.actions}>
          {several && (
            <button type="button" className={styles.button} aria-expanded={open} onClick={() => setOpen(!open)}>
              <FontAwesomeIcon icon={faChevronDown} size="xs" className={clsx(own.chevron, open && own.chevronOpen)} />
              {open ? 'Hide requests' : 'Show requests'}
            </button>
          )}
          {proposal.link && (
            <a className={styles.button} href={proposal.link} target="_blank" rel="noreferrer nofollow">
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} size="xs" />
              {hostOf(proposal.link)}
            </a>
          )}
          {!proposal.listed && (
            <Link className={clsx(styles.button, styles.primary)} href={addHref(proposal)}>
              <FontAwesomeIcon icon={faPlus} size="xs" />
              Add tournament
            </Link>
          )}
          <ConfirmButton disabled={busy} onConfirm={() => onDismiss({ acronym: proposal.acronym })}>
            {several ? 'Dismiss all' : 'Dismiss'}
          </ConfirmButton>
        </div>
      </div>

      {several && open && (
        <ul className={own.proposers}>
          {proposal.proposers.map((proposer) => (
            <li key={proposer.id} className={own.proposer}>
              <UserLink id={proposer.osuId} username={proposer.username} size={20} />
              <span className={own.variant}>{proposer.name !== proposal.name && `as "${proposer.name}"`}</span>
              {proposer.link ? (
                <a className={styles.muted} href={proposer.link} target="_blank" rel="noreferrer nofollow">
                  {hostOf(proposer.link)}
                </a>
              ) : (
                <span />
              )}
              <span className={styles.muted}>{formatDate(proposer.createdAt)}</span>
              <ConfirmButton disabled={busy} onConfirm={() => onDismiss({ id: proposer.id })}>
                Remove
              </ConfirmButton>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}

export default function Proposals({ proposals }) {
  const router = useRouter();
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  const onDismiss = async (body) => {
    setBusy(true);
    const { ok, message } = await dismiss(body);
    if (ok) router.refresh();
    setStatus(message);
    setBusy(false);
  };

  if (!proposals) return <p className={styles.empty}>Could not load proposals. Reload the page to try again.</p>;

  const waiting = proposals.filter((proposal) => !proposal.listed);
  const listed = proposals.filter((proposal) => proposal.listed);
  const card = (proposal) => <ProposalCard key={proposal.acronym} proposal={proposal} busy={busy} onDismiss={onDismiss} />;

  return (
    <>
      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.subtitle}>Waiting for review</h2>
          <p className={styles.description}>
            Tournaments proposed from the app, most requested first. Add tournament opens the form already filled in; once it is listed, dismiss the proposal.
          </p>
        </div>
        <span className={styles.status} role="status">
          {status}
        </span>
        {waiting.length === 0 ? <p className={styles.empty}>Nothing to review.</p> : <ul className={own.list}>{waiting.map(card)}</ul>}
      </section>

      {listed.length > 0 && (
        <section className={styles.section}>
          <div className={styles.header}>
            <h2 className={styles.subtitle}>Already listed</h2>
            <p className={styles.description}>These acronyms are live on the site. Dismiss them to clear the list.</p>
          </div>
          <ul className={own.list}>{listed.map(card)}</ul>
        </section>
      )}
    </>
  );
}
