'use client';
import styles from '@/app/tournaments/tournaments.module.css';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useState } from 'react';

export const PLACEHOLDER_IMAGE = '/img/tournament-placeholder.svg';
// UTC and plain spaces: Node and the browser ship different ICU data and time zones, and any difference breaks hydration.
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

const listVariant = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

function dateRange(start, end) {
  try {
    return dateFormat.formatRange(new Date(start), new Date(end)).replace(/\s/g, ' ');
  } catch {
    return '';
  }
}

function TournamentItem({ setSelected, tournament }) {
  const [failed, setFailed] = useState(false);
  const showBanner = Boolean(tournament?.banner) && !failed;

  return (
    <motion.button
      type="button"
      variants={listVariant}
      className={styles.item}
      onClick={() => setSelected(tournament)}
    >
      <div className={styles.banner}>
        <Image
          src={showBanner ? tournament.banner : PLACEHOLDER_IMAGE}
          alt=""
          fill
          unoptimized={!showBanner}
          onError={() => setFailed(true)}
          sizes="(max-width: 1023px) 100vw, 30em"
        />
      </div>
      <div className={styles.top}>
        <span className={styles.acronym}>{tournament.acronym}</span>
        <span className={clsx(styles.status, styles[tournament.statusClass])}>{tournament.statusText}</span>
      </div>
      <div className={styles.bottom}>
        <div className={styles.name}>{tournament.name}</div>
        <div className={styles.meta}>
          <span className={styles.dates}>{dateRange(tournament.tourney_start, tournament.tourney_end)}</span>
          {tournament.host && (
            <span className={styles.host}>
              hosted by <span>{tournament.host.username}</span>
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}

export default TournamentItem;
