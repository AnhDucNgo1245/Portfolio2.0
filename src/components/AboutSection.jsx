import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Mail, Phone, MapPin, GraduationCap, Calendar } from "lucide-react";
import SectionWrapper from "./SectionWrapper";
import TiltCard from "./fx/TiltCard";
import ScrambleText from "./fx/ScrambleText";
import { CountUp } from "./fx/misc";
import Hobbies from "./Hobbies";
import { PROJECTS } from "../data/projects";
import { ACHIEVEMENTS } from "./AchievementsSection";

const ORBIT = ["REACT", "NEXT.JS", "NESTJS", "THREE.JS", "NODE", "TS"];
const STATS = [
  { to: 2, suffix: "+", label: "YEARS_CODING", color: "#22d3ee" },
  { to: PROJECTS.length, suffix: "", label: "MISSIONS", color: "#e879f9" },
  { to: ACHIEVEMENTS.filter((a) => a.type !== "cert").length, suffix: "", label: "AWARDS", color: "#facc15" },
  { to: 6, suffix: ".5", label: "IELTS", color: "#a3e635" },
];
import avatarImg from "../assets/avt-about.webp";

// "avt-about.webp" is the 400×400 face crop of "avt new.jpg" (x 300–700, y 140–540),
// i.e. exactly what the round frame shows, so it fills the frame 1:1.
const AVATAR_CROP = { width: "100%", left: 0, top: 0 };
const AVATAR_BG = { backgroundSize: "100% auto", backgroundPosition: "0 0" };

export default function AboutSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <SectionWrapper id="about" title="ABOUT ME" subtitle="system.identity">
      <div
        ref={ref}
        className="grid md:grid-cols-2 gap-12 lg:gap-16 items-center"
      >
        {/* Photo with Cyber Radar */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={inView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8 }}
          className="flex justify-center"
        >
          <div className="relative w-64 h-64 md:w-80 md:h-80 lg:-left-4 mx-auto mt-4">
            {/* Cyber Radar Background */}
            <div className="absolute inset-0 rounded-full border border-cyan-500/20 overflow-hidden bg-slate-900/50 shadow-[inset_0_0_50px_rgba(6,182,212,0.1)]">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
                className="w-full h-full origin-center"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 70%, rgba(6,182,212,0.4) 100%)",
                }}
              />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(5,14,26,0.8)_80%)]" />
              <div className="absolute top-1/2 w-full h-[1px] bg-cyan-500/30" />
              <div className="absolute left-1/2 h-full w-[1px] bg-cyan-500/30" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2/3 h-2/3 rounded-full border border-cyan-500/20" />
            </div>

            {/* Rotating Tech Rings */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
              className="absolute -inset-4 rounded-full border-[1.5px] border-dashed border-cyan-500/40"
            />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
              className="absolute -inset-8 rounded-full border-[2px] border-emerald-500/20 opacity-50"
              style={{
                borderLeftColor: "transparent",
                borderRightColor: "transparent",
              }}
            />

            <div className="manga-avatar holo-img group/avatar absolute inset-3 overflow-hidden rounded-full border-[3px] border-cyan-400/50 shadow-[0_0_25px_rgba(6,182,212,0.3)] bg-slate-900">
              <img
                src={avatarImg}
                alt="Ngô Đức Anh"
                style={AVATAR_CROP}
                className="absolute max-w-none h-auto opacity-80 mix-blend-luminosity group-hover/avatar:mix-blend-normal group-hover/avatar:opacity-100 transition-[opacity] duration-700"
              />
              <span className="holo-layer holo-r" style={{ backgroundImage: `url("${avatarImg}")`, ...AVATAR_BG }} />
              <span className="holo-layer holo-b" style={{ backgroundImage: `url("${avatarImg}")`, ...AVATAR_BG }} />
              <span className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(34,211,238,0.12)_50%)] bg-[size:100%_3px] pointer-events-none" />
            </div>

            {/* Orbiting tech chips */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 26, ease: "linear" }}
              className="absolute -inset-10 pointer-events-none"
            >
              {ORBIT.map((t, i) => {
                const a = (i / ORBIT.length) * Math.PI * 2;
                return (
                  <div
                    key={t}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}
                  >
                    <motion.span
                      animate={{ rotate: -360 }}
                      transition={{ repeat: Infinity, duration: 26, ease: "linear" }}
                      className="manga-chip block px-2 py-0.5 text-[9px] font-mono font-bold tracking-widest bg-[#020617]/90 border"
                      style={{
                        color: ["#22d3ee", "#e879f9", "#facc15"][i % 3],
                        borderColor: ["#22d3ee", "#e879f9", "#facc15"][i % 3] + "80",
                        boxShadow: `0 0 10px ${["#22d3ee", "#e879f9", "#facc15"][i % 3]}55`,
                      }}
                    >
                      {t}
                    </motion.span>
                  </div>
                );
              })}
            </motion.div>

            {/* Floating Data Badge */}
            <motion.div
              animate={{ y: [-4, 4, -4] }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="manga-panel absolute -bottom-2 -right-4 lg:-right-8 bg-[#0a1526]/90 border-l-2 border-emerald-400 px-5 py-3 shadow-[0_0_20px_rgba(16,185,129,0.3)] flex flex-col gap-0.5 backdrop-blur-md z-10"
              style={{
                clipPath:
                  "polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)",
              }}
            >
              <div className="text-emerald-400 text-[9px] font-mono tracking-widest uppercase flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                EXP_LOG
              </div>
              <div className="text-2xl font-black text-white leading-none tracking-wider">
                2+{" "}
                <span className="text-xs text-slate-400 font-mono tracking-widest">
                  YRS
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Info Terminal */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={inView ? { opacity: 1, x: 0 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="space-y-7"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-2 h-2 bg-cyan-400 rotate-45 shadow-[0_0_8px_rgba(6,182,212,1)]" />
              <div className="text-[10px] text-cyan-400 font-mono tracking-[0.4em] font-bold">
                USER_ID: NDA_04
              </div>
            </div>
            <h3 className="text-3xl sm:text-4xl font-black text-white mb-6 uppercase tracking-wider font-cyber">
              Identity: <span className="text-gradient-hot">Duc Anh</span>
            </h3>
            <div className="font-mono text-[10px] text-fuchsia-400/80 tracking-widest mb-2">
              <ScrambleText text="> cat ./identity.txt" />
            </div>

            <div className="manga-bubble-box relative bg-slate-900/40 border border-cyan-500/10 p-6 backdrop-blur-sm shadow-[inset_0_0_30px_rgba(0,0,0,0.4)]">
              {/* Target Brackets */}
              <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-cyan-500/40" />
              <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-cyan-500/40" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-cyan-500/40" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-cyan-500/40" />

              <p className="text-slate-300 leading-relaxed font-sans text-sm sm:text-base relative z-10">
                Final-year Software Engineering student at <span className="text-white font-bold tracking-wide">FPT University</span>.
                I build fullstack web and mobile products, from interactive, high-performance frontends with{" "}
                <span className="text-cyan-400 font-mono">React, Next.js &amp; Three.js</span> to REST APIs with{" "}
                <span className="text-fuchsia-400 font-mono">Node.js &amp; NestJS</span>. <span className="text-cyan-400 font-mono">IELTS 6.5</span>,
                currently decoding <span className="text-emerald-400 font-mono">Japanese Protocol</span>.
              </p>
              <div className="font-mono text-[10px] text-fuchsia-400/80 tracking-widest mt-4 mb-1.5 relative z-10">
                <ScrambleText text="> cat ./objective.txt" />
              </div>
              <p className="text-slate-300 leading-relaxed font-sans text-sm relative z-10">
                Looking for an <span className="text-white font-bold">internship or junior role</span> where I can ship real features end to end,
                learn from experienced engineers and grow into a well-rounded fullstack engineer with a strong grasp of system design.
              </p>
            </div>
          </div>

          {/* Work log */}
          <div className="manga-panel manga-sm relative bg-[#0a1526]/80 border border-fuchsia-500/25 p-3 pl-4">
            <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-fuchsia-400/70" />
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <span className="text-[9px] font-mono tracking-[0.3em] text-fuchsia-400">WORK_LOG</span>
              <span className="text-[10px] font-mono text-slate-500">04 – 08 / 2025</span>
            </div>
            <div className="text-sm font-bold text-white mt-1">
              Frontend Developer <span className="text-slate-500 font-normal">@</span>{" "}
              <span className="text-cyan-300">Vietnam Academy of Science and Technology</span>
            </div>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              Research-oriented role: evaluated modern frontend technologies and turned the findings into self-directed React projects.
            </p>
          </div>

          {/* Count-up stats */}
          <div className="grid grid-cols-4 gap-2">
            {STATS.map((st) => (
              <TiltCard key={st.label} color={st.color} max={14} className="manga-panel shine bg-[#0a1526]/80 border p-3 text-center" style={{ borderColor: st.color + "40" }}>
                <div className="font-cyber font-black text-2xl sm:text-3xl" style={{ color: st.color, textShadow: `0 0 14px ${st.color}90` }}>
                  <CountUp to={st.to} suffix={st.suffix} />
                </div>
                <div className="text-[7px] sm:text-[8px] font-mono tracking-[0.2em] text-slate-500 mt-1">{st.label}</div>
              </TiltCard>
            ))}
          </div>

          {/* Contact info HUD */}
          <div className="grid sm:grid-cols-2 gap-3">
            {[
              { icon: Calendar, text: "12/04/2005", label: "D.O.B" },
              { icon: Phone, text: "0968 315 859", label: "COMMS" },
              { icon: Mail, text: "ngoducanhzza@gmail.com", label: "NET_LINK" },
              { icon: MapPin, text: "Hanoi", label: "GEO_LOC" },
              { icon: GraduationCap, text: "FPT Univ · 2023–2027", label: "FACILITY" },
            ].map(({ icon: Icon, text, label }) => (
              <TiltCard
                key={label}
                max={8}
                className="manga-panel manga-sm shine group flex items-center gap-3 bg-[#0a1526] border border-white/5 hover:border-cyan-400/40 p-2 px-3 overflow-hidden shadow-inner transition-colors"
              >
                <div className="absolute left-0 top-0 bottom-0 w-[2px] bg-cyan-500/30 group-hover:bg-cyan-400 transition-colors shadow-[0_0_5px_rgba(34,211,238,0.5)]" />
                <div className="bg-slate-800/80 p-1.5 rounded border border-white/5">
                  <Icon className="w-3.5 h-3.5 text-cyan-400 drop-shadow-[0_0_3px_rgba(34,211,238,0.8)]" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[8px] text-slate-500 group-hover:text-fuchsia-400 font-mono tracking-[0.2em] transition-colors">
                    {label}
                  </span>
                  <ScrambleText text={text} trigger="hover" duration={400} className="text-xs text-slate-300 font-mono truncate" />
                </div>
              </TiltCard>
            ))}
          </div>

          <Hobbies />
        </motion.div>
      </div>
    </SectionWrapper>
  );
}
