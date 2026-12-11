import { useEffect, useState } from "react";

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <span>{now.toLocaleTimeString("en-GB")}</span>;
}

const TICKER =
  "AVAILABLE FOR HIRE /// FULL-STACK DEVELOPER /// REACT · NEXT.JS · NESTJS · THREE.JS /// FPT UNIVERSITY /// BUILDING THE FUTURE ONE COMMIT AT A TIME /// ";

export function HeroHud() {
  return (
    <div className="absolute inset-0 pointer-events-none z-[2] font-mono text-[10px] tracking-[0.2em] uppercase hidden md:block">
      {/* corner brackets */}
      <span className="absolute top-20 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400/60" />
      <span className="absolute top-20 right-4 w-6 h-6 border-t-2 border-r-2 border-fuchsia-400/60" />
      <span className="absolute bottom-14 left-4 w-6 h-6 border-b-2 border-l-2 border-fuchsia-400/60" />
      <span className="absolute bottom-14 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400/60" />

      <div className="absolute top-[86px] left-12 text-cyan-400/70">
        SYS://DA_OS v2.077 <span className="text-lime-400">● ONLINE</span>
      </div>
      <div className="absolute top-[86px] right-12 text-right text-fuchsia-300/70">
        <Clock /> · 21.02°N 105.85°E
      </div>
      <div className="absolute bottom-[62px] left-12 text-yellow-300/70">
        OPERATORS ONLINE: <span className="text-white">3</span> <span className="animate-pulse">▮</span>
      </div>
      <div className="absolute bottom-[62px] right-12 text-cyan-400/70">
        SIGNAL ▮▮▮▮▯ · ENCRYPTED
      </div>
    </div>
  );
}

export function HeroTicker() {
  return (
    <div className="absolute bottom-0 left-0 right-0 z-10 overflow-hidden bg-yellow-300 text-[#020617] py-1.5 border-y-2 border-[#020617] shadow-[0_0_30px_rgba(250,204,21,0.4)]">
      <div className="ticker-track flex whitespace-nowrap font-cyber font-black text-[11px] tracking-[0.25em]">
        <span>{TICKER.repeat(4)}</span>
        <span aria-hidden>{TICKER.repeat(4)}</span>
      </div>
    </div>
  );
}
