'use client';

import { faBell, faHandHoldingHeart, faInbox } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import clsx from 'clsx';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './AdminNav.module.css';

const TABS = [
  { href: '/admin/proposals', label: 'Proposals', icon: faInbox, counted: true },
  { href: '/admin', label: 'Donations & Discord', icon: faHandHoldingHeart },
  { href: '/admin/notifications', label: 'Notifications', icon: faBell },
];

export default function AdminNav({ waiting }) {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Admin sections">
      <h1 className={styles.title}>Admin</h1>
      <div className={styles.tabs}>
        {TABS.map((tab) => (
          <Link key={tab.href} href={tab.href} className={clsx(styles.tab, pathname === tab.href && styles.active)} aria-current={pathname === tab.href ? 'page' : undefined}>
            <FontAwesomeIcon icon={tab.icon} size="sm" />
            {tab.label}
            {tab.counted && waiting > 0 && <span className={styles.count}>{waiting}</span>}
          </Link>
        ))}
      </div>
    </nav>
  );
}
