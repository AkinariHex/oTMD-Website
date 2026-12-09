import styles from '@/components/Panel/Panel.module.css';

export const metadata = {
  title: 'Settings',
  description: 'Your o!TMD API key and Discord match posts.',
};

export default function SettingsLayout({ children }) {
  return <main className={styles.page}>{children}</main>;
}
