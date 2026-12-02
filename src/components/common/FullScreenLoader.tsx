import styles from "./FullScreenLoader.module.css";
import { AnimatedPortraitMark } from "./AnimatedPortraitMark";

/** Shared full-page loading state. Pass a translated label for assistive technology. */
export function FullScreenLoader({ label }: { label?: string }) {
  return (
    <div
      className={styles.screen}
      role="status"
      aria-label={label}
      aria-live="polite"
      aria-busy="true"
    >
      <AnimatedPortraitMark className={styles.mark} />
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
