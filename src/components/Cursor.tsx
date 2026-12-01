import { useEffect, useRef } from "react";
import styles from "./Cursor.module.css";

/** Share of the remaining distance covered per 60 fps frame. */
const FOLLOW = 0.3;
const FRAME_MS = 1000 / 60;
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia(FINE_POINTER).matches) return;

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { ...pos };
    let raf = 0;
    let lastT = performance.now();

    const tick = (t: number) => {
      const dt = Math.min(t - lastT, 100);
      lastT = t;
      const k = 1 - Math.pow(1 - FOLLOW, dt / FRAME_MS);
      pos.x += (target.x - pos.x) * k;
      pos.y += (target.y - pos.y) * k;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onMove = (e: MouseEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      el.dataset.visible = "true";
    };
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget) delete el.dataset.visible;
    };
    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseout", onOut);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseout", onOut);
      delete el.dataset.visible;
    };
  }, []);

  return <div ref={ref} className={styles.cursor} aria-hidden="true" />;
}
