import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { useActiveSection } from "./misc";

/* ---------- Katakana data rain (very faint, behind everything) ---------- */
export function DataRain() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    const glyphs = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789<>/$#";
    const size = 16;
    let w, h, cols, drops, id, last = 0;
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      cols = Math.ceil(w / size);
      drops = Array.from({ length: cols }, () => Math.random() * -60);
    };
    resize();
    window.addEventListener("resize", resize);
    const draw = (now) => {
      id = requestAnimationFrame(draw);
      if (now - last < 55 || document.hidden || document.documentElement.classList.contains("theme-light")) return; // ~18fps is plenty for rain
      last = now;
      ctx.fillStyle = "rgba(2, 6, 23, 0.12)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size - 2}px monospace`;
      for (let i = 0; i < cols; i++) {
        if (drops[i] < 0) {
          drops[i] += 1;
          continue;
        }
        const ch = glyphs[(Math.random() * glyphs.length) | 0];
        const y = drops[i] * size;
        ctx.fillStyle = i % 7 === 0 ? "#e879f9" : Math.random() > 0.96 ? "#ffffff" : "#22d3ee";
        ctx.fillText(ch, i * size, y);
        if (y > h && Math.random() > 0.975) drops[i] = Math.random() * -40;
        drops[i] += 1;
      }
    };
    id = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className="fixed inset-0 z-0 pointer-events-none opacity-[0.13] od-target" />;
}

/* ---------- Soft neon light that follows the mouse ---------- */
export function MouseSpotlight() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia?.("(pointer: fine)").matches) return;
    const move = (e) => {
      ref.current?.style.setProperty("--mx", `${e.clientX}px`);
      ref.current?.style.setProperty("--my", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, []);
  return <div ref={ref} className="mouse-spotlight" />;
}

/* ---------- Right-side scroll rail ---------- */
const RAIL = [
  { id: "home", label: "BOOT" },
  { id: "about", label: "IDENTITY" },
  { id: "skills", label: "ARSENAL" },
  { id: "projects", label: "MISSIONS" },
  { id: "achievements", label: "ARCHIVES" },
  { id: "footer", label: "UPLINK" },
];

export function SideRail() {
  const active = useActiveSection(RAIL.map((r) => r.id));
  const { scrollYProgress } = useScroll();
  const [pct, setPct] = useState(0);
  useEffect(() => scrollYProgress.on("change", (v) => setPct(Math.round(v * 100))), [scrollYProgress]);

  return (
    <div className="fixed right-5 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col items-end gap-4 font-mono">
      <div className="text-[9px] tracking-[0.3em] text-cyan-400/60 mb-2">{String(pct).padStart(3, "0")}%</div>
      {RAIL.map((r, i) => {
        const on = active === r.id || (!active && i === 0);
        return (
          <a key={r.id} href={`#${r.id}`} className="group flex items-center gap-3">
            <span
              className={`text-[9px] tracking-[0.3em] transition-all duration-300 ${
                on ? "text-fuchsia-300 opacity-100" : "text-slate-500 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0"
              }`}
            >
              {String(i).padStart(2, "0")} {r.label}
            </span>
            <span className="relative w-3 h-3 flex items-center justify-center">
              <span
                className={`w-2 h-2 rotate-45 border transition-all duration-300 ${
                  on ? "bg-fuchsia-400 border-fuchsia-300 shadow-[0_0_12px_#e879f9] scale-125" : "border-cyan-500/50 group-hover:border-cyan-300"
                }`}
              />
              {on && <span className="absolute inset-0 rotate-45 border border-fuchsia-400 animate-ping" />}
            </span>
          </a>
        );
      })}
    </div>
  );
}

/* ---------- Top scroll progress bar ---------- */
export function ScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });
  return (
    <motion.div
      style={{ scaleX, originX: 0 }}
      className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-yellow-300 shadow-[0_0_12px_#e879f9]"
    />
  );
}

/* ---------- OVERDRIVE easter egg (Konami code or the ⚡ nav button) ---------- */
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export function toggleOverdrive() {
  window.dispatchEvent(new Event("da-overdrive"));
}

export function Overdrive() {
  const [on, setOn] = useState(false);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    let seq = [];
    const onKey = (e) => {
      seq = [...seq, e.key.length === 1 ? e.key.toLowerCase() : e.key].slice(-KONAMI.length);
      if (seq.join() === KONAMI.join()) {
        seq = [];
        toggleOverdrive();
      }
    };
    const onToggle = () => {
      setOn((v) => !v);
      setFlash((f) => f + 1);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("da-overdrive", onToggle);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("da-overdrive", onToggle);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("overdrive", on);
  }, [on]);

  useEffect(() => {
    if (!flash) return;
    document.documentElement.classList.add("screen-shake");
    const t = setTimeout(() => document.documentElement.classList.remove("screen-shake"), 500);
    return () => clearTimeout(t);
  }, [flash]);

  return (
    <AnimatePresence>
      {flash > 0 && (
        <motion.div
          key={flash}
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 1.6 }}
          className="fixed inset-0 z-[9996] pointer-events-none flex items-center justify-center"
          style={{ background: on ? "radial-gradient(circle, #e879f955, transparent 70%)" : "radial-gradient(circle, #22d3ee44, transparent 70%)" }}
        >
          <div
            className="font-cyber font-black text-3xl md:text-6xl tracking-[0.2em] glitch-auto"
            data-text={on ? "OVERDRIVE // ON" : "OVERDRIVE // OFF"}
            style={{ color: on ? "#facc15" : "#22d3ee", textShadow: "0 0 30px currentColor" }}
          >
            {on ? "OVERDRIVE // ON" : "OVERDRIVE // OFF"}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
