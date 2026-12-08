import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, AnimatePresence } from "framer-motion";

const INTERACTIVE = "a,button,input,textarea,[data-cursor]";

function Burst({ x, y }) {
  return (
    <div className="fixed pointer-events-none z-[10002]" style={{ left: x, top: y }}>
      <motion.span
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 1, opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="absolute -left-6 -top-6 w-12 h-12 border border-fuchsia-400 rotate-45"
      />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="absolute -left-[2px] -top-[2px] w-1 h-1"
            style={{ background: i % 2 ? "#22d3ee" : "#facc15", boxShadow: "0 0 6px currentColor" }}
          />
        );
      })}
    </div>
  );
}

export default function CyberCursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const [down, setDown] = useState(false);
  const [bursts, setBursts] = useState([]);
  const coordRef = useRef(null);

  const mx = useMotionValue(-100);
  const my = useMotionValue(-100);
  const rx = useSpring(mx, { stiffness: 450, damping: 32, mass: 0.6 });
  const ry = useSpring(my, { stiffness: 450, damping: 32, mass: 0.6 });

  useEffect(() => {
    if (!window.matchMedia?.("(pointer: fine)").matches) return;
    setEnabled(true);
    document.documentElement.classList.add("cyber-cursor");

    let id = 0;
    const move = (e) => {
      mx.set(e.clientX);
      my.set(e.clientY);
      if (coordRef.current) {
        coordRef.current.textContent = `X:${String(e.clientX).padStart(4, "0")} Y:${String(e.clientY).padStart(4, "0")}`;
      }
      setHover(!!e.target?.closest?.(INTERACTIVE));
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onClick = (e) => {
      const b = { id: ++id, x: e.clientX, y: e.clientY };
      setBursts((s) => [...s, b]);
      setTimeout(() => setBursts((s) => s.filter((x) => x.id !== b.id)), 600);
    };

    window.addEventListener("mousemove", move);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("click", onClick);
    return () => {
      document.documentElement.classList.remove("cyber-cursor");
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("click", onClick);
    };
  }, [mx, my]);

  if (!enabled) return null;

  const color = hover ? "#e879f9" : "#22d3ee";

  return (
    <>
      {/* Reticle (lagging) */}
      <motion.div
        className="fixed left-0 top-0 pointer-events-none z-[10001]"
        style={{ x: rx, y: ry }}
      >
        <motion.div
          animate={{ rotate: hover ? 45 : 0, scale: down ? 0.6 : hover ? 1.5 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 20 }}
          className="absolute -left-[18px] -top-[18px] w-9 h-9"
        >
          {["top-0 left-0 border-t-2 border-l-2", "top-0 right-0 border-t-2 border-r-2", "bottom-0 left-0 border-b-2 border-l-2", "bottom-0 right-0 border-b-2 border-r-2"].map((c) => (
            <span
              key={c}
              className={`absolute w-2.5 h-2.5 ${c} transition-colors`}
              style={{ borderColor: color, filter: `drop-shadow(0 0 4px ${color})` }}
            />
          ))}
        </motion.div>
        <span
          ref={coordRef}
          className="absolute left-6 top-4 text-[9px] font-mono whitespace-nowrap tracking-wider opacity-70"
          style={{ color }}
        />
      </motion.div>

      {/* Precise dot */}
      <motion.div
        className="fixed left-0 top-0 pointer-events-none z-[10001]"
        style={{ x: mx, y: my }}
      >
        <span
          className="absolute -left-[3px] -top-[3px] w-1.5 h-1.5"
          style={{ background: hover ? "#facc15" : "#e879f9", boxShadow: "0 0 8px #e879f9" }}
        />
      </motion.div>

      <AnimatePresence>
        {bursts.map((b) => (
          <Burst key={b.id} x={b.x} y={b.y} />
        ))}
      </AnimatePresence>
    </>
  );
}
