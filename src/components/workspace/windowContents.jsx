import { useEffect, useState } from "react";

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function useTicker(ms, fn) {
  useEffect(() => {
    const t = setInterval(fn, ms);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ms]);
}

/* ---------------- TERMINAL ---------------- */
const LOGS = [
  "> ssh root@night.city",
  "[OK] handshake 0x3F2A",
  "> npm run build",
  "✓ 1337 modules transformed",
  "[WARN] ICE detected :443",
  "> decrypt --key=********",
  "[OK] neural link stable",
  "> git push --force",
  "[ERR] firewall breach",
  "> ping arasaka.corp",
  "64 bytes ttl=42 t=3ms",
  "[OK] daemon spawned #2077",
  "> java -jar sword.jar",
  "[OK] unity scene loaded",
];

function lineColor(l) {
  if (l.startsWith("[OK]") || l.startsWith("✓")) return "text-lime-400";
  if (l.startsWith("[ERR]")) return "text-fuchsia-400";
  if (l.startsWith("[WARN]")) return "text-yellow-300";
  if (l.startsWith(">")) return "text-cyan-300";
  return "text-slate-400";
}

function TerminalContent() {
  const [lines, setLines] = useState(() => LOGS.slice(0, 5));
  useTicker(650, () => setLines((l) => [...l.slice(-5), pick(LOGS)]));
  return (
    <div className="p-2 leading-[1.55] h-[118px] overflow-hidden">
      {lines.map((l, i) => (
        <div key={i} className={`truncate ${lineColor(l)}`}>
          {l}
        </div>
      ))}
      <span className="inline-block w-1.5 h-3 bg-cyan-300 animate-pulse align-middle" />
    </div>
  );
}

/* ---------------- SYSTEM MONITOR ---------------- */
function SysMonContent() {
  const [vals, setVals] = useState(() => Array.from({ length: 6 }, () => Math.random()));
  useTicker(700, () => setVals((v) => v.map((x) => Math.min(1, Math.max(0.05, x + (Math.random() - 0.5) * 0.4)))));
  return (
    <div className="p-2 space-y-1">
      {vals.map((v, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-slate-500 w-9">CPU{i}</span>
          <div className="flex-1 h-2 bg-white/5 relative overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 transition-all duration-700"
              style={{
                width: `${v * 100}%`,
                background: v > 0.8 ? "#e879f9" : v > 0.55 ? "#facc15" : "#22d3ee",
                boxShadow: `0 0 8px ${v > 0.8 ? "#e879f9" : "#22d3ee"}`,
              }}
            />
          </div>
          <span className="w-8 text-right text-slate-300">{Math.round(v * 100)}%</span>
        </div>
      ))}
      <div className="flex justify-between pt-1 text-slate-500">
        <span>MEM 12.4/32G</span>
        <span className="text-yellow-300">TEMP 71°C</span>
      </div>
    </div>
  );
}

/* ---------------- NETWORK GRAPH ---------------- */
function NetContent() {
  const [pts, setPts] = useState(() => Array.from({ length: 32 }, () => Math.random()));
  useTicker(220, () => setPts((p) => [...p.slice(1), Math.min(1, Math.max(0, p[p.length - 1] + (Math.random() - 0.5) * 0.5))]));
  const W = 216, H = 64;
  const line = pts.map((v, i) => `${(i / (pts.length - 1)) * W},${H - v * (H - 6) - 3}`).join(" ");
  return (
    <div className="p-2">
      <svg width={W} height={H} className="block">
        <defs>
          <linearGradient id="netfill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#a3e635" stopOpacity="0.45" />
            <stop offset="1" stopColor="#a3e635" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[16, 32, 48].map((y) => (
          <line key={y} x1="0" x2={W} y1={y} y2={y} stroke="#ffffff10" />
        ))}
        <polygon points={`0,${H} ${line} ${W},${H}`} fill="url(#netfill)" />
        <polyline points={line} fill="none" stroke="#a3e635" strokeWidth="1.5" />
      </svg>
      <div className="flex justify-between mt-1 text-slate-400">
        <span>↓ {Math.round(pts[pts.length - 1] * 900 + 100)} Mb/s</span>
        <span className="text-lime-400">● LIVE</span>
      </div>
    </div>
  );
}

/* ---------------- CODE EDITOR ---------------- */
const CODE = [
  [["const ", "text-fuchsia-400"], ["dev", "text-cyan-300"], [" = {", "text-slate-300"]],
  [["  name: ", "text-slate-400"], ['"Ngo Duc Anh"', "text-lime-400"], [",", "text-slate-300"]],
  [["  stack: ", "text-slate-400"], ['["Java","React"]', "text-yellow-300"], [",", "text-slate-300"]],
  [["  coffee: ", "text-slate-400"], ["Infinity", "text-fuchsia-400"], [",", "text-slate-300"]],
  [["  hack", "text-cyan-300"], ["() { ", "text-slate-300"], ["return ", "text-fuchsia-400"], ["🔥", ""]],
  [["}", "text-slate-300"]],
  [["export default ", "text-fuchsia-400"], ["dev", "text-cyan-300"]],
];

function CodeContent() {
  const [n, setN] = useState(1);
  useTicker(520, () => setN((x) => (x >= CODE.length + 3 ? 1 : x + 1)));
  return (
    <div className="p-2 leading-[1.6]">
      {CODE.map((ln, i) => (
        <div
          key={i}
          className={`flex gap-2 transition-opacity ${i < n ? "opacity-100" : "opacity-0"} ${
            i === Math.min(n, CODE.length) - 1 ? "bg-cyan-400/10" : ""
          }`}
        >
          <span className="text-slate-600 w-3 text-right">{i + 1}</span>
          <span className="whitespace-pre">
            {ln.map(([t, c], j) => (
              <span key={j} className={c}>
                {t}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---------------- HEX DUMP ---------------- */
const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase();

function HexContent() {
  const [cells, setCells] = useState(() => Array.from({ length: 36 }, hex));
  const [hot, setHot] = useState(-1);
  useTicker(160, () => {
    const i = Math.floor(Math.random() * 36);
    setHot(i);
    setCells((c) => c.map((v, j) => (j === i ? hex() : v)));
  });
  return (
    <div className="p-2 grid grid-cols-6 gap-x-2 gap-y-0.5 text-center">
      {cells.map((c, i) => (
        <span key={i} className={i === hot ? "text-fuchsia-400 bg-fuchsia-500/20" : "text-slate-400"}>
          {c}
        </span>
      ))}
    </div>
  );
}

/* ---------------- RADAR ---------------- */
function RadarContent() {
  const [blips, setBlips] = useState(() => Array.from({ length: 4 }, () => [Math.random(), Math.random()]));
  useTicker(1800, () => setBlips((b) => [...b.slice(1), [Math.random(), Math.random()]]));
  return (
    <div className="p-3 flex items-center gap-3">
      <div className="relative w-[96px] h-[96px] rounded-full border border-yellow-400/40 overflow-hidden shrink-0">
        <div className="absolute inset-[16px] rounded-full border border-yellow-400/25" />
        <div className="absolute inset-[32px] rounded-full border border-yellow-400/20" />
        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-yellow-400/15" />
        <div className="absolute top-1/2 left-0 right-0 h-px bg-yellow-400/15" />
        <div className="absolute inset-0 radar-sweep" />
        {blips.map(([x, y], i) => (
          <span
            key={`${x}-${y}`}
            className="absolute w-1.5 h-1.5 rounded-full bg-yellow-300 shadow-[0_0_6px_#facc15] animate-ping"
            style={{ left: `${15 + x * 70}%`, top: `${15 + y * 70}%`, animationDelay: `${i * 0.3}s` }}
          />
        ))}
      </div>
      <div className="space-y-1 text-slate-400">
        <div className="text-yellow-300">TARGETS: {blips.length}</div>
        <div>RANGE 2.4km</div>
        <div>SECTOR 7-G</div>
        <div className="text-lime-400">TRACKING…</div>
      </div>
    </div>
  );
}

/* ---------------- ALERT ---------------- */
function AlertContent() {
  const [p, setP] = useState(12);
  const [ip, setIp] = useState("10.0.0.1");
  useTicker(120, () =>
    setP((x) => {
      if (x >= 100) {
        setIp(`${pick([172, 10, 192])}.${(Math.random() * 255) | 0}.${(Math.random() * 255) | 0}.${(Math.random() * 255) | 0}`);
        return 0;
      }
      return x + 1;
    }),
  );
  return (
    <div className="p-2 space-y-2">
      <div className="text-fuchsia-400 font-bold text-[11px] tracking-widest animate-pulse">⚠ INTRUSION DETECTED</div>
      <div className="text-slate-400">SRC: {ip}</div>
      <div className="h-2 bg-white/5 overflow-hidden">
        <div className="h-full bg-fuchsia-500 shadow-[0_0_10px_#e879f9]" style={{ width: `${p}%` }} />
      </div>
      <div className="flex justify-between text-slate-500">
        <span>TRACE {p}%</span>
        <span className="text-cyan-300">COUNTER-ICE ON</span>
      </div>
    </div>
  );
}

/* ---------------- AUDIO VISUALIZER ---------------- */
function AudioContent() {
  return (
    <div className="p-2">
      <div className="flex items-end gap-[3px] h-12">
        {Array.from({ length: 22 }).map((_, i) => (
          <span
            key={i}
            className="eq-bar flex-1 bg-gradient-to-t from-fuchsia-500 to-cyan-300"
            style={{ animationDelay: `${(i * 137) % 900}ms`, animationDuration: `${600 + ((i * 53) % 500)}ms` }}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-slate-400">
        <span className="truncate">♪ neon_rain.flac</span>
        <span className="text-fuchsia-400">2:07</span>
      </div>
    </div>
  );
}

// Ordered by priority: smaller screens only get the first few.
export const WINDOW_DEFS = [
  { id: "term", title: "terminal://root", w: 240, h: 150, accent: "#22d3ee", Content: TerminalContent },
  { id: "code", title: "dev.config.js", w: 236, h: 160, accent: "#e879f9", Content: CodeContent },
  { id: "sys", title: "sys_monitor", w: 220, h: 150, accent: "#facc15", Content: SysMonContent },
  { id: "net", title: "net.traffic", w: 232, h: 120, accent: "#a3e635", Content: NetContent },
  { id: "alert", title: "!! SECURITY", w: 220, h: 110, accent: "#e879f9", Content: AlertContent },
  { id: "radar", title: "radar.scan", w: 220, h: 130, accent: "#facc15", Content: RadarContent },
  { id: "hex", title: "mem_dump.hex", w: 200, h: 140, accent: "#22d3ee", Content: HexContent },
  { id: "audio", title: "synth.player", w: 210, h: 100, accent: "#e879f9", Content: AudioContent },
];
