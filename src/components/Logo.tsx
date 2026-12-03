import { motion } from "framer-motion";
import { useId, useState } from "react";

const NAVY = "#1F2A63";
const WINE = "#7A1F46";
type N = { x: number; y: number; r: number };
const NODES: (N & { c: string })[] = [
  { x: 200, y: 430, r: 117, c: NAVY }, { x: 435, y: 665, r: 82, c: NAVY },
  { x: 455, y: 425, r: 103, c: WINE }, { x: 663, y: 218, r: 73, c: WINE },
  { x: 682, y: 420, r: 86, c: WINE }, { x: 855, y: 595, r: 61, c: WINE },
  { x: 668, y: 648, r: 76, c: WINE }, { x: 530, y: 800, r: 68, c: WINE },
];
const LINKS: [number, number][] = [[0, 1], [2, 3], [4, 5], [6, 7]];

function rgb(hex: string, mono?: string) {
  const h = mono ?? hex;
  return [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4));
}

/** Symbole KOINÉO. `animate` = assemblage « liquide » des molécules ; `live` = puis respiration continue. */
export function LogoMark({ size = 40, animate = false, live = false, delay = 0, mono, className = "" }: { size?: number; animate?: boolean; live?: boolean; delay?: number; mono?: string; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const [done, setDone] = useState(false);
  return (
    <svg viewBox="60 120 880 780" width={size} height={size} className={className} aria-label="KOINÉO">
      <defs>
        {[NAVY, WINE].map((c) => {
          const [r, g, b] = rgb(c, mono);
          return (
            <filter key={c} id={`${uid}${c.slice(1)}`} x="-20%" y="-20%" width="140%" height="140%" colorInterpolationFilters="sRGB">
              <feGaussianBlur in="SourceGraphic" stdDeviation="16" result="b" />
              <feColorMatrix in="b" mode="matrix" values={`0 0 0 0 ${r}  0 0 0 0 ${g}  0 0 0 0 ${b}  0 0 0 28 -12`} />
            </filter>
          );
        })}
      </defs>
      {[NAVY, WINE].map((c) => (
        <g key={c} filter={`url(#${uid}${c.slice(1)})`} fill="#000">
          {NODES.map((n, i) =>
            n.c !== c ? null : animate ? (
              <motion.circle
                key={i}
                initial={{ cx: 500, cy: 510, r: 0 }}
                animate={live && done ? { cx: n.x, cy: n.y, r: [n.r, n.r * 1.09, n.r] } : { cx: n.x, cy: n.y, r: n.r }}
                transition={live && done ? { duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: i * 0.32 } : { type: "spring", stiffness: 70, damping: 11, delay: delay + 0.15 + i * 0.07 }}
                onAnimationComplete={() => { if (i === NODES.length - 1) setDone(true); }}
              />
            ) : (
              <circle key={i} cx={n.x} cy={n.y} r={n.r} />
            ),
          )}
          {LINKS.filter(([a]) => NODES[a].c === c).map(([a, b]) =>
            animate ? (
              <motion.line
                key={a}
                x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y}
                stroke="#000" strokeWidth={44} strokeLinecap="round"
                {...({ initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 } } as object)}
                transition={{ delay: delay + 0.85 + a * 0.05, duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
              />
            ) : (
              <line key={a} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke="#000" strokeWidth={44} />
            ),
          )}
        </g>
      ))}
    </svg>
  );
}

export function Wordmark({ light = false, className = "" }: { light?: boolean; className?: string }) {
  return (
    <span className={`font-extrabold tracking-[.08em] ${light ? "text-white" : "text-nuit"} ${className}`}>
      KOINÉO
    </span>
  );
}
