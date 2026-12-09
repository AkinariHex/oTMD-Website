'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';
import styles from '@/components/Panel/Panel.module.css';

const ARMED_MS = 3000;

// Deleting needs a second click within 3 seconds, so a stray click never removes anything.
export default function ConfirmButton({ children, confirmLabel = 'Click again to confirm', onConfirm, disabled }) {
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = setTimeout(() => setArmed(false), ARMED_MS);
    return () => clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      className={clsx(styles.button, styles.danger, armed && styles.armed)}
      disabled={disabled}
      onClick={() => {
        if (!armed) return setArmed(true);
        setArmed(false);
        onConfirm();
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}
