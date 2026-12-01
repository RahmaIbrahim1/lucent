import type { PointerEvent } from "react";
import styles from "./Features.module.css";

export const FEATURES = [
  {
    title: "Oxygen Flow",
    copy: "Micro-channels optimized to maximize oxygen permeability for healthier, whiter eyes throughout the day.",
  },
  {
    title: "UV Shield",
    copy: "Integrated protective layering blocks harmful ultraviolet rays without affecting natural color perception.",
  },
  {
    title: "Moisture Matrix",
    copy: "A moisture-retaining polymer layer that prevents dry-eye fatigue from morning until late at night.",
  },
  {
    title: "Precision Optics",
    copy: "An ultra-thin, smooth surface engineered to direct light precisely into the pupil with minimal aberration.",
  },
];

type Props = {
  active: number | null;
  setActive: (fn: (prev: number | null) => number | null) => void;
};

export default function Features({ active, setActive }: Props) {
  const enter = (i: number) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setActive(() => i);
  };
  const leave = (i: number) => (e: PointerEvent) => {
    if (e.pointerType === "mouse") setActive((prev) => (prev === i ? null : prev));
  };

  return (
    <section className={styles.features}>
      <h2 className={styles.heading}>
        <span className={styles.line}>Four Layers.</span>
        <span className={`${styles.line} ${styles.accent}`}>One Invisible Feeling.</span>
      </h2>
      <p className={styles.lead}>
        Every single layer of Lucent contact lenses is individually designed to function seamlessly in harmony with
        your eye's natural anatomy.
      </p>
      <div className={styles.cards}>
        {FEATURES.map((f, i) => (
          <article
            key={f.title}
            className={styles.card}
            tabIndex={0}
            data-active={active === i ? "true" : undefined}
            onPointerEnter={enter(i)}
            onPointerLeave={leave(i)}
            onFocus={() => setActive(() => i)}
            onBlur={() => setActive((prev) => (prev === i ? null : prev))}
          >
            <div className={styles.head}>
              <h3 className={styles.title}>{f.title}</h3>
              <span className={styles.number}>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <p className={styles.copy}>{f.copy}</p>
            <div className={styles.arrowRow}>
              <div className={styles.arrowInner}>
                <img
                  className={styles.arrow}
                  src="https://assets.uberdesigner.ai/lucent/arrow-lg.svg"
                  width={20.8536}
                  height={20.8536}
                  alt=""
                />
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
