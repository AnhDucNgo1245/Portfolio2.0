import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { useManga } from "./fx/theme";
import ScrambleText from "./fx/ScrambleText";
import { Starburst } from "./manga/MangaFx";

/* A heartbeat trace: mostly flat with a little noise, one big spike in the middle. */
const BEAT = [
  [552, 30], [566, 24], [578, 36], [590, 4], [604, 56], [616, 22], [628, 34], [642, 30],
];
const TRACE = (() => {
  const pts = [];
  for (let x = 0; x <= 1200; x += 16) {
    if (x > 540 && x < 650) continue;
    const blip = Math.abs(x - 300) < 20 || Math.abs(x - 900) < 20 ? Math.sin(x) * 6 : 0;
    pts.push([x, 30 + Math.sin(x * 0.07) * 1.2 + blip]);
    if (x === 528) pts.push(...BEAT);
  }
  return "M" + pts.map(([x, y]) => `${x},${y.toFixed(1)}`).join(" L");
})();

/* Tapered ink brush stroke, slightly wobbly, with dry-brush streaks. */
const BRUSH =
  "M0,31 C80,27 160,25 260,27 C420,30 520,22 640,24 C800,27 940,22 1060,25 C1120,26 1170,28 1200,30 " +
  "L1196,33 C1150,36 1080,37 1000,36 C860,35 760,40 620,38 C480,36 380,40 240,37 C150,35 70,36 0,33 Z";

/**
 * Section transition. Draws itself as you scroll into it.
 * Cyber: an ECG-style signal trace with a light pulse running along it.
 * Manga: an ink brush stroke with a "next chapter" caption.
 */
export default function SectionDivider({ n, label, jp }) {
  const manga = useManga();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "center 55%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 110, damping: 22, restDelta: 0.001 });
  const reveal = useTransform(draw, (v) => `inset(0 ${(1 - v) * 100}% 0 0)`);
  const pop = useTransform(draw, [0.45, 0.8], [0, 1]);

  return (
    <div ref={ref} className="relative max-w-6xl mx-auto px-6 py-10" aria-hidden>
      {manga ? (
        <>
          <motion.svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-9" style={{ clipPath: reveal }}>
            <path d={BRUSH} fill="#111" />
            <path d="M120,29 C300,27 420,30 560,28 M700,30 C820,29 960,27 1100,29" stroke="#fbf8f1" strokeWidth="1.2" fill="none" opacity="0.8" />
            <circle cx="1188" cy="20" r="3" fill="#111" />
            <circle cx="1176" cy="42" r="2" fill="#111" />
            <circle cx="14" cy="44" r="2.5" fill="#e60012" />
          </motion.svg>
          <motion.div style={{ scale: pop, opacity: pop }} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-max">
            <div className="relative -rotate-3 flex items-center">
              <Starburst points={12} strokeWidth={3} className="z-10 -mr-2 w-16 h-16 shrink-0">
                <span className="font-manga text-2xl text-[#111]">{n}</span>
              </Starburst>
              <span style={{ color: "#fff" }} className="relative z-10 bg-[#111] px-3 py-1 skew-x-[-10deg] shadow-[3px_3px_0_#e60012] whitespace-nowrap">
                <span className="font-jp font-black text-[11px] tracking-[0.25em] text-[#ffd400] mr-2">次回</span>
                <span className="font-manga text-lg tracking-wider" style={{ color: "#fff" }}>{label}</span>
                <span className="font-jp font-bold text-[10px] tracking-[0.2em] ml-2" style={{ color: "#fda4af" }}>{jp}</span>
              </span>
            </div>
          </motion.div>
        </>
      ) : (
        <>
          <svg
            viewBox="0 0 1200 60"
            preserveAspectRatio="none"
            className="w-full h-14 overflow-visible [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]"
          >
            <defs>
              <linearGradient id="sig-grad" x1="0" x2="1">
                <stop offset="0" stopColor="#22d3ee" />
                <stop offset="0.5" stopColor="#e879f9" />
                <stop offset="1" stopColor="#22d3ee" />
              </linearGradient>
            </defs>
            <path d={TRACE} fill="none" stroke="#22d3ee" strokeOpacity="0.12" strokeWidth="1" vectorEffect="non-scaling-stroke" />
            <motion.path
              d={TRACE}
              fill="none"
              stroke="url(#sig-grad)"
              strokeWidth="1.5"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              style={{ pathLength: draw }}
            />
            <path d={TRACE} pathLength="1" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="signal-pulse" />
          </svg>
          <motion.div
            style={{ opacity: pop }}
            className="absolute left-1/2 bottom-0 -translate-x-1/2 flex items-center gap-2 font-mono text-[10px] tracking-[0.35em] whitespace-nowrap"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
            <span className="text-slate-500">NEXT_SECTOR</span>
            <span className="text-fuchsia-400">[{n}]</span>
            <ScrambleText text={label} className="text-cyan-300" duration={600} />
          </motion.div>
        </>
      )}
    </div>
  );
}
