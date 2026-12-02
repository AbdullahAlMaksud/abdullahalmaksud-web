import type { CSSProperties } from "react";
import { preload } from "react-dom";
import styles from "./AnimatedPortraitMark.module.css";

/** One cached SVG, revealed in tiles that assemble from the edges of the viewport. */
export function AnimatedPortraitMark({ className = "" }: { className?: string }) {
  preload("/images/brand/face-loader.svg", { as: "image", type: "image/svg+xml" });

  return (
    <span className={`${styles.portrait} ${className}`} aria-hidden="true">
      {Array.from({ length: 16 }, (_, index) => {
        const row = Math.floor(index / 4);
        const column = index % 4;
        const style = {
          "--from-x": `${((column - 1.5) / 1.5) * 65}vw`,
          "--from-y": `${((row - 1.5) / 1.5) * 65}vh`,
          "--delay": `${((row + column) % 4) * 70}ms`,
          clipPath: `inset(${row * 25}% ${75 - column * 25}% ${75 - row * 25}% ${column * 25}%)`,
        } as CSSProperties;
        return <span key={index} className={styles.tile} style={style} />;
      })}
    </span>
  );
}
