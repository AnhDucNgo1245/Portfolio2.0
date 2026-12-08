import { motion } from "framer-motion";

/* Small device illustrations for the project filters. They animate while active. */
const svg = { viewBox: "0 0 48 48", fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };

export function AllIcon({ active }) {
  return (
    <svg {...svg} className="w-full h-full">
      {[
        [8, 8],
        [26, 8],
        [8, 26],
        [26, 26],
      ].map(([x, y], i) => (
        <motion.rect
          key={i}
          x={x}
          y={y}
          width="14"
          height="14"
          rx="2"
          stroke="currentColor"
          strokeWidth="2.5"
          animate={active ? { fillOpacity: [0.1, 0.6, 0.1] } : { fillOpacity: 0.1 }}
          transition={{ repeat: active ? Infinity : 0, duration: 1.6, delay: i * 0.2 }}
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function LaptopIcon({ active }) {
  return (
    <svg {...svg} className="w-full h-full">
      <rect x="9" y="9" width="30" height="21" rx="2" stroke="currentColor" strokeWidth="2.5" />
      <path d="M4 35 H44 L41 39 H7 Z" stroke="currentColor" strokeWidth="2.5" fill="currentColor" fillOpacity="0.15" />
      <path d="M21 35 h6" stroke="currentColor" strokeWidth="2" />
      {/* screen content scrolls while active */}
      <clipPath id="lap-screen">
        <rect x="11" y="11" width="26" height="17" />
      </clipPath>
      <motion.g
        clipPath="url(#lap-screen)"
        animate={active ? { y: [0, -10, 0] } : { y: 0 }}
        transition={{ repeat: active ? Infinity : 0, duration: 2.4, ease: "easeInOut" }}
      >
        <rect x="13" y="13" width="22" height="4" rx="1" fill="currentColor" fillOpacity="0.55" />
        <rect x="13" y="19" width="10" height="6" rx="1" fill="currentColor" fillOpacity="0.3" />
        <rect x="25" y="19" width="10" height="6" rx="1" fill="currentColor" fillOpacity="0.3" />
        <rect x="13" y="27" width="22" height="2" rx="1" fill="currentColor" fillOpacity="0.3" />
        <rect x="13" y="31" width="16" height="2" rx="1" fill="currentColor" fillOpacity="0.3" />
      </motion.g>
    </svg>
  );
}

export function PhoneIcon({ active }) {
  return (
    <svg {...svg} className="w-full h-full">
      <rect x="15" y="4" width="18" height="40" rx="4" stroke="currentColor" strokeWidth="2.5" />
      <path d="M21 8 h6" stroke="currentColor" strokeWidth="2" />
      <motion.rect
        x="18"
        y="12"
        width="12"
        height="24"
        rx="1.5"
        fill="currentColor"
        animate={{ fillOpacity: active ? [0.15, 0.5, 0.15] : 0.15 }}
        transition={{ repeat: active ? Infinity : 0, duration: 1.4 }}
      />
      <circle cx="24" cy="40" r="1.5" fill="currentColor" />
      {/* signal waves */}
      {[0, 1].map((i) => (
        <motion.path
          key={i}
          d={i ? "M37 14 q5 6 0 12" : "M36 17 q3 3 0 6"}
          stroke="currentColor"
          strokeWidth="2"
          animate={active ? { opacity: [0, 1, 0] } : { opacity: 0.35 }}
          transition={{ repeat: active ? Infinity : 0, duration: 1.2, delay: i * 0.3 }}
        />
      ))}
    </svg>
  );
}

export function GamepadIcon({ active }) {
  return (
    <svg {...svg} className="w-full h-full">
      <path
        d="M14 15 H34 C40 15 44 20 44 27 C44 34 40 37 37 37 C34 37 32 33 30 31 H18 C16 33 14 37 11 37 C8 37 4 34 4 27 C4 20 8 15 14 15 Z"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <path d="M14 21 v8 M10 25 h8" stroke="currentColor" strokeWidth="2.5" />
      {[
        [33, 22, "#ef4444"],
        [37, 26, "#22c55e"],
      ].map(([cx, cy, col], i) => (
        <motion.circle
          key={i}
          cx={cx}
          cy={cy}
          r="2.4"
          fill={col}
          animate={active ? { scale: [1, 0.6, 1] } : { scale: 1 }}
          transition={{ repeat: active ? Infinity : 0, duration: 0.6, delay: i * 0.3 }}
          style={{ transformOrigin: `${cx}px ${cy}px` }}
        />
      ))}
    </svg>
  );
}

export function LiveIcon({ active }) {
  return (
    <svg {...svg} className="w-full h-full">
      <rect x="5" y="9" width="38" height="30" rx="3" stroke="currentColor" strokeWidth="2.5" />
      <path d="M5 16 H43" stroke="currentColor" strokeWidth="2" />
      <circle cx="10" cy="12.5" r="1.2" fill="currentColor" />
      <circle cx="14" cy="12.5" r="1.2" fill="currentColor" />
      {/* globe */}
      <circle cx="24" cy="28" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M17 28 h14 M24 21 c-3 4 -3 10 0 14 M24 21 c3 4 3 10 0 14" stroke="currentColor" strokeWidth="1.5" />
      {/* pulsing live dot */}
      <motion.circle
        cx="37"
        cy="21"
        r="3"
        fill="#22c55e"
        animate={{ scale: active ? [1, 1.6, 1] : 1, opacity: active ? [1, 0.5, 1] : 0.8 }}
        transition={{ repeat: active ? Infinity : 0, duration: 1 }}
        style={{ transformOrigin: "37px 21px" }}
      />
    </svg>
  );
}

export function CodeIcon({ active }) {
  return (
    <svg {...svg} className="w-full h-full">
      <motion.path
        d="M16 14 L6 24 L16 34"
        stroke="currentColor"
        strokeWidth="3"
        animate={active ? { x: [0, -3, 0] } : { x: 0 }}
        transition={{ repeat: active ? Infinity : 0, duration: 1.2 }}
      />
      <motion.path
        d="M32 14 L42 24 L32 34"
        stroke="currentColor"
        strokeWidth="3"
        animate={active ? { x: [0, 3, 0] } : { x: 0 }}
        transition={{ repeat: active ? Infinity : 0, duration: 1.2 }}
      />
      <path d="M27 10 L21 38" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
