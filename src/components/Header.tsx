import styles from "./Header.module.css";

const LINKS = ["Technology", "Benefits", "Materials", "Science", "Support"];

export default function Header() {
  return (
    <header className={styles.header} data-reveal="header">
      <a href="#" aria-label="Lucent" className={styles.logo}>
        <img
          src="https://assets.uberdesigner.ai/lucent/logo.svg"
          width={108.867}
          height={20.0006}
          alt=""
        />
      </a>
      <nav className={styles.nav} aria-label="Main">
        {LINKS.map((label) => (
          <a key={label} href="#" className={styles.link}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#" className={styles.cta}>
        Find a Store
      </a>
    </header>
  );
}
