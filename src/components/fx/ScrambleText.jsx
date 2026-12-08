import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

const GLYPHS = "!<>-_\\/[]{}=+*^?#$%&ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄ01";
const rndGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
const scrambled = (text) => text.replace(/\S/g, rndGlyph);

/**
 * Decoding text effect.
 * trigger: "view" (once when scrolled into view), "mount" (on mount / whenever `text` changes),
 *          "hover" (re-decode on every mouse enter).
 */
export default function ScrambleText({
  text,
  trigger = "view",
  duration = 800,
  delay = 0,
  className = "",
  as: Tag = "span",
  hoverTarget, // optional ref of a parent that should trigger the hover scramble
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [out, setOut] = useState(() => (trigger === "view" ? scrambled(text) : text));
  const raf = useRef(0);

  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const len = text.length;
    // Each char resolves at its own time, roughly left-to-right.
    const at = Array.from(text, (_, i) => (i / Math.max(1, len)) * duration * 0.75 + Math.random() * duration * 0.25);
    const tick = (now) => {
      const t = now - start;
      let done = true;
      let s = "";
      for (let i = 0; i < len; i++) {
        const c = text[i];
        if (c === " " || t >= at[i]) s += c;
        else {
          done = false;
          s += rndGlyph();
        }
      }
      setOut(s);
      if (!done) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, duration]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  useEffect(() => {
    if (trigger === "view" && inView) {
      const t = setTimeout(run, delay);
      return () => clearTimeout(t);
    }
  }, [trigger, inView, run, delay]);

  useEffect(() => {
    if (trigger === "mount") {
      const t = setTimeout(run, delay);
      return () => clearTimeout(t);
    }
    if (trigger === "hover") setOut(text);
  }, [trigger, run, delay, text]);

  useEffect(() => {
    if (trigger !== "hover") return;
    const el = hoverTarget?.current || ref.current;
    if (!el) return;
    el.addEventListener("mouseenter", run);
    return () => el.removeEventListener("mouseenter", run);
  }, [trigger, run, hoverTarget]);

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {out}
    </Tag>
  );
}
