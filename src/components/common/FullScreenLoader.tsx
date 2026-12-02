import type { CSSProperties, ReactNode } from "react";
import styles from "./FullScreenLoader.module.css";
import { AnimatedPortraitMark } from "./AnimatedPortraitMark";

/** Shared full-page loading state. Pass a translated label for assistive technology. */
export function FullScreenLoader({
  label,
  children,
  style,
}: {
  label?: string;
  children?: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      className={styles.screen}
      style={style}
      role="status"
      aria-label={label}
      aria-live="polite"
      aria-busy="true"
    >
      {children ?? <AnimatedPortraitMark className={styles.mark} />}
      {label && <span className={styles.label}>{label}</span>}
    </div>
  );
}
