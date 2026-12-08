import { useRef, useState } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";

const spring = { stiffness: 220, damping: 18 };

/** 3D tilt that follows the mouse, with a neon glare spotlight. */
export default function TiltCard({ children, className = "", style, max = 10, color = "#22d3ee", glare = true, ...rest }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(py, [0, 1], [max, -max]), spring);
  const rotateY = useSpring(useTransform(px, [0, 1], [-max, max]), spring);
  const gx = useTransform(px, (v) => `${v * 100}%`);
  const gy = useTransform(py, (v) => `${v * 100}%`);
  const bg = useMotionTemplate`radial-gradient(320px circle at ${gx} ${gy}, ${color}38, transparent 65%)`;

  const onMove = (e) => {
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    setHover(false);
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900, ...style }}
      className={`relative ${className}`}
      {...rest}
    >
      {children}
      {glare && (
        <motion.div
          aria-hidden
          className="tilt-glare absolute inset-0 pointer-events-none z-30 transition-opacity duration-300"
          style={{ background: bg, opacity: hover ? 1 : 0 }}
        />
      )}
    </motion.div>
  );
}
