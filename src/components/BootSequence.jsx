import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const LINES = [
  "> BOOTING DA_OS v2.0.77 ...",
  "> MOUNTING /dev/portfolio ........ OK",
  "> LOADING NEURAL INTERFACE ....... OK",
  "> CONNECTING 2 REMOTE OPERATORS .. OK",
  "> BYPASSING CORPORATE ICE ........ OK",
  "> WELCOME, VISITOR.",
];

export default function BootSequence() {
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem("da-booted");
    } catch {
      return true;
    }
  });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!show) return;
    const t = setInterval(() => setN((x) => x + 1), 260);
    const done = setTimeout(close, LINES.length * 260 + 500);
    return () => {
      clearInterval(t);
      clearTimeout(done);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show]);

  function close() {
    setShow(false);
    try {
      sessionStorage.setItem("da-booted", "1");
    } catch {
      /* ignore */
    }
  }

  const pct = Math.min(100, Math.round((n / LINES.length) * 100));

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          onClick={close}
          exit={{ opacity: 0, scaleY: 0.005, filter: "brightness(3)" }}
          transition={{ duration: 0.45, ease: "easeIn" }}
          className="fixed inset-0 z-[10000] bg-[#020617] flex items-center justify-center font-mono"
        >
          <div className="w-[min(560px,90vw)]">
            <div className="text-fuchsia-400 text-xs tracking-[0.4em] mb-4 glitch-auto" data-text="// SYSTEM BOOT">
              // SYSTEM BOOT
            </div>
            <div className="space-y-1 text-[11px] sm:text-xs min-h-[120px]">
              {LINES.slice(0, n).map((l) => (
                <div key={l} className={l.includes("WELCOME") ? "text-yellow-300" : "text-cyan-300"}>
                  {l}
                </div>
              ))}
            </div>
            <div className="mt-6 h-1.5 bg-white/5 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-yellow-300 transition-all duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between text-[10px] text-slate-500">
              <span>{pct}%</span>
              <span>CLICK TO SKIP</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
