import styles from "./Hud.module.css";

/** Outer ring radius and its three arcs, degrees clockwise from 3 o'clock. */
const RING_R = 265;
const RING_ARCS: [number, number][] = [
  [121, 257],
  [270, 338],
  [27, 60],
];
const SCAN_CLIP_R = 205;
const MESH_RADII = [150, 190];
const SPOKE_INNER = 105;
const SPOKE_COUNT = 24;

const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
};
const xy = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: +(r * Math.cos(a)).toFixed(2), y: +(r * Math.sin(a)).toFixed(2) };
};
const arc = ([from, to]: [number, number]) =>
  `M ${point(from, RING_R)} A ${RING_R} ${RING_R} 0 ${to - from > 180 ? 1 : 0} 1 ${point(to, RING_R)}`;
// from −90 = the top, 90 = the bottom
const circle = (r: number, from: number) =>
  `M ${point(from, r)} A ${r} ${r} 0 1 1 ${point(from + 180, r)} A ${r} ${r} 0 1 1 ${point(from, r)}`;

const SCAN_YS = Array.from({ length: 51 }, (_, i) => -201 + i * 8);
const SPOKES = Array.from({ length: SPOKE_COUNT }, (_, i) => i * (360 / SPOKE_COUNT));

export default function Hud() {
  return (
    <div className={styles.wrap} aria-hidden="true">
      <svg className={styles.svg} viewBox="-320 -320 640 640" data-scene="hud">
        <defs>
          <clipPath id="hud-scan-clip">
            <circle cx="0" cy="0" r={SCAN_CLIP_R} />
          </clipPath>
          <filter id="hud-bloom" x="-20%" y="-20%" width="140%" height="140%">
            <feFlood style={{ floodColor: "var(--hud-glow)" }} floodOpacity="1" result="flood" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.5" result="blurTight" />
            <feComposite in="flood" in2="blurTight" operator="in" result="glowTight" />
            <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="blurWide" />
            <feComposite in="flood" in2="blurWide" operator="in" result="glowWide" />
            <feMerge>
              <feMergeNode in="glowWide" />
              <feMergeNode in="glowTight" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g className={styles.scan} clipPath="url(#hud-scan-clip)" data-scene="hud-scan">
          {SCAN_YS.map((y) => (
            <path key={y} d={`M -205 ${y} H 205`} />
          ))}
        </g>

        <g className={styles.mesh} data-scene="hud-mesh">
          {MESH_RADII.map((r) => (
            <circle key={r} cx="0" cy="0" r={r} />
          ))}
          {SPOKES.map((deg) => (
            <path key={deg} d={`M ${point(deg, SPOKE_INNER)} L ${point(deg, MESH_RADII[1])}`} />
          ))}
          {SPOKES.flatMap((deg) =>
            MESH_RADII.map((r) => {
              const p = xy(deg, r);
              return <circle key={`${deg}-${r}`} className={styles.meshDot} cx={p.x} cy={p.y} r="1.6" />;
            }),
          )}
        </g>

        <g className={styles.strokes} filter="url(#hud-bloom)">
          <g data-scene="hud-ring">
            {RING_ARCS.map((a) => (
              <path key={a.join("-")} d={arc(a)} pathLength={1} data-draw />
            ))}
          </g>
          <path d="M 0 0 H -300" pathLength={1} data-draw />
          <path d="M 0 0 H 305" pathLength={1} data-draw />
          <path className={styles.pupil} d={circle(80, -90)} pathLength={1} data-draw />
          <path className={styles.pupil} d={circle(105, 90)} pathLength={1} data-draw />
        </g>
      </svg>
    </div>
  );
}
