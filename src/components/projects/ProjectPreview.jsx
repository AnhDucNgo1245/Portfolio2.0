import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

/*
 * Illustrative, animated mock-ups of each project (no screenshots needed).
 * Each preview hints at what the app actually does.
 */

function useTick(ms) {
  const [t, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((v) => v + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return t;
}

function palette(manga, accent) {
  return manga
    ? { bg: "#ffffff", panel: "#f7f3ea", line: "#111111", text: "#111111", muted: "#9ca3af", accent }
    : { bg: "#030a16", panel: "#0b1628", line: "rgba(148,163,184,0.25)", text: "#e2e8f0", muted: "#475569", accent };
}

/* ------------------------------ Frames ------------------------------ */
function BrowserFrame({ url, c, children }) {
  return (
    <div className="pv-frame w-full h-full flex flex-col overflow-hidden" style={{ background: c.bg, border: `2px solid ${c.line}` }}>
      <div className="h-7 shrink-0 flex items-center gap-2 px-3" style={{ background: c.panel, borderBottom: `2px solid ${c.line}` }}>
        <span className="flex gap-1">
          <i className="w-2 h-2 rounded-full bg-[#ff5f57]" />
          <i className="w-2 h-2 rounded-full bg-[#febc2e]" />
          <i className="w-2 h-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="flex-1 mx-2 h-4 rounded-sm px-2 text-[9px] font-mono flex items-center truncate" style={{ background: c.bg, color: c.muted, border: `1px solid ${c.line}` }}>
          🔒 {url}
        </span>
      </div>
      <div className="relative flex-1 min-h-0 p-3">{children}</div>
    </div>
  );
}

function PhoneFrame({ c, children }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="pv-frame relative h-full aspect-[9/17] rounded-[26px] p-2" style={{ background: c.panel, border: `3px solid ${c.line}` }}>
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-16 h-3 rounded-full z-10" style={{ background: c.line }} />
        <div className="relative w-full h-full rounded-[20px] overflow-hidden" style={{ background: c.bg }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function ArcadeFrame({ c, children }) {
  return (
    <div className="pv-frame w-full h-full flex flex-col overflow-hidden" style={{ background: c.bg, border: `2px solid ${c.line}` }}>
      <div className="h-7 shrink-0 flex items-center justify-between px-3 font-mono text-[10px]" style={{ background: c.panel, color: c.text, borderBottom: `2px solid ${c.line}` }}>
        <span>▶ PLAYER 1</span>
        <span style={{ color: c.accent }}>RULES OBEYED: ★★★</span>
      </div>
      <div className="relative flex-1 min-h-0">{children}</div>
    </div>
  );
}

/* ------------------------------ Scenes ------------------------------ */
function Seats({ c }) {
  const t = useTick(650);
  const booked = useMemo(() => {
    const s = new Set();
    for (let i = 0; i < 14 + (t % 12); i++) s.add((i * 37 + t * 11) % 60);
    return s;
  }, [t]);
  const pick = (t * 7) % 60;
  return (
    <div className="h-full flex flex-col items-center">
      <div className="w-2/3 h-2 rounded-b-full mb-1" style={{ background: c.accent, opacity: 0.7 }} />
      <div className="text-[8px] font-mono tracking-[0.4em] mb-3" style={{ color: c.muted }}>SCREEN</div>
      <div className="grid grid-cols-12 gap-1.5 w-full max-w-[360px]">
        {Array.from({ length: 60 }).map((_, i) => (
          <motion.span
            key={i}
            animate={{ scale: i === pick ? [1, 1.4, 1] : 1 }}
            transition={{ duration: 0.4 }}
            className="aspect-square rounded-t-md"
            style={{
              background: i === pick ? "#facc15" : booked.has(i) ? c.accent : "transparent",
              border: `1.5px solid ${booked.has(i) || i === pick ? c.line : c.muted}`,
            }}
          />
        ))}
      </div>
      <div className="mt-auto w-full flex justify-between text-[9px] font-mono" style={{ color: c.text }}>
        <span>ROOM 03 · 19:30</span>
        <span style={{ color: c.accent }}>{booked.size} BOOKED</span>
      </div>
    </div>
  );
}

function Shop({ c }) {
  const t = useTick(1100);
  const active = t % 3;
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <div className="h-2.5 w-20 rounded-sm" style={{ background: c.text, opacity: 0.8 }} />
        <div className="relative text-sm" style={{ color: c.text }}>
          🛒
          <motion.span
            key={t}
            initial={{ scale: 1.8 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-3 min-w-4 h-4 px-1 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
            style={{ background: c.accent }}
          >
            {t % 9 + 1}
          </motion.span>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 flex-1 min-h-0">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col p-1.5" style={{ background: c.panel, border: `1.5px solid ${c.line}` }}>
            <div
              className="flex-1 min-h-0 mb-1.5"
              style={{ background: `repeating-linear-gradient(135deg, ${c.accent}55 0 6px, transparent 6px 12px)`, border: `1px solid ${c.line}` }}
            />
            <div className="h-1.5 w-4/5 rounded-sm mb-1" style={{ background: c.text, opacity: 0.6 }} />
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-mono font-bold" style={{ color: c.accent }}>${(i + 2) * 19}</span>
              <motion.span
                animate={{ scale: active === i ? [1, 1.25, 1] : 1 }}
                className="text-[8px] font-mono px-1.5 py-px text-white"
                style={{ background: active === i ? "#22c55e" : c.accent }}
              >
                {active === i ? "ADDED" : "ADD"}
              </motion.span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Table({ c }) {
  const t = useTick(700);
  const rows = ["COIL-A12", "SHEET-09", "PIPE-33", "BEAM-H7", "COIL-B04", "ROD-115"];
  return (
    <div className="h-full flex flex-col text-[9px] font-mono" style={{ color: c.text }}>
      <div className="grid grid-cols-[1.3fr_1fr_0.8fr] gap-2 pb-1 mb-1 font-bold" style={{ borderBottom: `1.5px solid ${c.line}`, color: c.muted }}>
        <span>SKU</span>
        <span>STOCK (t)</span>
        <span>STATUS</span>
      </div>
      {rows.map((r, i) => {
        const hot = t % rows.length === i;
        const inbound = (t + i) % 3 === 0;
        return (
          <div key={r} className="grid grid-cols-[1.3fr_1fr_0.8fr] gap-2 items-center py-1 px-1 transition-colors" style={{ background: hot ? `${c.accent}33` : "transparent" }}>
            <span>{r}</span>
            <div className="h-1.5 rounded-sm" style={{ background: c.panel, border: `1px solid ${c.line}` }}>
              <div className="h-full transition-all duration-700" style={{ width: `${30 + ((t * 13 + i * 29) % 65)}%`, background: c.accent }} />
            </div>
            <span className="px-1 text-center text-white text-[8px]" style={{ background: inbound ? "#22c55e" : "#f97316" }}>
              {inbound ? "IN" : "OUT"}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function Chart({ c }) {
  const [pts, setPts] = useState(() => Array.from({ length: 18 }, () => 0.3 + Math.random() * 0.5));
  useEffect(() => {
    const id = setInterval(() => setPts((p) => [...p.slice(1), Math.min(0.95, Math.max(0.05, p[p.length - 1] + (Math.random() - 0.5) * 0.35))]), 600);
    return () => clearInterval(id);
  }, []);
  const W = 300, H = 120;
  const line = pts.map((v, i) => `${(i / (pts.length - 1)) * W},${H - v * H}`).join(" ");
  const last = pts[pts.length - 1];
  const mood = last > 0.66 ? "😄" : last > 0.4 ? "🙂" : last > 0.2 ? "😐" : "😢";
  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-2 text-[9px] font-mono" style={{ color: c.text }}>
        <span>EMOTION · LAST 18 ENTRIES</span>
        <span className="text-lg leading-none">{mood}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="flex-1 w-full" preserveAspectRatio="none">
        {[0.25, 0.5, 0.75].map((y) => (
          <line key={y} x1="0" x2={W} y1={H * y} y2={H * y} stroke={c.muted} strokeOpacity="0.4" strokeDasharray="3 4" />
        ))}
        <polygon points={`0,${H} ${line} ${W},${H}`} fill={c.accent} fillOpacity="0.18" />
        <polyline points={line} fill="none" stroke={c.accent} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex gap-1.5 mt-2">
        {["joy", "calm", "stress", "focus"].map((k, i) => (
          <span key={k} className="text-[8px] font-mono px-1.5 py-px" style={{ border: `1px solid ${c.line}`, color: c.text, background: i === Math.floor(last * 4) % 4 ? `${c.accent}44` : "transparent" }}>
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}

function Todo({ c }) {
  const t = useTick(800);
  const items = ["Design schema", "Build API", "Write tests", "Fix bug #42", "Deploy 🚀"];
  const done = t % (items.length + 2);
  return (
    <div className="h-full flex flex-col gap-1.5">
      {items.map((it, i) => {
        const ok = i < done;
        return (
          <div key={it} className="flex items-center gap-2 px-2 py-1.5 text-[10px] font-mono" style={{ background: c.panel, border: `1.5px solid ${c.line}`, color: c.text }}>
            <span className="w-3.5 h-3.5 flex items-center justify-center text-[9px] text-white" style={{ background: ok ? c.accent : "transparent", border: `1.5px solid ${c.line}` }}>
              {ok ? "✓" : ""}
            </span>
            <span style={{ textDecoration: ok ? "line-through" : "none", opacity: ok ? 0.5 : 1 }}>{it}</span>
          </div>
        );
      })}
      <div className="mt-auto h-1.5" style={{ background: c.panel, border: `1px solid ${c.line}` }}>
        <div className="h-full transition-all duration-500" style={{ width: `${(Math.min(done, items.length) / items.length) * 100}%`, background: c.accent }} />
      </div>
    </div>
  );
}

function Calendar({ c }) {
  const t = useTick(900);
  const events = useMemo(() => new Set([3, 8, 12, 17, 22, 26, (t * 5) % 35, (t * 11) % 35]), [t]);
  return (
    <div className="h-full flex flex-col">
      <div className="flex justify-between text-[9px] font-mono mb-1.5" style={{ color: c.text }}>
        <span className="font-bold">SCHOOL EVENTS</span>
        <span style={{ color: c.accent }}>{events.size} upcoming</span>
      </div>
      <div className="grid grid-cols-7 gap-1 flex-1">
        {"MTWTFSS".split("").map((d, i) => (
          <span key={i} className="text-[8px] font-mono text-center" style={{ color: c.muted }}>{d}</span>
        ))}
        {Array.from({ length: 35 }).map((_, i) => (
          <span key={i} className="relative text-[8px] font-mono p-0.5" style={{ border: `1px solid ${c.line}`, color: c.text }}>
            {(i % 31) + 1}
            {events.has(i) && (
              <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute left-0.5 right-0.5 bottom-0.5 h-1.5" style={{ background: c.accent }} />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function Radar({ c }) {
  const t = useTick(1300);
  const hearts = [0, 1, 2].map((k) => {
    const a = t * 0.9 + k * ((Math.PI * 2) / 3);
    const r = 18 + ((t * 7 + k * 13) % 22);
    return { x: 50 + Math.cos(a) * r, y: 48 + Math.sin(a) * r * 0.9, k };
  });
  return (
    <div className="relative w-full h-full">
      {[0, 0.6, 1.2].map((d) => (
        <span key={d} className="absolute left-1/2 top-[48%] w-[80%] aspect-square -translate-x-1/2 -translate-y-1/2">
          <motion.span
            className="block w-full h-full rounded-full"
            style={{ border: `2px solid ${c.accent}` }}
            initial={{ scale: 0.1, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 0 }}
            transition={{ repeat: Infinity, duration: 1.8, delay: d, ease: "easeOut" }}
          />
        </span>
      ))}
      <span className="absolute left-1/2 top-[48%] w-[80%] aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed" style={{ borderColor: c.muted }} />
      <span className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full" style={{ background: c.text }} />
      <AnimatePresence>
        {hearts.map((h) => (
          <motion.span
            key={`${t}-${h.k}`}
            initial={{ scale: 0, opacity: 0, x: "-50%", y: "-50%" }}
            animate={{ scale: 1, opacity: 1, x: "-50%", y: "-50%" }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute text-base"
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
          >
            💗
          </motion.span>
        ))}
      </AnimatePresence>
      <div className="absolute bottom-3 inset-x-0 text-center font-mono text-[9px]" style={{ color: c.text }}>
        BLE SCAN · RADIUS <b style={{ color: c.accent }}>10m</b>
      </div>
      <div className="absolute top-6 inset-x-0 text-center font-mono text-[10px] font-bold" style={{ color: c.accent }}>
        {hearts.length} NEARBY
      </div>
    </div>
  );
}

function Road({ c }) {
  const t = useTick(1200);
  const light = ["#ef4444", "#facc15", "#22c55e"][t % 3];
  const lane = t % 4 < 2 ? "38%" : "58%";
  return (
    <div className="relative w-full h-full overflow-hidden" style={{ background: c.panel }}>
      {/* road (perspective trapezoid) */}
      <div className="absolute inset-x-0 bottom-0 h-full" style={{ clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)", background: c.manga ? "#d4d4d4" : "#1e293b" }} />
      <div className="road-dash absolute left-1/2 -translate-x-1/2 bottom-0 w-[3%] h-full" style={{ clipPath: "polygon(35% 0, 65% 0, 100% 100%, 0 100%)" }} />
      {/* car */}
      <motion.div
        animate={{ left: lane }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
        className="absolute bottom-4 w-[14%] aspect-[3/4] -translate-x-1/2"
      >
        <div className="w-full h-full rounded-md" style={{ background: c.accent, border: `2px solid ${c.line === "#111111" ? "#111" : "#0f172a"}` }}>
          <div className="mx-[15%] mt-[15%] h-[25%] rounded-sm bg-sky-200/80" />
        </div>
      </motion.div>
      {/* traffic light */}
      <div className="absolute right-4 top-4 flex flex-col gap-1 p-1 rounded-md" style={{ background: "#111", border: "2px solid #111" }}>
        {["#ef4444", "#facc15", "#22c55e"].map((col) => (
          <span key={col} className="w-3 h-3 rounded-full" style={{ background: col, opacity: col === light ? 1 : 0.2, boxShadow: col === light ? `0 0 8px ${col}` : "none" }} />
        ))}
      </div>
      <div className="absolute left-3 top-3 px-1.5 py-0.5 text-[9px] font-mono font-bold text-white" style={{ background: light === "#ef4444" ? "#ef4444" : "#16a34a" }}>
        {light === "#ef4444" ? "STOP!" : light === "#facc15" ? "SLOW" : "GO"}
      </div>
    </div>
  );
}

const SCENES = { seats: Seats, shop: Shop, table: Table, chart: Chart, todo: Todo, calendar: Calendar, radar: Radar, road: Road };

export default function ProjectPreview({ project, manga }) {
  const c = { ...palette(manga, project.color), manga };
  const Scene = SCENES[project.preview] || Shop;
  const live = project.links.find((l) => /website/i.test(l.label));
  const repo = project.links.find((l) => l.href.includes("github.com"));
  const url = (live?.href || repo?.href || `localhost:3000/${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`).replace(/^https?:\/\//, "");

  if (project.kind === "mobile") return <PhoneFrame c={c}><Scene c={c} /></PhoneFrame>;
  if (project.kind === "game") return <ArcadeFrame c={c}><Scene c={c} /></ArcadeFrame>;
  return <BrowserFrame url={url} c={c}><Scene c={c} /></BrowserFrame>;
}
