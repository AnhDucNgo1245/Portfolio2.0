import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useManga } from "../fx/theme";
import { Sfx, SpeedLines, Starburst } from "../manga/MangaFx";

/* One-shot overlays fired by the 3D scene (slash, landing, boost, arrival). */
function Burst({ fx }) {
  const { type, x, y, size } = fx;
  const at = { left: x, top: y };
  if (type === "slash")
    return (
      <>
        {/* impact frame: two hard black/white flashes */}
        <motion.div
          className="fixed inset-0 z-[10007] pointer-events-none mix-blend-difference bg-white"
          initial={{ opacity: 1 }}
          animate={{ opacity: [1, 0, 1, 0] }}
          transition={{ duration: 0.22, times: [0, 0.3, 0.55, 1] }}
        />
        <motion.div
          className="fixed z-[10007] pointer-events-none h-[6px] bg-[#111]"
          style={{ ...at, width: size * 1.6, marginLeft: -size * 0.8, rotate: -32, boxShadow: "0 0 0 3px #fff" }}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
          transition={{ duration: 0.55, times: [0, 0.25, 1] }}
        />
        <motion.div
          className="fixed z-[10007] pointer-events-none"
          style={{ left: x - size * 0.1, top: y - size * 0.55 }}
          initial={{ scale: 0.3, rotate: -18, opacity: 0 }}
          animate={{ scale: [0.3, 1.25, 1], rotate: -12, opacity: [0, 1, 1, 0] }}
          transition={{ duration: 0.9, times: [0, 0.2, 0.75, 1] }}
        >
          <Sfx text="ズバッ!" className="text-6xl md:text-7xl" />
        </motion.div>
      </>
    );
  if (type === "land")
    return (
      <>
        <motion.div
          className="fixed z-[10006] pointer-events-none"
          style={{
            left: x - size,
            top: y - size * 0.6,
            width: size * 2,
            height: size * 2,
            WebkitMaskImage: "radial-gradient(closest-side, #000 45%, transparent 100%)",
            maskImage: "radial-gradient(closest-side, #000 45%, transparent 100%)",
          }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: [0, 0.9, 0], scale: [0.6, 1, 1.15] }}
          transition={{ duration: 0.7 }}
        >
          <SpeedLines className="w-full h-full" inner={0.3} count={60} />
        </motion.div>
        <motion.div
          className="fixed z-[10007] pointer-events-none"
          style={{ left: x - size * 0.62 - 130, top: y + size * 0.12 }}
          initial={{ scale: 0, rotate: -14 }}
          animate={{ scale: [0, 1.15, 1, 1], opacity: [1, 1, 1, 0] }}
          transition={{ duration: 1.1, times: [0, 0.2, 0.8, 1] }}
        >
          <Starburst className="w-[260px] h-[150px]" points={16} strokeWidth={3}>
            <Sfx text="ドーン!" className="text-5xl" />
          </Starburst>
        </motion.div>
      </>
    );
  if (type === "scan" && fx.rect) {
    const r = fx.rect;
    const corner = "absolute w-5 h-5 border-[#22d3ee]";
    return (
      <motion.div
        className="fixed z-[10006] pointer-events-none"
        style={{ left: r.left - 8, top: r.top - 8, width: r.width + 16, height: r.height + 16, filter: "drop-shadow(0 0 6px #22d3ee)" }}
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: [0, 1, 1, 0], scale: [1.08, 1, 1, 1] }}
        transition={{ duration: 1.6, times: [0, 0.15, 0.8, 1] }}
      >
        <span className={`${corner} left-0 top-0 border-l-2 border-t-2`} />
        <span className={`${corner} right-0 top-0 border-r-2 border-t-2`} />
        <span className={`${corner} left-0 bottom-0 border-l-2 border-b-2`} />
        <span className={`${corner} right-0 bottom-0 border-r-2 border-b-2`} />
        <span className="absolute -top-6 left-0 font-mono text-[10px] tracking-[0.3em] text-[#22d3ee] bg-[#020617]/80 px-2 py-0.5">
          ◢ TARGET LOCKED
        </span>
      </motion.div>
    );
  }
  if (type === "point" && fx.rect) {
    const r = fx.rect;
    const right = x > r.left + r.width / 2;
    return (
      <motion.div
        className="fixed z-[10007] pointer-events-none"
        style={{ left: right ? r.left + r.width - 150 : r.left - 10, top: r.top - 46 }}
        initial={{ scale: 0, rotate: right ? 14 : -14 }}
        animate={{ scale: [0, 1.2, 1, 1], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 1.2, times: [0, 0.18, 0.8, 1] }}
      >
        <Sfx text="ビシッ!" className="text-5xl" />
      </motion.div>
    );
  }
  if (type === "cheer")
    return document.documentElement.classList.contains("theme-light") ? (
      <motion.div
        className="fixed z-[10007] pointer-events-none"
        style={{ left: x - 110, top: y - size * 0.62 }}
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: [0, 1.15, 1, 1], opacity: [1, 1, 1, 0] }}
        transition={{ duration: 1.5, times: [0, 0.15, 0.8, 1] }}
      >
        <Starburst className="w-[220px] h-[120px]" points={12} strokeWidth={3}>
          <Sfx text="キラーン!" className="text-4xl" color="#1f4fd8" />
        </Starburst>
      </motion.div>
    ) : (
      <motion.div
        className="fixed z-[10007] pointer-events-none font-cyber font-black text-xs tracking-[0.3em] whitespace-nowrap px-3 py-1.5 border"
        style={{ left: x - 120, top: y - size * 0.42, color: "#ffd400", borderColor: "#ffd400", background: "rgba(2,6,23,0.8)", textShadow: "0 0 10px #ffd400" }}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -10] }}
        transition={{ duration: 1.8, times: [0, 0.12, 0.8, 1] }}
      >
        ★ ACHIEVEMENT UNLOCKED
      </motion.div>
    );
  if (type === "boost" || type === "arrive")
    return (
      <>
        <motion.div
          className="fixed z-[10006] pointer-events-none h-[2px]"
          style={{
            left: x - size * 0.9,
            top: y + size * 0.08,
            width: size * 1.8,
            background: "linear-gradient(90deg, transparent, #22d3ee, #ff2bd6, transparent)",
            boxShadow: "0 0 14px #22d3ee",
          }}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: [0, 1.2], opacity: [1, 0] }}
          transition={{ duration: 0.6 }}
        />
        <motion.div
          className="fixed z-[10007] pointer-events-none font-cyber font-black text-sm tracking-[0.3em] whitespace-nowrap px-2 py-1 border"
          style={{
            left: x - 70,
            top: y - size * 0.32,
            color: type === "boost" ? "#ffd400" : "#22d3ee",
            borderColor: "currentColor",
            background: "rgba(2,6,23,0.75)",
            textShadow: "0 0 10px currentColor",
          }}
          initial={{ opacity: 0, x: -20, skewX: -20 }}
          animate={{ opacity: [0, 1, 1, 0], x: [-20, 0, 0, 30], skewX: [-20, 0, 0, 20] }}
          transition={{ duration: 1.1, times: [0, 0.15, 0.75, 1] }}
        >
          {type === "boost" ? "≫ BOOST" : "◢ CYBER MODE // ONLINE"}
        </motion.div>
      </>
    );
  return null;
}

/* Fixed 3D companion that travels between sections as you scroll.
   three.js is code-split and only loaded once the browser is idle. */
export default function ScrollMascot() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const hint = useRef(null);
  const api = useRef(null);
  const manga = useManga();
  const mangaRef = useRef(manga);
  mangaRef.current = manga;
  const [fx, setFx] = useState([]);

  useEffect(() => {
    api.current && api.current.setTheme(manga);
  }, [manga]);

  useEffect(() => {
    let disposed = false;
    const el = wrap.current;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    const timers = [];
    const onEvent = (type, pos) => {
      const id = Math.random();
      setFx((list) => [...list.slice(-3), { id, type, ...pos }]);
      timers.push(setTimeout(() => setFx((list) => list.filter((f) => f.id !== id)), 1900));
      if (type === "land" || type === "slash") {
        document.documentElement.classList.add("impact-shake");
        timers.push(setTimeout(() => document.documentElement.classList.remove("impact-shake"), 420));
      }
    };

    const boot = () =>
      import("./mascotScene").then(({ createMascot }) => {
        if (disposed || !canvas.current) return;
        api.current = createMascot(canvas.current, {
          isManga: () => mangaRef.current,
          onEvent,
          onFrame: (s) => {
            const size = el.offsetWidth;
            const x = s.x * window.innerWidth - size / 2 + s.dx;
            const y = s.y * window.innerHeight - size / 2 + s.dy;
            el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.s.toFixed(3)})`;
            el.style.opacity = (s.force ?? s.o).toFixed(3);
            el.style.zIndex = s.top ? "10006" : s.front ? "20" : "5";
            if (hint.current) hint.current.style.opacity = s.hint ? "1" : "0";
          },
        });
      });

    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 600));
    const handle = idle(boot, { timeout: 2500 });
    return () => {
      disposed = true;
      timers.forEach(clearTimeout);
      (window.cancelIdleCallback || clearTimeout)(handle);
      api.current && api.current.dispose();
      api.current = null;
    };
  }, []);

  return (
    <>
      <div
        ref={wrap}
        aria-hidden
        className="scroll-mascot fixed left-0 top-0 z-[5] pointer-events-none"
        style={{ opacity: 0, willChange: "transform, opacity" }}
      >
        <canvas ref={canvas} className="block w-full h-full" />
        <div
          ref={hint}
          className="mascot-hint absolute left-1/2 bottom-[6%] -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.25em] px-2.5 py-1 border transition-opacity duration-500"
          style={{ opacity: 0 }}
        >
          {manga ? "クリック! CLICK · DRAG ↻" : "◢ CLICK = BOOST · DRAG = ROTATE"}
        </div>
      </div>
      <AnimatePresence>
        {fx.map((f) => (
          <Burst key={f.id} fx={f} />
        ))}
      </AnimatePresence>
    </>
  );
}
