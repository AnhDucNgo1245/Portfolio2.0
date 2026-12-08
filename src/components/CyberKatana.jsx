import { useId } from "react";
import { motion } from "framer-motion";

// Blade outline: straight spine, chisel (tanto) tip.
const BLADE = "M11.5 86 L11.5 15 L17 3 L17 86 Z";
const SPARKS = [
  { x: 17, y: 30, dx: 9, dy: -6, d: 0.1 },
  { x: 11, y: 52, dx: -10, dy: -3, d: 0.5 },
  { x: 17, y: 66, dx: 8, dy: 4, d: 0.9 },
  { x: 12, y: 22, dx: -7, dy: -8, d: 1.3 },
];
const blade = { transformBox: "fill-box", transformOrigin: "50% 100%" };

/** Neon mono-katana that drops in above a hovered nav link. */
export default function CyberKatana() {
  const id = useId().replace(/:/g, "");
  const g = (n) => `${id}-${n}`;

  return (
    <svg width="28" height="150" viewBox="0 0 28 150" fill="none" overflow="visible">
      <defs>
        <linearGradient id={g("blade")} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e879f9" />
          <stop offset="0.45" stopColor="#ffffff" />
          <stop offset="1" stopColor="#22d3ee" />
        </linearGradient>
        <linearGradient id={g("fade")} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="1" />
        </linearGradient>
        <filter id={g("glow")} x="-200%" y="-20%" width="500%" height="140%">
          <feGaussianBlur stdDeviation="2.4" />
        </filter>
      </defs>

      {/* ---------- BLADE (ignites upward from the guard) ---------- */}
      <motion.g
        initial={{ scaleY: 0 }}
        animate={{ scaleY: [0, 1.06, 1] }}
        transition={{ duration: 0.32, ease: "easeOut", delay: 0.05 }}
        style={blade}
      >
        {/* Outer aura */}
        <path d={BLADE} fill="#e879f9" opacity="0.75" filter={`url(#${g("glow")})`} />
        <path d={BLADE} fill="#22d3ee" opacity="0.5" filter={`url(#${g("glow")})`} transform="translate(1.5 0)" />

        {/* Chromatic aberration ghosts, flickering */}
        <motion.path
          d={BLADE}
          fill="#e879f9"
          animate={{ x: [-1.8, -0.6, -2.4, -1.2], opacity: [0.55, 0.25, 0.7, 0.4] }}
          transition={{ repeat: Infinity, duration: 0.24, ease: "linear" }}
        />
        <motion.path
          d={BLADE}
          fill="#22d3ee"
          animate={{ x: [1.8, 0.6, 2.4, 1.2], opacity: [0.4, 0.65, 0.3, 0.55] }}
          transition={{ repeat: Infinity, duration: 0.24, ease: "linear" }}
        />

        {/* Core blade */}
        <path d={BLADE} fill={`url(#${g("blade")})`} />
        <path d={BLADE} fill={`url(#${g("fade")})`} opacity="0.35" />
        {/* Hamon edge line */}
        <path d="M16.2 84 L16.2 6" stroke="#ffffff" strokeWidth="0.8" opacity="0.9" />

        {/* Energy flowing up the circuit groove */}
        <motion.path
          d="M13.4 84 L13.4 18"
          stroke="#020617"
          strokeWidth="0.9"
          strokeDasharray="4 3"
          animate={{ strokeDashoffset: [0, -14] }}
          transition={{ repeat: Infinity, duration: 0.45, ease: "linear" }}
          opacity="0.55"
        />
        <path d="M13.4 60 h2 M13.4 40 h2 M13.4 26 h1.5" stroke="#020617" strokeWidth="0.7" opacity="0.5" />

        {/* Glitch slice: a band of the blade jumps sideways now and then */}
        <motion.rect
          x="10.5"
          width="8"
          height="4"
          fill="#facc15"
          animate={{
            y: [50, 50, 28, 28, 70, 70],
            x: [10.5, 13.5, 10.5, 7.5, 10.5, 12.5],
            opacity: [0, 0.9, 0, 0.8, 0, 0.7],
          }}
          transition={{ repeat: Infinity, duration: 1.4, times: [0, 0.05, 0.1, 0.45, 0.5, 0.85], ease: "linear" }}
          style={{ mixBlendMode: "screen" }}
        />
      </motion.g>

      {/* ---------- SPARKS shedding off the edge ---------- */}
      {SPARKS.map((s, i) => (
        <motion.rect
          key={i}
          width="1.6"
          height="1.6"
          fill={i % 2 ? "#22d3ee" : "#facc15"}
          initial={{ x: s.x, y: s.y, opacity: 0 }}
          animate={{ x: [s.x, s.x + s.dx], y: [s.y, s.y + s.dy], opacity: [0, 1, 0] }}
          transition={{ repeat: Infinity, duration: 0.7, delay: s.d, repeatDelay: 0.6, ease: "easeOut" }}
        />
      ))}

      {/* ---------- GUARD (angular tsuba) ---------- */}
      <path d="M4 86 L9 83 L19 83 L24 86 L19 90 L9 90 Z" fill="#020617" stroke="#facc15" strokeWidth="1.2" />
      <path d="M7 86.5 H21" stroke="#e879f9" strokeWidth="0.8" opacity="0.8" />
      <motion.circle
        cx="14"
        cy="86.5"
        r="1.5"
        fill="#facc15"
        animate={{ opacity: [1, 0.3, 1] }}
        transition={{ repeat: Infinity, duration: 0.8 }}
        style={{ filter: "drop-shadow(0 0 3px #facc15)" }}
      />

      {/* ---------- HILT with LED charge bar ---------- */}
      <path d="M10.5 90 L17.5 90 L17 116 L11 116 Z" fill="#0b1224" stroke="#22d3ee" strokeWidth="0.9" />
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.rect
          key={i}
          x="12.2"
          y={93 + i * 4.4}
          width="3.6"
          height="2.4"
          fill={i < 2 ? "#e879f9" : "#22d3ee"}
          animate={{ opacity: [0.15, 1, 0.15] }}
          transition={{ repeat: Infinity, duration: 1, delay: (4 - i) * 0.12 }}
        />
      ))}
      {/* Wrap ridges */}
      <path d="M10.6 95 l-1.2 1.4 M17.4 95 l1.2 1.4 M10.8 104 l-1.2 1.4 M17.2 104 l1.2 1.4" stroke="#22d3ee" strokeWidth="0.8" opacity="0.7" />

      {/* ---------- POMMEL ---------- */}
      <path d="M10 116 L18 116 L19.5 119 L16 123 L12 123 L8.5 119 Z" fill="#020617" stroke="#facc15" strokeWidth="1" />
      <rect x="13" y="118" width="2" height="2" fill="#e879f9" style={{ filter: "drop-shadow(0 0 3px #e879f9)" }} />

      {/* ---------- DATA TAIL (binary trickling out of the pommel) ---------- */}
      <motion.g
        animate={{ y: [0, 10], opacity: [0.9, 0] }}
        transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
        fontFamily="monospace"
        fontSize="5"
        textAnchor="middle"
      >
        <text x="14" y="130" fill="#22d3ee">1</text>
        <text x="11" y="136" fill="#e879f9">0</text>
        <text x="17" y="139" fill="#22d3ee">1</text>
      </motion.g>
    </svg>
  );
}
