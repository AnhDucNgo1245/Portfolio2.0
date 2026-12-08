import { useEffect, useState } from "react";


function useTicker(ms, fn) {
  useEffect(() => {
    const t = setInterval(fn, ms);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ms]);
}

/* ---------------- CODE EDITOR ---------------- */
const CODE = [
  [["const ", "text-fuchsia-400"], ["dev", "text-cyan-300"], [" = {", "text-slate-300"]],
  [["  name: ", "text-slate-400"], ['"Ngo Duc Anh"', "text-lime-400"], [",", "text-slate-300"]],
  [["  stack: ", "text-slate-400"], ['["Java","JavaScript","React"]', "text-yellow-300"], [",", "text-slate-300"]],
  [["  coffee: ", "text-slate-400"], ["Infinity", "text-fuchsia-400"], [",", "text-slate-300"]],
  [["  hack", "text-cyan-300"], ["() { ", "text-slate-300"], ["return ", "text-fuchsia-400"], ["🔥", ""]],
  [["}", "text-slate-300"]],
  [["export default ", "text-fuchsia-400"], ["dev", "text-cyan-300"]],
];

function CodeContent() {
  const [n, setN] = useState(1);
  useTicker(520, () => setN((x) => (x >= CODE.length + 3 ? 1 : x + 1)));
  return (
    <div className="p-2 leading-[1.6]">
      {CODE.map((ln, i) => (
        <div
          key={i}
          className={`flex gap-2 transition-opacity ${i < n ? "opacity-100" : "opacity-0"} ${
            i === Math.min(n, CODE.length) - 1 ? "bg-cyan-400/10" : ""
          }`}
        >
          <span className="text-slate-600 w-3 text-right">{i + 1}</span>
          <span className="whitespace-pre">
            {ln.map(([t, c], j) => (
              <span key={j} className={c}>
                {t}
              </span>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

export const WINDOW_DEFS = [
  { id: "code", title: "dev.config.js", w: 290, h: 160, accent: "#e879f9", Content: CodeContent },
];
