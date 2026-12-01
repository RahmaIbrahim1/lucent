import type { CSSProperties } from "react";
import styles from "./LensStack.module.css";

const LAYERS = [
  { src: "https://assets.uberdesigner.ai/lucent/lens-1.webp", w: 631, h: 1100 },
  { src: "https://assets.uberdesigner.ai/lucent/lens-2.webp", w: 587, h: 1100 },
  { src: "https://assets.uberdesigner.ai/lucent/lens-3.webp", w: 581, h: 1100 },
  { src: "https://assets.uberdesigner.ai/lucent/lens-4.webp", w: 569, h: 1100 },
];
const OFFSETS = [-1.5, -0.5, 0.5, 1.5];

type Props = { active: number | null };

export default function LensStack({ active }: Props) {
  return (
    <div className={styles.box} data-scene="lens" aria-hidden="true">
      {LAYERS.map((l, i) => (
        <div key={l.src} className={styles.layer} style={{ "--i": OFFSETS[i] } as CSSProperties}>
          <img className={styles.img} src={l.src} width={l.w} height={l.h} alt="" />
          <span className={styles.dot} data-on={active === i ? "true" : undefined} />
        </div>
      ))}
    </div>
  );
}
