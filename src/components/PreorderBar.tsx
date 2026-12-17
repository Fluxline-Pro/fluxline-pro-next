import React from 'react';
import { RCF_STORE_BOOK_URL } from '@/lib/resonanceCore';
import styles from './PreorderBar.module.scss';

/**
 * The slim book pre-order bar at the top of every page, above the header. It
 * sits in normal flow, so it scrolls away and the sticky header takes the top.
 * A faint Mythic Gold tint, with the same gold used for the label, the link
 * and the bottom rule.
 */
export default function PreorderBar() {
  return (
    <aside aria-label='Book out now' className={styles.bar}>
      <p className={styles.inner}>
        <strong className={styles.label}>
          The RCF book is out now
        </strong>
        <span className={styles.dot} aria-hidden='true'>
          •
        </span>
        <span>Volume 1 is available on the Fluxline Store</span>
        <a href={RCF_STORE_BOOK_URL} className={styles.link}>
          Go to Store <span aria-hidden='true'>→</span>
        </a>
      </p>
    </aside>
  );
}
