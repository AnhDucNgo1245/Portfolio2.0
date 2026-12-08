import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, motionValue, animate, AnimatePresence, useTransform } from "framer-motion";
import { WINDOW_DEFS } from "./windowContents";

const BOTS = [
  { id: "n3on", name: "n3on_runner", color: "#22d3ee" },
  { id: "gh0st", name: "gh0st.exe", color: "#e879f9" },
  { id: "k1ra", name: "k1ra//ops", color: "#facc15" },
  { id: "volt", name: "volt_99", color: "#a3e635" },
  { id: "zer0", name: "zer0_day", color: "#f472b6" },
];

const CHATTER = [
  "deploying to prod 🔥",
  "who broke main??",
  "rerouting packets…",
  "ICE bypassed ✓",
  "compiling shaders",
  "coffee.exe low ☕",
  "pushing hotfix",
  "syncing neural link",
  "ping 3ms 😎",
  "rm -rf /bugs",
  "LGTM 🚀",
  "hire this guy!",
];

const TITLE_Y = 13; // grab point inside a window's title bar
const DRAG_EASE = [0.6, 0.05, 0.3, 1];
const MOVE_EASE = [0.45, 0, 0.25, 1];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Animate a motion value; the promise resolves on completion OR when stopped.
function tween(mv, to, opts, track) {
  return new Promise((resolve) => {
    const entry = { resolve };
    entry.controls = animate(mv, to, {
      ...opts,
      onComplete: () => {
        track.delete(entry);
        resolve();
      },
    });
    track.add(entry);
  });
}

function stopAll(track) {
  track.forEach((e) => {
    e.controls.stop();
    e.resolve();
  });
  track.clear();
}

function SelectionBox({ bot, sel }) {
  const width = useTransform(bot.x, (v) => Math.max(0, v - sel.x));
  const height = useTransform(bot.y, (v) => Math.max(0, v - sel.y));
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute pointer-events-none z-20 border border-dashed"
      style={{
        left: sel.x,
        top: sel.y,
        width,
        height,
        borderColor: bot.color,
        background: `${bot.color}14`,
      }}
    />
  );
}

function BotCursor({ bot, ui }) {
  return (
    <>
      <AnimatePresence>{ui.sel && <SelectionBox key="sel" bot={bot} sel={ui.sel} />}</AnimatePresence>
      <motion.div
        style={{ x: bot.x, y: bot.y }}
        className="absolute left-0 top-0 z-20 pointer-events-none"
      >
        <AnimatePresence>
          {ui.pressed && (
            <motion.span
              key={ui.pressId}
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 2.6, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="absolute -left-3 -top-3 w-6 h-6 rounded-full border-2"
              style={{ borderColor: bot.color }}
            />
          )}
        </AnimatePresence>
        <motion.svg
          animate={{ scale: ui.pressed ? 0.82 : 1 }}
          width="22"
          height="22"
          viewBox="0 0 24 24"
          style={{ filter: `drop-shadow(0 0 6px ${bot.color})`, originX: 0, originY: 0 }}
        >
          <path
            d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.7 L11 13.3 L18 13.3 Z"
            fill={bot.color}
            stroke="#020617"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </motion.svg>
        <div
          className="absolute left-4 top-5 px-1.5 py-[1px] text-[10px] font-mono font-bold whitespace-nowrap text-[#020617]"
          style={{ background: bot.color, boxShadow: `0 0 10px ${bot.color}88` }}
        >
          {bot.name}
        </div>
        <AnimatePresence>
          {ui.msg && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute left-4 top-11 px-2 py-1 text-[10px] font-mono whitespace-nowrap bg-[#020617]/95 border"
              style={{ borderColor: bot.color, color: bot.color }}
            >
              {ui.msg}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}

function CyberWindow({ def, holder }) {
  const glow = holder ? holder.color : def.accent;
  return (
    <div
      className="relative font-mono text-[10px] bg-[#040a14]/90 border transition-[border-color,box-shadow] duration-200"
      style={{
        borderColor: holder ? glow : `${glow}55`,
        boxShadow: holder
          ? `0 0 28px ${glow}88, inset 0 0 24px ${glow}22`
          : `0 0 16px ${glow}22, 0 10px 30px #0008`,
      }}
    >
      <div
        className="h-[26px] flex items-center justify-between px-2 border-b cursor-grab active:cursor-grabbing"
        style={{ borderColor: `${def.accent}44`, background: `linear-gradient(90deg, ${def.accent}26, transparent)` }}
      >
        <span className="uppercase tracking-[0.15em] font-bold" style={{ color: def.accent }}>
          ▸ {def.title}
        </span>
        <span className="flex gap-1">
          <i className="w-1.5 h-1.5 bg-slate-500/60" />
          <i className="w-1.5 h-1.5 bg-slate-500/60" />
          <i className="w-1.5 h-1.5" style={{ background: def.accent }} />
        </span>
      </div>
      <def.Content />
      {/* corner notches */}
      <span className="absolute -top-px -left-px w-2 h-2 border-t-2 border-l-2" style={{ borderColor: def.accent }} />
      <span className="absolute -bottom-px -right-px w-2 h-2 border-b-2 border-r-2" style={{ borderColor: def.accent }} />
      {holder && (
        <span
          className="absolute -top-4 right-0 text-[9px] font-bold px-1 text-[#020617]"
          style={{ background: holder.color }}
        >
          {holder.name}
        </span>
      )}
    </div>
  );
}

export default function BusyWorkspace() {
  const rootRef = useRef(null);
  const sizeRef = useRef({ w: 1200, h: 800 });

  // Decide density once, based on screen width.
  const [{ winCount, botCount, mobile }] = useState(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    if (w < 768) return { winCount: 0, botCount: 0, mobile: true };
    if (w < 1280) return { winCount: 1, botCount: 2, mobile: false };
    return { winCount: 1, botCount: 2, mobile: false };
  });

  const windows = useMemo(
    () => WINDOW_DEFS.slice(0, winCount).map((d) => ({ ...d, x: motionValue(0), y: motionValue(0), track: new Set() })),
    [winCount],
  );
  const bots = useMemo(
    () => BOTS.slice(0, botCount).map((b) => ({ ...b, x: motionValue(-60), y: motionValue(-60), track: new Set() })),
    [botCount],
  );

  const [shown, setShown] = useState({});
  const [held, setHeld] = useState({});
  const [zs, setZs] = useState({});
  const [ui, setUi] = useState({});
  const heldRef = useRef({});
  const shownRef = useRef({});
  const zTop = useRef(1);

  const setHolder = useCallback((id, who) => {
    heldRef.current = { ...heldRef.current, [id]: who };
    setHeld(heldRef.current);
  }, []);
  const show = useCallback((id) => {
    shownRef.current = { ...shownRef.current, [id]: true };
    setShown(shownRef.current);
  }, []);
  const toFront = useCallback((id) => {
    zTop.current += 1;
    const z = zTop.current;
    setZs((s) => ({ ...s, [id]: z }));
  }, []);
  const patchUi = useCallback((id, patch) => setUi((s) => ({ ...s, [id]: { ...s[id], ...patch } })), []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      sizeRef.current = { w: e.contentRect.width, h: e.contentRect.height };
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Random resting spot for a window, biased towards the sides of the hero.
  // Random resting spot that never covers the hero text or the ID card:
  // side gutters when the screen is wide enough, otherwise the empty bands
  // above / below the text column.
  const spotFor = useCallback((win) => {
    const { w, h } = sizeRef.current;
    const contentW = Math.min(1152, w - 48); // matches max-w-6xl + px-6
    const left = (w - contentW) / 2;
    const right = left + contentW;
    const minY = 108; // below the HUD status line
    const maxY = Math.max(minY, h - win.h - 70);
    const zones = [];
    if (left - 24 >= win.w) zones.push({ x: [12, left - win.w - 12], y: [minY, maxY] });
    if (w - right - 24 >= win.w) zones.push({ x: [right + 12, w - win.w - 12], y: [minY, maxY] });
    const colMaxX = Math.max(left, w / 2 - win.w - 24); // left half only (ID card is on the right)
    const textTop = h / 2 - 200;
    const textBottom = h / 2 + 200;
    if (textTop - minY >= win.h) zones.push({ x: [left, colMaxX], y: [minY, textTop - win.h] });
    if (h - 110 - win.h >= textBottom) zones.push({ x: [left, colMaxX], y: [textBottom, h - 110 - win.h] });
    if (!zones.length) return null; // no free space: window stays hidden
    const z = pick(zones);
    return { x: rand(z.x[0], z.x[1]), y: rand(z.y[0], z.y[1]) };
  }, []);

  // ---- Bot brains ----
  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      windows.forEach((win) => {
        const p = spotFor(win);
        if (!p) return;
        win.x.set(p.x);
        win.y.set(p.y);
        show(win.id);
      });
      return;
    }

    let alive = true;
    let bootDelay = 0;
    try {
      if (!sessionStorage.getItem("da-booted")) bootDelay = 2300; // wait for BootSequence
    } catch {
      /* ignore */
    }
    const claimed = new Set(); // windows a bot is about to spawn

    const moveCursor = (bot, x, y, dur) =>
      Promise.all([
        tween(bot.x, x, { duration: dur, ease: MOVE_EASE }, bot.track),
        tween(bot.y, y, { duration: dur, ease: MOVE_EASE }, bot.track),
      ]);

    const dragTogether = (bot, win, tx, ty, offX, dur) =>
      Promise.all([
        tween(bot.x, tx + offX, { duration: dur, ease: DRAG_EASE }, bot.track),
        tween(bot.y, ty + TITLE_Y, { duration: dur, ease: DRAG_EASE }, bot.track),
        tween(win.x, tx, { duration: dur, ease: DRAG_EASE }, bot.track),
        tween(win.y, ty, { duration: dur, ease: DRAG_EASE }, bot.track),
      ]);

    let pressSeq = 0;
    const press = (bot, on) => patchUi(bot.id, { pressed: on, pressId: on ? ++pressSeq : undefined });

    const release = (bot, win) => {
      press(bot, false);
      if (heldRef.current[win.id] === bot.id) setHolder(win.id, null);
    };

    async function spawn(bot, win) {
      const p = spotFor(win);
      if (!p) return wander(bot);
      claimed.add(win.id);
      const { w, h } = sizeRef.current;
      const sx = Math.min(Math.max(12, p.x + rand(-140, 140)), Math.max(12, w - win.w - 12));
      const sy = Math.min(Math.max(76, p.y + rand(-100, 100)), Math.max(76, h - win.h - 70));
      const offX = rand(30, win.w - 50);
      await moveCursor(bot, sx + offX, sy + TITLE_Y, rand(0.5, 0.9));
      if (!alive) return;
      setHolder(win.id, bot.id);
      press(bot, true);
      win.x.set(sx);
      win.y.set(sy);
      toFront(win.id);
      show(win.id);
      claimed.delete(win.id);
      await sleep(380);
      if (!alive || heldRef.current[win.id] !== bot.id) return press(bot, false);
      await dragTogether(bot, win, p.x, p.y, offX, rand(0.7, 1.2));
      release(bot, win);
    }

    async function drag(bot, win) {
      setHolder(win.id, bot.id);
      const offX = rand(30, win.w - 50);
      await moveCursor(bot, win.x.get() + offX, win.y.get() + TITLE_Y, rand(0.6, 1.1));
      if (!alive || heldRef.current[win.id] !== bot.id) return;
      press(bot, true);
      toFront(win.id);
      await sleep(180);
      const t = spotFor(win) || { x: win.x.get(), y: win.y.get() };
      await dragTogether(bot, win, t.x, t.y, offX, rand(0.8, 1.5));
      if (!alive) return;
      // little "settle" wiggle
      if (heldRef.current[win.id] === bot.id) {
        await dragTogether(bot, win, t.x + rand(-10, 10), t.y + rand(-6, 6), offX, 0.25);
      }
      release(bot, win);
    }

    async function wander(bot) {
      const { w, h } = sizeRef.current;
      await moveCursor(bot, rand(40, w - 160), rand(90, h - 120), rand(0.7, 1.3));
      if (!alive) return;
      patchUi(bot.id, { msg: pick(CHATTER) });
      await sleep(rand(1400, 2400));
      patchUi(bot.id, { msg: null });
    }

    async function select(bot) {
      const { w, h } = sizeRef.current;
      const sx = rand(30, w - 320);
      const sy = rand(90, h - 260);
      await moveCursor(bot, sx, sy, rand(0.5, 0.9));
      if (!alive) return;
      press(bot, true);
      patchUi(bot.id, { sel: { x: sx, y: sy } });
      await moveCursor(bot, sx + rand(120, 280), sy + rand(70, 180), rand(0.6, 1));
      await sleep(350);
      press(bot, false);
      patchUi(bot.id, { sel: null });
    }

    async function loop(bot, i) {
      const { w, h } = sizeRef.current;
      bot.x.set(rand(0, w));
      bot.y.set(h + 40);
      await sleep(bootDelay + 500 + i * 450);
      while (alive) {
        const hidden = windows.filter((win) => !shownRef.current[win.id] && !claimed.has(win.id));
        if (hidden.length) {
          await spawn(bot, hidden[0]);
        } else {
          const r = Math.random();
          const free = windows.filter((win) => !heldRef.current[win.id]);
          if (r < 0.55 && free.length) await drag(bot, pick(free));
          else if (r < 0.8) await wander(bot);
          else await select(bot);
        }
        await sleep(rand(1800, 4200)); // calm pacing between actions
      }
    }

    bots.forEach((bot, i) => loop(bot, i));

    return () => {
      alive = false;
      bots.forEach((b) => stopAll(b.track));
      heldRef.current = {};
      setHeld({});
    };
  }, [bots, windows, spotFor, show, toFront, patchUi, setHolder]);

  // ---- The real user can grab any window, even out of a bot's hands ----
  const onUserGrab = (win) => {
    const holder = heldRef.current[win.id];
    const bot = bots.find((b) => b.id === holder);
    if (bot) {
      stopAll(bot.track);
      patchUi(bot.id, { pressed: false, msg: pick(["hey! 😠", "mine!!", "ok ok take it", "rude 🙃"]) });
      setTimeout(() => patchUi(bot.id, { msg: null }), 1400);
    }
    setHolder(win.id, "user");
    toFront(win.id);
  };
  const onUserRelease = (win) => {
    if (heldRef.current[win.id] === "user") setHolder(win.id, null);
  };

  const holderInfo = (id) => {
    const h = held[id];
    if (!h) return null;
    if (h === "user") return { name: "YOU", color: "#ffffff" };
    return bots.find((b) => b.id === h) || null;
  };

  return (
    <div ref={rootRef} className="absolute inset-0 overflow-hidden">
      <div className={`absolute inset-0 z-[1] ${mobile ? "opacity-60" : ""}`}>
        {windows.map((win) => (
          <motion.div
            key={win.id}
            data-cursor="grab"
            drag={!mobile && !!shown[win.id]}
            dragMomentum={false}
            dragElastic={0.05}
            dragConstraints={rootRef}
            onDragStart={() => onUserGrab(win)}
            onDragEnd={() => onUserRelease(win)}
            initial={false}
            animate={{
              scale: shown[win.id] ? 1 : 0,
              opacity: shown[win.id] ? 1 : 0,
              rotate: held[win.id] && held[win.id] !== "user" ? -1.2 : 0,
            }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            style={{
              x: win.x,
              y: win.y,
              width: win.w,
              zIndex: zs[win.id] || 1,
              originX: 0,
              originY: 0,
              pointerEvents: shown[win.id] ? "auto" : "none",
            }}
            className="absolute left-0 top-0 select-none"
          >
            <CyberWindow def={win} holder={holderInfo(win.id)} />
          </motion.div>
        ))}
      </div>
      {bots.map((bot) => (
        <BotCursor key={bot.id} bot={bot} ui={ui[bot.id] || {}} />
      ))}
    </div>
  );
}
