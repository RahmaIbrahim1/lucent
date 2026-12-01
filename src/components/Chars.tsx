import styles from "./Chars.module.css";

type Props = { text: string; className?: string };

/** One headline line, split into one span per character for the reveal. */
export default function Chars({ text, className }: Props) {
  return (
    <span className={[styles.line, className].filter(Boolean).join(" ")} aria-hidden="true" data-line>
      {Array.from(text).map((ch, i) => (
        <span key={i} className={styles.char} data-char>
          {ch}
        </span>
      ))}
    </span>
  );
}
