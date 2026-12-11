import { useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { useManga } from "./fx/theme";

const loop = (duration, extra) => ({ repeat: Infinity, duration, ease: "easeInOut", ...extra });

/* ---- tiny animated scenes, one per hobby (viewBox 64×40) ---- */
function PingPong({ on, ink }) {
  return (
    <svg viewBox="0 0 64 40" className="w-full h-full">
      <line x1="32" y1="34" x2="32" y2="26" stroke={ink} strokeWidth="1.5" strokeDasharray="2 2" />
      <line x1="6" y1="34" x2="58" y2="34" stroke={ink} strokeWidth="2" />
      <g transform="rotate(-25 8 18)">
        <ellipse cx="8" cy="16" rx="5" ry="6" fill="#e60012" stroke={ink} strokeWidth="1.2" />
        <rect x="7" y="21" width="2" height="6" fill={ink} />
      </g>
      <g transform="rotate(25 56 18)">
        <ellipse cx="56" cy="16" rx="5" ry="6" fill="#1d4ed8" stroke={ink} strokeWidth="1.2" />
        <rect x="55" y="21" width="2" height="6" fill={ink} />
      </g>
      <motion.circle
        r="2.6"
        cy="18"
        fill="#fff"
        stroke={ink}
        strokeWidth="1"
        animate={on ? { cx: [14, 32, 50, 32, 14], cy: [17, 31, 17, 31, 17] } : { cx: 14, cy: 17 }}
        transition={loop(1.3, { ease: "linear" })}
      />
    </svg>
  );
}

function Basketball({ on, ink }) {
  return (
    <svg viewBox="0 0 64 40" className="w-full h-full">
      <rect x="50" y="4" width="2" height="30" fill={ink} />
      <rect x="40" y="4" width="12" height="9" fill="none" stroke={ink} strokeWidth="1.4" />
      <path d="M38 13 H48 L46 20 H40 Z" fill="none" stroke="#e60012" strokeWidth="1.4" />
      <line x1="4" y1="36" x2="60" y2="36" stroke={ink} strokeWidth="2" />
      <motion.g
        animate={on ? { y: [0, -20, 0], scaleY: [0.8, 1, 1, 0.8], scaleX: [1.15, 1, 1, 1.15] } : { y: 0 }}
        transition={loop(0.9, { ease: [0.3, 0, 0.7, 1] })}
        style={{ originX: "22px", originY: "36px" }}
      >
        <circle cx="22" cy="29" r="7" fill="#fb923c" stroke={ink} strokeWidth="1.3" />
        <path d="M15 29 H29 M22 22 V36 M17 24 Q22 29 17 34 M27 24 Q22 29 27 34" fill="none" stroke={ink} strokeWidth="0.9" />
      </motion.g>
    </svg>
  );
}

function Music({ on, ink, color }) {
  const bars = [0.5, 0.9, 0.35, 1, 0.6, 0.8, 0.4];
  return (
    <svg viewBox="0 0 64 40" className="w-full h-full">
      {bars.map((h, i) => (
        <motion.rect
          key={i}
          x={6 + i * 7.4}
          width="4.6"
          fill={i % 2 ? color : ink}
          initial={{ height: 30 * h * 0.6, y: 36 - 30 * h * 0.6 }}
          animate={
            on
              ? { height: [30 * h, 6 + 24 * ((h * 7) % 0.8), 30 * h], y: [36 - 30 * h, 30 - 24 * ((h * 7) % 0.8), 36 - 30 * h] }
              : { height: 30 * h * 0.6, y: 36 - 30 * h * 0.6 }
          }
          transition={loop(0.5 + (i % 3) * 0.17)}
        />
      ))}
      <motion.text
        x="48"
        y="12"
        fontSize="11"
        fill={ink}
        animate={on ? { y: [12, 2], opacity: [0, 1, 0] } : { opacity: 0 }}
        transition={loop(1.6, { ease: "easeOut" })}
      >
        ♪
      </motion.text>
    </svg>
  );
}

function Gaming({ on, ink, color }) {
  return (
    <svg viewBox="0 0 64 40" className="w-full h-full">
      <path
        d="M16 10 H48 C56 10 60 18 60 26 C60 34 54 36 50 32 L44 26 H20 L14 32 C10 36 4 34 4 26 C4 18 8 10 16 10 Z"
        fill="none"
        stroke={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <motion.path
        d="M14 15 V23 M10 19 H18"
        stroke={ink}
        strokeWidth="2.6"
        animate={on ? { x: [0, 1, 0, -1, 0], y: [0, 0, 1, 0, 0] } : {}}
        transition={loop(1.2, { ease: "linear" })}
      />
      {[
        [46, 15, "#e60012"],
        [51, 20, "#ffd400"],
        [41, 20, "#1d4ed8"],
        [46, 25, color],
      ].map(([cx, cy, c], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r="2.4"
          fill={c}
          stroke={ink}
          strokeWidth="0.8"
          animate={on ? { scale: [1, 0.6, 1], opacity: [1, 0.5, 1] } : {}}
          transition={loop(0.3, { repeatDelay: 1.2, delay: i * 0.35 })}
          style={{ originX: `${cx}px`, originY: `${cy}px` }}
        />
      ))}
      <motion.text
        x="20"
        y="7"
        fontSize="7"
        fontWeight="900"
        fill={color}
        animate={on ? { y: [8, 0], opacity: [0, 1, 0] } : { opacity: 0 }}
        transition={loop(1.4, { repeatDelay: 0.4, ease: "easeOut" })}
      >
        +1UP
      </motion.text>
    </svg>
  );
}

const HOBBIES = [
  { key: "tt", name: "Table Tennis", jp: "卓球", sfx: "ポン!", tag: "REFLEX_MODE", color: "#22d3ee", tone: "#bae6fd", Scene: PingPong },
  { key: "bb", name: "Basketball", jp: "バスケ", sfx: "ダン!", tag: "TEAM_PLAY", color: "#fb923c", tone: "#fed7aa", Scene: Basketball },
  { key: "mu", name: "Music", jp: "音楽", sfx: "♪♪♪", tag: "FOCUS_FUEL", color: "#e879f9", tone: "#fbcfe8", Scene: Music },
  { key: "gm", name: "Gaming", jp: "ゲーム", sfx: "ピコ!", tag: "PLAYER_ONE", color: "#a3e635", tone: "#d9f99d", Scene: Gaming },
];

function HobbyCard({ h, i, inView, manga }) {
  const [hover, setHover] = useState(false);
  const { Scene } = h;
  const ink = manga ? "#111" : h.color;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: manga ? (i % 2 ? 3 : -3) : 0 }}
      animate={inView ? { opacity: 1, y: 0, rotate: manga ? (i % 2 ? 1.2 : -1.2) : 0 } : {}}
      transition={{ delay: 0.15 + i * 0.08, type: "spring", stiffness: 260, damping: 20 }}
      whileHover={{ y: -6, rotate: 0, scale: 1.04 }}
      onHoverStart={() => setHover(true)}
      onHoverEnd={() => setHover(false)}
      className="hobby-card group relative cursor-default"
      style={{ "--c": h.color, "--tone": h.tone }}
    >
      {/* manga: SFX pops out on hover */}
      <AnimatePresence>
        {manga && hover && (
          <motion.span
            initial={{ scale: 0, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: -12, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 14 }}
            className="sfx absolute -top-5 -right-3 z-20 text-xl text-[#e60012] pointer-events-none"
          >
            {h.sfx}
          </motion.span>
        )}
      </AnimatePresence>

      <div className="hobby-inner relative overflow-hidden h-full">
        {/* cyber: scanline + corner ticks */}
        {!manga && (
          <>
            <span className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-[radial-gradient(circle_at_50%_0%,var(--c),transparent_70%)]" />
            <span className="absolute left-1 top-1 w-2 h-2 border-l border-t" style={{ borderColor: h.color }} />
            <span className="absolute right-1 bottom-1 w-2 h-2 border-r border-b" style={{ borderColor: h.color }} />
          </>
        )}
        <span className="hobby-jp absolute right-2 top-1.5 z-10 font-jp font-bold text-[9px] whitespace-nowrap">{h.jp}</span>
        <div className="relative h-14 px-2 pt-3">
          <Scene on={inView} ink={ink} color={h.color} />
        </div>
        <div className="relative px-2.5 pb-2.5 pt-1">
          <div className="hobby-name font-bold text-[11px] tracking-wider uppercase whitespace-nowrap">{h.name}</div>
          <div className="hobby-tag font-mono text-[8px] tracking-[0.2em] mt-0.5 flex items-center gap-1">
            <span className="w-1 h-1 rounded-full animate-pulse" style={{ background: h.color }} />
            {h.tag}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* "Sub_Routines": hobbies as little animated cards. */
export default function Hobbies() {
  const manga = useManga();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-40px" });

  return (
    <div ref={ref}>
      <div className="flex items-center gap-2 mb-3">
        {manga ? (
          <span className="chapter-label !mx-0 !text-xs !py-0.5">
            おまけ <span className="mx-1.5">·</span> SIDE QUESTS
          </span>
        ) : (
          <>
            <div className="w-4 h-[1px] bg-emerald-500/60" />
            <div className="text-[10px] text-emerald-400 font-mono tracking-[0.3em] uppercase">Sub_Routines</div>
            <span className="text-[9px] font-mono text-slate-600 tracking-widest">[{HOBBIES.length} RUNNING]</span>
          </>
        )}
        <div className={`flex-1 h-[1px] ${manga ? "bg-[#111] h-[2px]" : "bg-gradient-to-r from-emerald-500/40 to-transparent"}`} />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {HOBBIES.map((h, i) => (
          <HobbyCard key={h.key} h={h} i={i} inView={inView} manga={manga} />
        ))}
      </div>
    </div>
  );
}
