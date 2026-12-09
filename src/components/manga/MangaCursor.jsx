import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";
import { useManga } from "../fx/theme";
import { Starburst } from "./MangaFx";

const INTERACTIVE = "a,button,input,textarea,select,label,[role='button'],[data-cursor]";
const TRAIL = 10;

/* Manga-edition cursor: an inked aim ring that lags behind a precise nib, an ink-drop trail
   that stretches into speed lines when you move fast, and a starburst + caption on hover. */
export default function MangaCursor() {
  const manga = useManga();
  const [fine, setFine] = useState(false);
  const [mode, setMode] = useState("idle"); // idle | hover | grab
  const [down, setDown] = useState(false);
  const [hidden, setHidden] = useState(false);
  const trailRef = useRef([]);

  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const rx = useSpring(mx, { stiffness: 380, damping: 26, mass: 0.6 });
  const ry = useSpring(my, { stiffness: 380, damping: 26, mass: 0.6 });

  useEffect(() => {
    setFine(!!window.matchMedia?.("(pointer: fine)").matches);
  }, []);

  useEffect(() => {
    if (!manga || !fine) return;
    const root = document.documentElement;
    root.classList.add("manga-cursor");

    const pts = Array.from({ length: TRAIL }, () => ({ x: -100, y: -100 }));
    let last = { x: -100, y: -100 };
    let cur = "idle";
    let raf = 0;

    const move = (e) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      last = { x: e.clientX, y: e.clientY };
      const next = root.classList.contains("mascot-hot") ? "grab" : e.target?.closest?.(INTERACTIVE) ? "hover" : "idle";
      if (next !== cur) {
        cur = next;
        setMode(next);
      }
    };
    /* trail: each drop eases toward the one in front of it */
    const tick = () => {
      raf = requestAnimationFrame(tick);
      let px = last.x;
      let py = last.y;
      const els = trailRef.current;
      for (let i = 0; i < TRAIL; i++) {
        const p = pts[i];
        p.x += (px - p.x) * 0.45;
        p.y += (py - p.y) * 0.45;
        const el = els[i];
        if (el) {
          const dx = px - p.x;
          const dy = py - p.y;
          const len = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const s = 1 - i / TRAIL;
          /* drops stretch into ink streaks along the direction of travel */
          el.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${ang}rad) scale(${Math.max(1, len / 4) * s}, ${s})`;
          el.style.opacity = len > 1.5 ? String(0.75 * s) : "0";
        }
        px = p.x;
        py = p.y;
      }
    };
    raf = requestAnimationFrame(tick);

    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => setHidden(true);
    const onEnter = () => setHidden(false);
    window.addEventListener("mousemove", move, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);
    return () => {
      cancelAnimationFrame(raf);
      root.classList.remove("manga-cursor");
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [manga, fine, mx, my]);

  if (!manga || !fine) return null;
  const active = mode !== "idle";

  return (
    <div className="pointer-events-none" style={{ opacity: hidden ? 0 : 1 }} aria-hidden>
      {/* ink trail */}
      {Array.from({ length: TRAIL }).map((_, i) => (
        <span
          key={i}
          ref={(el) => (trailRef.current[i] = el)}
          className="fixed left-0 top-0 z-[10003] -ml-[3px] -mt-[3px] w-[6px] h-[6px] rounded-full bg-[#111]"
          style={{ opacity: 0, willChange: "transform" }}
        />
      ))}

      {/* lagging aim ring / starburst */}
      <motion.div className="fixed left-0 top-0 z-[10004]" style={{ x: rx, y: ry }}>
        <motion.div
          className="absolute -left-[22px] -top-[22px] w-11 h-11"
          animate={{ scale: down ? 0.7 : active ? 1.35 : 1, rotate: active ? 0 : 360 }}
          transition={
            active || down
              ? { type: "spring", stiffness: 420, damping: 18 }
              : { rotate: { repeat: Infinity, duration: 8, ease: "linear" }, scale: { type: "spring", stiffness: 420, damping: 18 } }
          }
        >
          <AnimatePresence mode="wait" initial={false}>
            {active ? (
              <motion.div
                key="burst"
                className="w-full h-full"
                initial={{ scale: 0, rotate: -40 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 16 }}
              >
                <Starburst
                  points={10}
                  strokeWidth={5}
                  fill={mode === "grab" ? "#4fd1ff" : "#ffd400"}
                  className="w-full h-full"
                />
              </motion.div>
            ) : (
              <motion.svg
                key="ring"
                viewBox="0 0 44 44"
                className="w-full h-full overflow-visible"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
              >
                {/* brush-like ring: two offset strokes of different weight */}
                <circle cx="22" cy="22" r="15" fill="none" stroke="#111" strokeWidth="3" strokeDasharray="70 9 8 9" strokeLinecap="round" />
                <circle cx="23" cy="21" r="15" fill="none" stroke="#111" strokeWidth="1" opacity="0.5" />
                {[0, 90, 180, 270].map((a) => (
                  <line key={a} x1="22" y1="1" x2="22" y2="7" stroke="#e60012" strokeWidth="3" strokeLinecap="round" transform={`rotate(${a} 22 22)`} />
                ))}
              </motion.svg>
            )}
          </AnimatePresence>
        </motion.div>

        {/* caption bubble */}
        <AnimatePresence>
          {active && (
            <motion.span
              key={mode}
              className="manga-cursor-tag absolute left-5 -top-9 whitespace-nowrap font-manga text-sm px-2 py-0.5 bg-white border-2 border-[#111] text-[#111]"
              initial={{ scale: 0, rotate: -12, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 18 }}
              style={{ boxShadow: "2px 2px 0 #111" }}
            >
              {mode === "grab" ? "掴む! GRAB" : "クリック!"}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>

      {/* precise nib */}
      <motion.div className="fixed left-0 top-0 z-[10005]" style={{ x: mx, y: my }}>
        <span className="absolute -left-[5px] -top-[5px] w-[10px] h-[10px] rotate-45 bg-[#e60012] border-2 border-[#111]" />
      </motion.div>
    </div>
  );
}
