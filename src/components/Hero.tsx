import Chars from "./Chars";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.top}>
        <p className={styles.eyebrow} data-reveal="label">
          Next-Generation Contact Lenses
        </p>
        <h1 className={styles.headline} aria-label="See everything. Feel nothing." data-reveal="headline">
          <Chars text="See everything." />
          <Chars text="Feel nothing." className={styles.accent} />
        </h1>
      </div>

      <div className={styles.callout} data-reveal="callout">
        <div className={styles.card}>
          <div className={styles.cardRow}>
            <div className={styles.stat}>
              <span>16 hours</span>
              <span className={styles.muted}>All-Day Comfort</span>
            </div>
            <a href="#" className={styles.more}>
              More
              <img
                src="https://assets.uberdesigner.ai/lucent/arrow-sm.svg"
                width={10.8536}
                height={10.8536}
                alt=""
              />
            </a>
          </div>
          <img
            className={styles.cardImg}
            src="https://assets.uberdesigner.ai/lucent/eye-card.webp"
            width={940}
            height={788}
            alt="Close-up of a blue eye"
          />
        </div>
        <div className={styles.pager} aria-hidden="true">
          <span className={`${styles.dot} ${styles.dotActive}`} />
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </div>
      </div>

      <div className={styles.bottom}>
        <p data-reveal="body">
          A new class of daily silicone hydrogel lenses engineered for exceptional oxygen flow, moisture retention, and
          zero-gravity comfort all day long.
        </p>
        <div className={styles.buttons} data-reveal="buttons">
          <a href="#" className={`${styles.btn} ${styles.primary}`}>
            Explore Technology
          </a>
          <a href="#" className={`${styles.btn} ${styles.outline}`}>
            Learn More
          </a>
        </div>
      </div>

      <div className={styles.scroll} data-reveal="scroll">
        <span>Scroll down</span>
        <span className={styles.scrollCircle} aria-hidden="true">
          ↓
        </span>
      </div>
    </section>
  );
}
