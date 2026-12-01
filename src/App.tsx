import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Features from "./components/Features";
import PortraitCanvas, { type ZoomState } from "./components/PortraitCanvas";
import Hud from "./components/Hud";
import LensStack from "./components/LensStack";
import styles from "./App.module.css";

gsap.registerPlugin(ScrollTrigger);

const PORTRAIT_URL = "https://assets.uberdesigner.ai/lucent/portrait.webp";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

/** Intro times in seconds, from the moment the portrait and fonts are ready. */
const INTRO = {
  canvas: { at: 0, dur: 0.6, blur: 40 },
  header: { at: 0.1, dur: 0.45, y: 24, blur: 8 },
  label: { at: 0.1, dur: 0.45, y: 20, blur: 8 },
  body: { at: 0.35, dur: 0.5, y: 30, blur: 8 },
  line1: { at: 0.35, dur: 0.4, yPercent: 35, blur: 12, stagger: 0.02 },
  line2: { at: 0.47, dur: 0.4, yPercent: 35, blur: 12, stagger: 0.02 },
  buttons: { at: 0.55, dur: 0.5, y: 20, blur: 8 },
  scroll: { at: 0.6, dur: 0.5, y: 20, blur: 8 },
  callout: { at: 0.95, dur: 0.4, y: 16, blur: 10 },
  reducedDur: 0.4,
};

/** Scroll scene in units; one unit = one screen of scrolling. */
const SCENE = {
  length: 3,
  zoom: { at: 0, dur: 1 },
  hudIn: { at: 0.65, dur: 0.4 },
  ring: { at: 0.65, dur: 1.05, from: -20, to: 25 },
  scan: { at: 0.75, dur: 0.3 },
  mesh: { at: 0.95, dur: 0.25 },
  track: { at: 1.0, dur: 0.7 },
  extra: { at: 1.4, dur: 0.35 },
  wash: { at: 1.4, dur: 0.35 },
  hudOut: { at: 1.4, dur: 0.3, scale: 1.3 },
  lensIn: { at: 1.5, dur: 0.4, scale: 1.6, blur: 16 },
  spread: { at: 2.2, dur: 0.6 },
};

const blurFilter = (px: number) => `blur(${px}px)`;

export default function App() {
  const rootRef = useRef<HTMLElement>(null);
  const zoomRef = useRef<ZoomState>({ zoom: 0, extra: 0 });
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  // Load the portrait and both font faces; t = 0 of the intro is when all are in.
  useEffect(() => {
    let stale = false;
    let bitmap: ImageBitmap | null = null;
    const abort = new AbortController();

    const loadPortrait = fetch(PORTRAIT_URL, { signal: abort.signal, mode: "cors", credentials: "omit" })
      .then((r) => {
        if (!r.ok) throw new Error(`Portrait failed: ${r.status}`);
        return r.blob();
      })
      .then((blob) => createImageBitmap(blob))
      .then((bmp) => {
        if (stale) {
          bmp.close();
          return;
        }
        bitmap = bmp;
        setImage(bmp);
      })
      .catch((err: unknown) => {
        if (!stale) console.error(err);
      });

    const loadFonts = Promise.all([
      document.fonts.load('400 1em "Instrument Sans"'),
      document.fonts.load('500 1em "Instrument Sans"'),
    ]).catch((err: unknown) => {
      if (!stale) console.error(err);
    });

    Promise.all([loadPortrait, loadFonts]).then(() => {
      if (!stale) setReady(true);
    });

    return () => {
      stale = true;
      abort.abort();
      bitmap?.close();
    };
  }, []);

  // M1 · Intro
  useEffect(() => {
    const root = rootRef.current;
    if (!ready || !root) return;
    const reduced = window.matchMedia(REDUCED_QUERY).matches;

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root);
      const canvas = q('[data-scene="portrait"]');
      const reveal = (name: string) => q(`[data-reveal="${name}"]`);
      const headline = reveal("headline");

      if (reduced) {
        gsap.fromTo(
          [canvas, ...q("[data-reveal]")],
          { opacity: 0 },
          { opacity: 1, duration: INTRO.reducedDur, ease: "power1.out" },
        );
        return;
      }

      const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
      const rise = (target: gsap.TweenTarget, r: { at: number; dur: number; y: number; blur: number }) =>
        tl.fromTo(
          target,
          { opacity: 0, y: r.y, filter: blurFilter(r.blur) },
          { opacity: 1, y: 0, filter: blurFilter(0), duration: r.dur, clearProps: "filter,transform" },
          r.at,
        );

      tl.fromTo(
        canvas,
        { opacity: 0, filter: blurFilter(INTRO.canvas.blur) },
        { opacity: 1, filter: blurFilter(0), duration: INTRO.canvas.dur, clearProps: "filter" },
        INTRO.canvas.at,
      );
      rise(reveal("header"), INTRO.header);
      rise(reveal("label"), INTRO.label);
      rise(reveal("body"), INTRO.body);

      tl.set(headline, { opacity: 1 }, INTRO.line1.at);
      const lines = q("[data-line]");
      [INTRO.line1, INTRO.line2].forEach((cfg, i) => {
        const line = lines[i];
        if (!line) return;
        tl.fromTo(
          line.querySelectorAll("[data-char]"),
          { opacity: 0, yPercent: cfg.yPercent, filter: blurFilter(cfg.blur) },
          {
            opacity: 1,
            yPercent: 0,
            filter: blurFilter(0),
            duration: cfg.dur,
            stagger: cfg.stagger,
            clearProps: "filter,transform",
          },
          cfg.at,
        );
      });

      rise(reveal("buttons"), INTRO.buttons);
      rise(reveal("scroll"), INTRO.scroll);
      rise(reveal("callout"), INTRO.callout);
    }, root);

    return () => ctx.revert();
  }, [ready]);

  // M2 · Scroll scene
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia(REDUCED_QUERY).matches;
    const q = gsap.utils.selector(root);
    const lens = q('[data-scene="lens"]')[0] as HTMLElement | undefined;
    const zoom = zoomRef.current;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: q('[data-scene="scene"]')[0],
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
        },
      });
      const track = q('[data-scene="track"]');
      const wash = q('[data-scene="wash"]');

      if (reduced) {
        gsap.set(lens ?? [], { "--spread": 1 });
        tl.fromTo(track, { yPercent: 0 }, { yPercent: -50, duration: SCENE.track.dur, ease: "power1.inOut" }, SCENE.track.at);
        tl.fromTo(wash, { opacity: 0 }, { opacity: 1, duration: SCENE.wash.dur, ease: "power1.inOut" }, SCENE.wash.at);
        tl.fromTo(lens ?? [], { opacity: 0 }, { opacity: 1, duration: SCENE.lensIn.dur, ease: "power2.out" }, SCENE.lensIn.at);
        tl.set({}, {}, SCENE.length);
        return;
      }

      const hud = q('[data-scene="hud"]');
      const ring = q('[data-scene="hud-ring"]');
      const scan = q('[data-scene="hud-scan"]');
      const mesh = q('[data-scene="hud-mesh"]');
      const draws = q("[data-draw]");

      tl.fromTo(zoom, { zoom: 0 }, { zoom: 1, duration: SCENE.zoom.dur, ease: "power1.inOut" }, SCENE.zoom.at);

      tl.fromTo(hud, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: SCENE.hudIn.dur, ease: "power2.out" }, SCENE.hudIn.at);
      tl.fromTo(draws, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: SCENE.hudIn.dur, ease: "power2.out" }, SCENE.hudIn.at);
      tl.fromTo(
        ring,
        { rotation: SCENE.ring.from, svgOrigin: "0 0" },
        { rotation: SCENE.ring.to, svgOrigin: "0 0", duration: SCENE.ring.dur },
        SCENE.ring.at,
      );
      tl.fromTo(scan, { opacity: 0 }, { opacity: 1, duration: SCENE.scan.dur }, SCENE.scan.at);
      tl.fromTo(
        mesh,
        { opacity: 0, scale: 0.92, svgOrigin: "0 0" },
        { opacity: 1, scale: 1, svgOrigin: "0 0", duration: SCENE.mesh.dur, ease: "power2.out" },
        SCENE.mesh.at,
      );

      tl.fromTo(track, { yPercent: 0 }, { yPercent: -50, duration: SCENE.track.dur, ease: "power1.inOut" }, SCENE.track.at);

      tl.fromTo(zoom, { extra: 0 }, { extra: 1, duration: SCENE.extra.dur, ease: "power1.in" }, SCENE.extra.at);
      tl.fromTo(wash, { opacity: 0 }, { opacity: 1, duration: SCENE.wash.dur, ease: "power1.inOut" }, SCENE.wash.at);
      tl.to(hud, { opacity: 0, scale: SCENE.hudOut.scale, duration: SCENE.hudOut.dur, ease: "power1.in" }, SCENE.hudOut.at);

      tl.fromTo(
        lens ?? [],
        { opacity: 0, scale: SCENE.lensIn.scale },
        { opacity: 1, scale: 1, duration: SCENE.lensIn.dur, ease: "power2.out" },
        SCENE.lensIn.at,
      );
      const blur = { px: SCENE.lensIn.blur };
      tl.fromTo(
        blur,
        { px: SCENE.lensIn.blur },
        {
          px: 0,
          duration: SCENE.lensIn.dur,
          ease: "power2.out",
          onUpdate: () => {
            if (!lens) return;
            const v = blur.px;
            lens.style.filter = v > 0.05 && v < SCENE.lensIn.blur - 0.05 ? blurFilter(v) : "";
          },
        },
        SCENE.lensIn.at,
      );

      tl.fromTo(lens ?? [], { "--spread": 0 }, { "--spread": 1, duration: SCENE.spread.dur, ease: "power2.inOut" }, SCENE.spread.at);

      tl.set({}, {}, SCENE.length);
    }, root);

    return () => {
      ctx.revert();
      if (lens) lens.style.filter = "";
      zoom.zoom = 0;
      zoom.extra = 0;
    };
  }, []);

  return (
    <main ref={rootRef}>
      <Header />
      <div className={styles.scene} data-scene="scene">
        <div className={styles.pin}>
          <div className={styles.stage}>
            <PortraitCanvas image={image} zoomRef={zoomRef} />
            <div className={styles.wash} data-scene="wash" />
            <Hud />
            <LensStack active={active} />
          </div>
          <div className={styles.track} data-scene="track">
            <Hero />
            <Features active={active} setActive={setActive} />
          </div>
        </div>
      </div>
    </main>
  );
}
