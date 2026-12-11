import { useId, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import avatarImg from "../assets/avt-card.webp";
import { useManga } from "./fx/theme";
import { MechaEmblem, SpeedLines } from "./manga/MangaFx";
import { PROJECTS } from "../data/projects";

const spring = { stiffness: 140, damping: 16 };

// Lanyard geometry (px). The card hangs from its top-centre, so the clamp and
// the cable end always meet exactly at the slot whatever the drag / tilt.
const STAGE_W = 340;
const CX = STAGE_W / 2;
const ANCHOR_Y = 6;
const DROP = 78; // distance from anchor to the card's top edge at rest
const CLAMP_H = 18; // clamp sticks out this much above the card
const ROPE = DROP - CLAMP_H - ANCHOR_Y + 14; // a bit longer than the gap → natural sag

function cablePath([vx, vy]) {
  const ex = CX + vx;
  const ey = DROP - CLAMP_H + vy;
  const d = Math.hypot(ex - CX, ey - ANCHOR_Y);
  const sag = d < ROPE ? Math.sqrt(ROPE * ROPE - d * d) * 0.7 : 0;
  const mx = (CX + ex) / 2;
  const my = (ANCHOR_Y + ey) / 2 + sag;
  return `M ${CX} ${ANCHOR_Y} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

export default function IDCard() {
  const manga = useManga();
  const uid = useId().replace(/:/g, "");
  const [dragging, setDragging] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const swing = useSpring(useTransform(x, [-160, 160], [14, -14]), { stiffness: 110, damping: 9 });
  const rotateX = useSpring(useTransform(y, [-120, 120], [16, -16]), spring);
  const rotateY = useSpring(useTransform(x, [-120, 120], [-20, 20]), spring);
  const cable = useTransform([x, y], cablePath);
  const foilX = useTransform(x, [-120, 120], [0, 100]);
  const foil = useMotionTemplate`linear-gradient(115deg, transparent 20%, rgba(34,211,238,0.25) ${foilX}%, rgba(232,121,249,0.25) calc(${foilX}% + 12%), transparent 80%)`;

  return (
    <div className="relative flex flex-col items-center select-none" style={{ width: STAGE_W }}>
      {/* ---------- Cable ---------- */}
      <svg className="absolute left-0 top-0 pointer-events-none z-20" width={STAGE_W} height={DROP} overflow="visible" aria-hidden>
        {manga ? (
          <>
            <motion.path d={cable} fill="none" stroke="#111" strokeWidth="6" strokeLinecap="round" />
            <motion.path d={cable} fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="5 4" strokeLinecap="round" />
            {/* Nail */}
            <circle cx={CX} cy={ANCHOR_Y} r="7" fill="#fff" stroke="#111" strokeWidth="3" />
            <circle cx={CX - 2} cy={ANCHOR_Y - 2} r="1.6" fill="#111" />
          </>
        ) : (
          <>
            <defs>
              <filter id={`${uid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="3" />
              </filter>
            </defs>
            <motion.path d={cable} fill="none" stroke="#22d3ee" strokeWidth="7" opacity="0.6" filter={`url(#${uid}-glow)`} />
            <motion.path d={cable} fill="none" stroke="#0e7490" strokeWidth="4" strokeLinecap="round" />
            <motion.path d={cable} fill="none" stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round" />
            {/* Energy pulses travelling down the cable */}
            <motion.path d={cable} fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="2 16" className="cable-flow" />
            <motion.path d={cable} fill="none" stroke="#e879f9" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 23" className="cable-flow cable-flow-slow" />
            {/* Ceiling emitter */}
            <rect x={CX - 16} y={ANCHOR_Y - 10} width="32" height="10" rx="2" fill="#020617" stroke="#22d3ee" strokeWidth="1.2" />
            <circle cx={CX} cy={ANCHOR_Y} r="4" fill="#020617" stroke="#22d3ee" strokeWidth="1.5" />
            <circle cx={CX} cy={ANCHOR_Y} r="1.8" fill="#a5f3fc" className="animate-pulse" />
          </>
        )}
      </svg>

      <div style={{ height: DROP }} />

      {/* ---------- Hanging card (pivots from its top centre) ---------- */}
      <motion.div
        drag
        dragSnapToOrigin
        dragElastic={0.15}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 14 }}
        onDragStart={() => setDragging(true)}
        onDragEnd={() => setDragging(false)}
        style={{ x, y, rotate: swing, originX: 0.5, originY: 0, cursor: dragging ? "grabbing" : "grab" }}
        className="relative z-10"
      >
        <div className="card-sway" style={{ transformOrigin: "50% 0%" }}>
          <Clamp manga={manga} />
          <motion.div style={{ rotateX, rotateY, originX: 0.5, originY: 0, transformPerspective: 900 }}>
            {manga ? <MangaCard /> : <CyberCard foil={foil} />}
          </motion.div>
        </div>
      </motion.div>

      <p
        className={
          manga
            ? "mt-6 font-manga text-lg tracking-wider text-[#111] flex items-center gap-2"
            : "text-slate-500 text-[10px] mt-5 tracking-[0.4em] uppercase animate-pulse font-mono flex items-center gap-2"
        }
      >
        {manga ? (
          <>
            <span className="font-jp font-black text-[#e60012] text-sm">引っ張って!</span> DRAG ME
          </>
        ) : (
          <>
            <span className="w-1 h-3 bg-cyan-500/30" /> ✦ DRAG_TO_SWING ✦ <span className="w-1 h-3 bg-cyan-500/30" />
          </>
        )}
      </p>
    </div>
  );
}

/* ---------------- Clamp that holds the card ---------------- */
function Clamp({ manga }) {
  return (
    <svg
      className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none"
      style={{ top: -CLAMP_H }}
      width="40"
      height={CLAMP_H + 12}
      viewBox={`0 0 40 ${CLAMP_H + 12}`}
      aria-hidden
    >
      {manga ? (
        <>
          <rect x="15" y="0" width="10" height="9" rx="4" fill="#fff" stroke="#111" strokeWidth="2.5" />
          <rect x="7" y="7" width="26" height="20" rx="3" fill="#fff" stroke="#111" strokeWidth="3" />
          <rect x="13" y="13" width="14" height="5" rx="2" fill="#111" />
          <path d="M10 10 L14 10" stroke="#111" strokeWidth="1.5" />
        </>
      ) : (
        <>
          <rect x="17" y="0" width="6" height="8" fill="#0e7490" stroke="#22d3ee" strokeWidth="1" />
          <path d="M8 7 L32 7 L36 14 L32 26 L8 26 L4 14 Z" fill="#020617" stroke="#22d3ee" strokeWidth="1.5" />
          <circle cx="20" cy="16" r="4.5" fill="#0f172a" stroke="#22d3ee" strokeWidth="1" />
          <circle cx="20" cy="16" r="2" fill="#38bdf8" className="animate-pulse" />
          <path d="M9 14 L14 16 M31 14 L26 16" stroke="#e879f9" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
}

/* ---------------- DARK: holographic cyber ID ---------------- */
function Row({ label, value, accent }) {
  return (
    <div className="flex items-center gap-2 bg-slate-900/60 px-2 py-1.5 border border-white/5 rounded-sm min-w-0">
      <span className="text-[8px] text-cyan-600 tracking-[0.2em] w-10 shrink-0">{label}</span>
      <span className={`truncate ${accent ? "text-cyan-300" : "text-slate-200"}`}>{value}</span>
    </div>
  );
}

function CyberCard({ foil }) {
  return (
    <div className="group relative w-[272px] rounded-2xl overflow-hidden border border-cyan-400/60 bg-[#050e1a] shadow-[0_0_35px_rgba(6,182,212,0.35),inset_0_0_30px_rgba(6,182,212,0.08)]">
      {/* grid + scan */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.06)_1px,transparent_1px)] bg-[size:16px_16px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <motion.div
        animate={{ y: ["-20%", "520%"] }}
        transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut", repeatDelay: 0.8 }}
        className="absolute left-0 right-0 top-0 h-[2px] bg-cyan-300 shadow-[0_0_14px_#22d3ee] z-30 pointer-events-none"
      />
      {/* holographic foil that slides with the tilt */}
      <motion.div className="absolute inset-0 z-30 pointer-events-none mix-blend-screen" style={{ background: foil }} />

      {/* header + lanyard slot */}
      <div className="relative h-7 flex items-center justify-between px-3 bg-gradient-to-r from-cyan-500/20 via-transparent to-fuchsia-500/20 border-b border-cyan-500/30">
        <span className="text-[7px] font-mono tracking-[0.25em] text-cyan-300">NIGHT_CITY</span>
        <span className="absolute left-1/2 -translate-x-1/2 top-1.5 w-12 h-2.5 rounded-full bg-[#020617] border border-cyan-500/50 shadow-[inset_0_1px_3px_#000]" />
        <span className="text-[7px] font-mono tracking-[0.25em] text-fuchsia-300">DEV_ACCESS</span>
      </div>

      <div className="relative px-5 pt-5 pb-4 flex flex-col items-center">
        <div className="absolute top-3 left-3 text-[6px] font-mono text-cyan-500/50 leading-tight">
          LVL: 04<br />CLR: ALPHA
        </div>
        {/* chip */}
        <div className="absolute top-3 right-3 w-8 h-6 rounded-sm border border-yellow-300/60 bg-gradient-to-br from-yellow-200/30 to-yellow-600/20 grid grid-cols-3 gap-px p-0.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="border border-yellow-300/40 rounded-[1px]" />
          ))}
        </div>

        {/* avatar with reticles */}
        <div className="relative mt-2 mb-5">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 22, ease: "linear" }}
            className="absolute -inset-3 rounded-full border border-dashed border-cyan-400/50"
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
            className="absolute -inset-[18px] rounded-full border-2 border-t-fuchsia-400/70 border-r-transparent border-b-cyan-400/70 border-l-transparent"
          />
          <div className="absolute -inset-1 rounded-full bg-gradient-to-br from-cyan-500 to-fuchsia-500 blur-md opacity-40 group-hover:opacity-70 transition-opacity" />
          <img
            src={avatarImg}
            alt="Ngo Duc Anh"
            draggable={false}
            className="relative w-28 h-28 rounded-full object-cover object-[center_35%] border-2 border-cyan-300/80 bg-slate-900"
          />
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-2 py-px text-[7px] font-mono tracking-widest bg-[#020617] border border-lime-400/60 text-lime-300 rounded-sm flex items-center gap-1">
            <span className="w-1 h-1 rounded-full bg-lime-400 animate-ping" /> ONLINE
          </span>
        </div>

        <h2 className="font-cyber font-black text-[22px] tracking-[0.12em] text-white whitespace-nowrap drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]">
          NGO DUC ANH
        </h2>
        <p className="mt-1 mb-4 text-[9px] font-mono tracking-[0.3em] text-fuchsia-300">FULL-STACK // NETRUNNER</p>

        <div className="w-full space-y-1.5 text-[10px] font-mono mb-4">
          <Row label="MAIL" value="ngoducanhzza@gmail.com" />
          <Row label="GIT" value="AnhDucNgo1245" accent />
          <Row label="BASE" value="FPT University · Hanoi" />
        </div>

        {/* barcode + id */}
        <div className="w-full flex items-end justify-between">
          <div className="flex items-end gap-[1.5px] h-6">
            {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1, 2, 2, 1].map((w, i) => (
              <span key={i} className="bg-cyan-200/80 h-full" style={{ width: w }} />
            ))}
          </div>
          <div className="text-right">
            <div className="text-[7px] font-mono tracking-widest text-cyan-600">ID: CYBER-DEV-1245</div>
            <div className="text-[8px] font-mono tracking-widest text-lime-300 animate-pulse">UPLINK STABLE</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- LIGHT: manga character profile card ---------------- */
// Factual profile fields only — no self-given scores.
const PROFILE = [
  { k: "CLASS", jp: "職業", v: "Full-Stack Developer" },
  { k: "ARMS", jp: "武器", v: "React · Next · Nest · Three.js" },
  { k: "MISSIONS", jp: "任務", v: `${PROJECTS.length} projects cleared` },
  { k: "LANG", jp: "言語", v: "VI · EN (IELTS 6.5) · JP (learning)" },
];

function MangaCard() {
  return (
    <div className="relative w-[272px] bg-white border-[3px] border-[#111] shadow-[7px_7px_0_#111]">
      {/* header */}
      <div className="relative h-9 bg-[#111] flex items-center justify-between px-3">
        <span className="font-manga text-white text-lg tracking-wider">CHARACTER FILE</span>
        <span className="absolute left-1/2 -translate-x-1/2 top-1 w-12 h-2.5 rounded-full bg-[#f7f3ea] border-2 border-[#111]" />
        <span className="font-manga text-[#ffd400] text-base">No.001</span>
      </div>

      {/* portrait panel with concentration lines */}
      <div className="relative h-[150px] border-b-[3px] border-[#111] overflow-hidden bg-white">
        <SpeedLines className="absolute inset-0 w-full h-full opacity-60" inner={0.42} count={70} />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(17,17,17,0.18)_1px,transparent_1.3px)] bg-[size:5px_5px]" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative">
            <img
              src={avatarImg}
              alt="Ngo Duc Anh"
              draggable={false}
              className="w-28 h-28 rounded-full object-cover object-[center_35%] border-[4px] border-[#111] grayscale contrast-125 bg-white"
            />
            <span className="absolute inset-0 rounded-full bg-[radial-gradient(rgba(17,17,17,0.3)_1px,transparent_1.4px)] bg-[size:4px_4px] mix-blend-multiply" />
          </div>
        </div>
        <MechaEmblem className="absolute left-2 top-2 w-11 h-11 -rotate-12" />
        <span className="absolute right-2 bottom-2 font-sfx text-xl text-[#e60012] [-webkit-text-stroke:4px_#111] [paint-order:stroke_fill] rotate-6">
          キリッ
        </span>
      </div>

      <div className="px-4 pt-3 pb-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-manga text-[34px] leading-none text-[#111] whitespace-nowrap">NGO DUC ANH</h2>
            <p className="font-jp font-black text-[11px] tracking-[0.15em] text-[#e60012] mt-0.5">ゴー・ドゥック・アイン</p>
          </div>
        </div>
        <span className="inline-block mt-2 mb-3 px-2 py-0.5 bg-[#ffd400] border-2 border-[#111] font-manga text-sm tracking-wider text-[#111] -rotate-2 shadow-[2px_2px_0_#111]">
          FULL-STACK PILOT
        </span>

        {/* Profile sheet */}
        <dl className="border-2 border-[#111] divide-y-2 divide-[#111]">
          {PROFILE.map((f, i) => (
            <motion.div
              key={f.k}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              className="grid grid-cols-[70px_1fr]"
            >
              <dt className="bg-[#111] text-white px-2 py-1 flex flex-col justify-center leading-none">
                <span className="font-manga text-[13px] tracking-wider">{f.k}</span>
                <span className="font-jp text-[8px] text-[#ffd400] mt-0.5">{f.jp}</span>
              </dt>
              <dd className="px-2 py-1 font-jp font-bold text-[11px] text-[#111] leading-snug flex items-center">{f.v}</dd>
            </motion.div>
          ))}
        </dl>

        <div className="mt-3 pt-2 border-t-2 border-dashed border-[#111] flex items-center justify-between">
          <span className="font-jp text-[10px] font-bold text-[#111]">FPT大学 · ハノイ</span>
          <span className="hanko !text-[13px] rotate-[-10deg]">認証</span>
        </div>
      </div>
    </div>
  );
}
