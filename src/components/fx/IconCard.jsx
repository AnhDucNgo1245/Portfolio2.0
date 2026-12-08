import { motion } from "framer-motion";

/**
 * Illustrated filter / tab card shared by the Skills and Projects sections.
 * `layoutGroup` keeps the sliding underline separate per card group.
 */
export default function IconCard({ Icon, label, hint, count, color, on, onClick, layoutGroup }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.95 }}
      aria-pressed={on}
      className={`filter-card manga-panel manga-sm ${on ? "is-active" : ""} group relative w-full h-full flex flex-col items-center text-center px-2 pt-4 pb-3 border transition-colors ${
        on ? "bg-[#0a1a2e]" : "bg-[#050e1a]/80 border-white/10 hover:border-white/25"
      }`}
      style={on ? { borderColor: color, boxShadow: `0 0 28px ${color}40, inset 0 0 20px ${color}18` } : undefined}
    >
      <span
        className="filter-count absolute top-1.5 right-1.5 min-w-5 h-5 px-1 rounded-full text-[10px] font-mono font-bold flex items-center justify-center"
        style={on ? { background: color, color: "#020617" } : { background: "rgba(255,255,255,0.08)", color: "#94a3b8" }}
      >
        {count}
      </span>
      <span className="filter-icon w-11 h-11 mb-2 transition-transform group-hover:scale-110" style={{ color: on ? color : "#64748b" }}>
        <Icon active={on} />
      </span>
      <span className={`font-cyber font-black text-[11px] tracking-[0.15em] ${on ? "text-white" : "text-slate-300"}`}>{label}</span>
      <span className="filter-hint text-[9px] font-mono text-slate-500 mt-0.5 leading-tight">{hint}</span>
      {on && (
        <motion.span
          layoutId={`${layoutGroup}-on`}
          className="absolute -bottom-px left-3 right-3 h-[3px]"
          style={{ background: color, boxShadow: `0 0 12px ${color}` }}
        />
      )}
    </motion.button>
  );
}
