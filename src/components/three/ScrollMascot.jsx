import { useEffect, useRef } from "react";
import { useManga } from "../fx/theme";

/* Fixed 3D companion that travels between sections as you scroll.
   three.js is code-split and only loaded once the browser is idle. */
export default function ScrollMascot() {
  const wrap = useRef(null);
  const canvas = useRef(null);
  const api = useRef(null);
  const manga = useManga();
  const mangaRef = useRef(manga);
  mangaRef.current = manga;

  useEffect(() => {
    api.current && api.current.setTheme(manga);
  }, [manga]);

  useEffect(() => {
    let disposed = false;
    const el = wrap.current;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    const boot = () =>
      import("./mascotScene").then(({ createMascot }) => {
        if (disposed || !canvas.current) return;
        api.current = createMascot(canvas.current, {
          isManga: () => mangaRef.current,
          onFrame: (s) => {
            const size = el.offsetWidth;
            const x = s.x * window.innerWidth - size / 2;
            const y = s.y * window.innerHeight - size / 2;
            el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.s.toFixed(3)})`;
            el.style.opacity = s.o.toFixed(3);
          },
        });
      });

    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 600));
    const handle = idle(boot, { timeout: 2500 });
    return () => {
      disposed = true;
      (window.cancelIdleCallback || clearTimeout)(handle);
      api.current && api.current.dispose();
      api.current = null;
    };
  }, []);

  return (
    <div
      ref={wrap}
      aria-hidden
      className="scroll-mascot fixed left-0 top-0 z-[5] pointer-events-none"
      style={{ opacity: 0, willChange: "transform, opacity" }}
    >
      <canvas ref={canvas} className="block w-full h-full" />
    </div>
  );
}
