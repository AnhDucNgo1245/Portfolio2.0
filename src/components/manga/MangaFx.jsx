import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { WIPE_EVENT, useManga } from "../fx/theme";

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* ---------- 集中線: manga concentration / speed lines ---------- */
export function SpeedLines({ count = 90, inner = 0.32, color = "#111", className = "", style }) {
  const wedges = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + rand(-0.02, 0.02);
        const d = rand(0.004, 0.018);
        const r0 = inner * 141 + rand(0, 22);
        const p = (r, ang) => `${(Math.cos(ang) * r).toFixed(2)},${(Math.sin(ang) * r).toFixed(2)}`;
        return `${p(r0, a)} ${p(160, a - d)} ${p(160, a + d)}`;
      }),
    [count, inner],
  );
  return (
    <svg viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice" className={className} style={style} aria-hidden>
      <g className="speed-flicker" fill={color}>
        {wedges.map((pts, i) => (
          <polygon key={i} points={pts} />
        ))}
      </g>
    </svg>
  );
}

/* ---------- Jagged starburst (comic "BAM!" balloon) ---------- */
export function Starburst({ points = 14, fill = "#ffd400", stroke = "#111", strokeWidth = 4, className = "", children, style }) {
  const poly = useMemo(() => {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * Math.PI * 2;
      const r = i % 2 ? rand(30, 36) : rand(44, 49);
      pts.push(`${(50 + Math.cos(a) * r).toFixed(1)},${(50 + Math.sin(a) * r).toFixed(1)}`);
    }
    return pts.join(" ");
  }, [points]);
  return (
    <div className={`relative ${className}`} style={style}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full overflow-visible" aria-hidden>
        <polygon points={poly} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="miter" />
      </svg>
      <div className="relative w-full h-full flex items-center justify-center">{children}</div>
    </div>
  );
}

/* ---------- Japanese SFX lettering (オノマトペ) ---------- */
export function Sfx({ text, className = "", vertical = false, color = "#e60012", style }) {
  return (
    <span
      aria-hidden
      className={`sfx ${vertical ? "sfx-vertical" : ""} ${className}`}
      style={{ color, ...style }}
    >
      {text}
    </span>
  );
}

/* ---------- Speech bubble ---------- */
export function Bubble({ children, className = "", tail = "left" }) {
  return <div className={`manga-bubble tail-${tail} ${className}`}>{children}</div>;
}

/* ---------- Comic burst on every click (manga theme only) ---------- */
const CLICK_SFX = ["ドン!", "バン!", "ズキュン!", "POW!", "キラッ", "ドカッ!", "WHAM!", "シュッ"];
const BURST_COLORS = ["#ffd400", "#ffffff", "#7dd3fc", "#fda4af"];

export function MangaClickFx() {
  const manga = useManga();
  const [bursts, setBursts] = useState([]);
  useEffect(() => {
    if (!manga) return;
    let id = 0;
    const onClick = (e) => {
      const b = { id: ++id, x: e.clientX, y: e.clientY, text: pick(CLICK_SFX), rot: rand(-18, 18), fill: pick(BURST_COLORS) };
      setBursts((s) => [...s.slice(-4), b]);
      setTimeout(() => setBursts((s) => s.filter((x) => x.id !== b.id)), 750);
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [manga]);
  if (!manga) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-[10002]">
      <AnimatePresence>
        {bursts.map((b) => (
          <motion.div
            key={b.id}
            initial={{ scale: 0, rotate: b.rot - 30, opacity: 1 }}
            animate={{ scale: [0, 1.25, 1], rotate: b.rot, opacity: 1 }}
            exit={{ scale: 1.4, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute w-28 h-28 -ml-14 -mt-14"
            style={{ left: b.x, top: b.y }}
          >
            <Starburst fill={b.fill} strokeWidth={3} className="w-full h-full">
              <span className="font-sfx text-xl text-[#111] whitespace-nowrap">{b.text}</span>
            </Starburst>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------- Full-screen page wipe when switching themes ---------- */
export function ThemeWipe() {
  const [wipe, setWipe] = useState(null);
  useEffect(() => {
    let t;
    const on = (e) => {
      setWipe({ id: Date.now(), to: e.detail });
      clearTimeout(t);
      t = setTimeout(() => setWipe(null), 850);
    };
    window.addEventListener(WIPE_EVENT, on);
    return () => {
      window.removeEventListener(WIPE_EVENT, on);
      clearTimeout(t);
    };
  }, []);

  return (
    <AnimatePresence>
      {wipe && (
        <motion.div
          key={wipe.id}
          initial={{ clipPath: "polygon(0 0, 0 0, -30% 100%, -30% 100%)" }}
          animate={{ clipPath: "polygon(0 0, 130% 0, 100% 100%, -30% 100%)" }}
          exit={{ clipPath: "polygon(130% 0, 130% 0, 100% 100%, 100% 100%)" }}
          transition={{ duration: 0.4, ease: [0.8, 0, 0.2, 1] }}
          className="fixed inset-0 z-[10005] pointer-events-none flex items-center justify-center overflow-hidden"
          style={{ background: wipe.to === "light" ? "#fbf8f1" : "#020617" }}
        >
          {wipe.to === "light" ? (
            <>
              <SpeedLines className="absolute inset-0 w-full h-full" inner={0.18} />
              <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: -6 }}
                transition={{ type: "spring", stiffness: 400, damping: 12, delay: 0.1 }}
              >
                <Starburst className="w-[min(80vw,520px)] h-[min(60vw,380px)]" points={18} strokeWidth={2.5}>
                  <div className="text-center">
                    <div className="font-sfx text-6xl md:text-8xl text-[#e60012] sfx-stroke">ドン!</div>
                    <div className="font-manga text-2xl md:text-4xl text-[#111] tracking-wider">MANGA MODE</div>
                  </div>
                </Starburst>
              </motion.div>
            </>
          ) : (
            <div className="text-center font-mono">
              <div className="font-cyber font-black text-4xl md:text-6xl text-cyan-300 glitch-auto tracking-[0.2em]" data-text="CYBER MODE" style={{ textShadow: "0 0 30px #22d3ee" }}>
                CYBER MODE
              </div>
              <div className="text-fuchsia-400 text-xs tracking-[0.5em] mt-3">&gt; RELOADING NEURAL SKIN…</div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ---------- Paper margin decorations (fixed, manga only) ---------- */
export function MangaPaper() {
  const manga = useManga();
  if (!manga) return null;
  return (
    <div className="fixed inset-0 pointer-events-none z-0 manga-paper" aria-hidden>
      <span className="absolute left-3 top-24 sfx-vertical font-sfx text-[11px] tracking-[0.4em] text-[#111]/40">ポートフォリオ・第二版</span>
      <span className="absolute right-3 bottom-10 sfx-vertical font-sfx text-[11px] tracking-[0.4em] text-[#111]/40">ゴー・ドゥック・アイン</span>
    </div>
  );
}

/* ---------- "To Be Continued" arrow ---------- */
export function ToBeContinued() {
  return (
    <motion.div
      initial={{ x: 120, opacity: 0 }}
      whileInView={{ x: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", stiffness: 120, damping: 14 }}
      className="tbc-arrow"
    >
      <span className="font-manga text-xl md:text-2xl tracking-wider">TO BE CONTINUED</span>
      <span className="font-sfx text-xs ml-2">つづく</span>
    </motion.div>
  );
}

/* ---------- Original V-fin mecha helmet emblem ---------- */
export function MechaEmblem({ className = "w-14 h-14" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M32 30 L8 6 L14 6 L32 22 L50 6 L56 6 Z" fill="#ffd400" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M16 30 Q32 18 48 30 L46 50 L32 58 L18 50 Z" fill="#fff" stroke="#111" strokeWidth="3" strokeLinejoin="round" />
      <path d="M22 36 L30 38 L30 42 L22 41 Z M42 36 L34 38 L34 42 L42 41 Z" fill="#1d4ed8" stroke="#111" strokeWidth="1.5" />
      <rect x="29" y="27" width="6" height="6" fill="#e60012" stroke="#111" strokeWidth="1.5" />
      <path d="M26 48 H38 M28 52 H36" stroke="#111" strokeWidth="2" />
    </svg>
  );
}
