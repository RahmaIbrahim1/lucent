import { useEffect, useRef } from "react";
import styles from "./PortraitCanvas.module.css";

/** Iris to zoom into, in the portrait's own pixels. */
const IRIS = { x: 2248, y: 907, r: 36 };
/** Iris radius on screen at zoom 1, in design px. */
const IRIS_ON_SCREEN_DESKTOP = 210;
const IRIS_ON_SCREEN_MOBILE = 150;
/** Extra push-in about the centre at extra = 1. */
const EXTRA_PUSH = 0.3;
const MAX_DPR = 2;
const MOBILE_QUERY = "(max-width: 1023px)";

export type ZoomState = { zoom: number; extra: number };

type Props = {
  image: ImageBitmap | null;
  zoomRef: { current: ZoomState };
};

export default function PortraitCanvas({ image, zoomRef }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const probeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const probe = probeRef.current;
    if (!canvas || !probe || !image) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = 0;
    let H = 0;
    let unit = 1;
    let sizeDirty = true;
    let last = { zoom: NaN, extra: NaN };
    const mq = window.matchMedia(MOBILE_QUERY);

    const measure = () => {
      const rect = canvas.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      unit = probe.getBoundingClientRect().width / 100;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      canvas.width = Math.max(1, Math.round(W * dpr));
      canvas.height = Math.max(1, Math.round(H * dpr));
      sizeDirty = true;
    };

    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    ro.observe(probe);
    measure();

    const draw = () => {
      const { zoom, extra } = zoomRef.current;
      if (W === 0 || H === 0) return;
      if (!sizeDirty && zoom === last.zoom && extra === last.extra) return;
      sizeDirty = false;
      last = { zoom, extra };

      const irisOnScreen = mq.matches ? IRIS_ON_SCREEN_MOBILE : IRIS_ON_SCREEN_DESKTOP;
      const s0 = Math.max(W / image.width, H / image.height);
      const left0 = (W - image.width * s0) / 2;
      const top0 = (H - image.height * s0) * 0.25;
      const q0 = { x: left0 + IRIS.x * s0, y: top0 + IRIS.y * s0 };
      const s1 = (irisOnScreen * unit) / IRIS.r;
      const s = s0 * Math.pow(s1 / s0, zoom);
      const w = s1 === s0 ? zoom : (s - s0) / (s1 - s0);
      const qx = q0.x + (W / 2 - q0.x) * w;
      const qy = q0.y + (H / 2 - q0.y) * w;
      const scale = s * (1 + EXTRA_PUSH * extra);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        image,
        IRIS.x - qx / scale,
        IRIS.y - qy / scale,
        W / scale,
        H / scale,
        0,
        0,
        canvas.width,
        canvas.height,
      );
    };

    let raf = 0;
    const loop = () => {
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const onMq = () => (sizeDirty = true);
    mq.addEventListener("change", onMq);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, [image, zoomRef]);

  return (
    <>
      <canvas ref={canvasRef} className={styles.canvas} data-scene="portrait" aria-hidden="true" />
      <div ref={probeRef} className={styles.probe} aria-hidden="true" />
    </>
  );
}
