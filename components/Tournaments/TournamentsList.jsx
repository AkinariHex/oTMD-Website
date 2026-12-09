'use client';
import styles from '@/app/tournaments/tournaments.module.css';
import clsx from 'clsx';
import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import TournamentItem from './TournamentItem';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'pending', label: 'Upcoming' },
  { key: 'ended', label: 'Ended' },
];

const boxVariant = {
  hidden: { opacity: 1 },
  visible: { opacity: 1, transition: { when: 'beforeChildren', staggerChildren: 0.05 } },
};

function TournamentsList({ setSelected, tournaments }) {
  const [filter, setFilter] = useState('all');
  const counts = useMemo(() => {
    const result = { all: tournaments?.length ?? 0 };
    tournaments?.forEach(({ statusClass }) => (result[statusClass] = (result[statusClass] ?? 0) + 1));
    return result;
  }, [tournaments]);

  if (!tournaments?.length) {
    return <p className={styles.empty}>No tournaments found</p>;
  }

  const visible = filter === 'all' ? tournaments : tournaments.filter(({ statusClass }) => statusClass === filter);

  return (
    <>
      <div className={styles.filters} role="tablist" aria-label="Filter tournaments by status">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={filter === key}
            disabled={!counts[key]}
            className={clsx(styles.filter, filter === key && styles.filterActive)}
            onClick={() => setFilter(key)}
          >
            {label}
            <span className={styles.count}>{counts[key] ?? 0}</span>
          </button>
        ))}
      </div>
      <motion.div key={filter} variants={boxVariant} animate="visible" initial="hidden" className={styles.list}>
        {visible.map((tournament) => (
          <TournamentItem key={tournament.UUID} tournament={tournament} setSelected={setSelected} />
        ))}
      </motion.div>
    </>
  );
}

export default TournamentsList;
