import Image from 'next/image';
import styles from './UserLink.module.css';

// Avatar and username linking to the osu! profile; the ID stands in when osu! did not return a name.
export default function UserLink({ id, username, size = 24 }) {
  return (
    <a className={styles.user} href={`https://osu.ppy.sh/users/${id}`} target="_blank" rel="noreferrer">
      <Image src={`https://a.ppy.sh/${id}`} alt="" width={size} height={size} unoptimized />
      <span>{username || `#${id}`}</span>
    </a>
  );
}
