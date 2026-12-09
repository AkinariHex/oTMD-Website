import styles from '@/app/tournaments/tournaments.module.css';
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Image from 'next/image';

const MAX_AVATARS = 5;
const VISIBLE_ROWS = 5;

function Proposers({ proposers }) {
  const [first, ...others] = proposers;
  const firstName = first.username ?? `#${first.osuId}`;

  return (
    <div className={styles.proposers}>
      <div className={styles.avatars}>
        {proposers.slice(0, MAX_AVATARS).map(({ osuId, username }) => (
          <a key={osuId} href={`https://osu.ppy.sh/users/${osuId}`} target="_blank" rel="noreferrer" title={username ?? `osu! user ${osuId}`}>
            <Image src={`https://a.ppy.sh/${osuId}`} alt={username ?? `osu! user ${osuId}`} width={24} height={24} />
          </a>
        ))}
      </div>
      <span className={styles.proposedBy}>
        proposed by{' '}
        <a href={`https://osu.ppy.sh/users/${first.osuId}`} target="_blank" rel="noreferrer">
          {firstName}
        </a>
        {others.length > 0 && ` and ${others.length === 1 ? '1 other' : `${others.length} others`}`}
      </span>
    </div>
  );
}

export default function ProposedTournaments({ proposals }) {
  if (!proposals?.length) return null;

  return (
    <section className={styles.proposals} aria-labelledby="proposed-title">
      <h2 id="proposed-title">
        Proposed tournaments <span className={styles.count}>{proposals.length}</span>
      </h2>
      <p className={styles.proposalsHint}>Requested from the o!TMD app and waiting for review.</p>
      <ul className={styles.proposalList} tabIndex={proposals.length > VISIBLE_ROWS ? 0 : undefined} aria-label="Proposed tournaments">
        {proposals.map((proposal) => (
          <li key={proposal.acronym} className={styles.proposal}>
            <span className={styles.acronym}>{proposal.acronym}</span>
            <span className={styles.proposalName}>{proposal.name}</span>
            <Proposers proposers={proposal.proposers} />
            {proposal.link ? (
              <a className={styles.proposalLink} href={proposal.link} target="_blank" rel="noreferrer nofollow" aria-label={`Open ${proposal.name}`}>
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} size="sm" />
              </a>
            ) : (
              <span />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
