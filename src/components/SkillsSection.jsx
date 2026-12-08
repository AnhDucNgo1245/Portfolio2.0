import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SectionWrapper from './SectionWrapper'
import TiltCard from './fx/TiltCard'
import ScrambleText from './fx/ScrambleText'
import { CountUp } from './fx/misc'
import { PROJECTS, openProject } from '../data/projects'

/*
 * No self-given scores. Each skill is backed by evidence: the real projects
 * (from data/projects.js) that used it. Skills without a public project get a
 * short factual note instead.
 */
const P = PROJECTS.map((p) => p.name)
const [LOVE, CINEMA, GUNDAM, DATVIET, EMOTIQ, BECO, RRR, TODO, EVENT] = P
const WEB = [CINEMA, GUNDAM, DATVIET, EMOTIQ, BECO, TODO, EVENT]

const SKILL_CATEGORIES = {
  'LANGUAGES': [
    { name: 'JavaScript', color: '#f7df1e', projects: [LOVE, CINEMA, GUNDAM, DATVIET, EMOTIQ, TODO, EVENT] },
    { name: 'Java', color: '#f89820', main: true, projects: [BECO] },
    { name: 'C# (Unity)', color: '#9c30b4', main: true, projects: [RRR] },
    { name: 'C', color: '#00599c', projects: [], note: 'Programming foundations' },
  ],
  'FRONTEND': [
    { name: 'ReactJS', color: '#61dafb', main: true, projects: [CINEMA, GUNDAM, DATVIET, EMOTIQ, TODO, EVENT] },
    { name: 'Tailwind CSS', color: '#38bdf8', projects: [GUNDAM, EMOTIQ, BECO, TODO, EVENT] },
    { name: 'HTML', color: '#e34f26', projects: WEB },
    { name: 'CSS', color: '#264de4', projects: WEB },
  ],
  'BACKEND & DB': [
    { name: 'NodeJS', color: '#68a063', main: true, projects: [CINEMA, DATVIET] },
    { name: 'MongoDB', color: '#4db33d', projects: [LOVE, CINEMA, GUNDAM] },
    { name: 'Supabase', color: '#3ecf8e', projects: [DATVIET] },
    { name: 'MySQL', color: '#00758f', projects: [], note: 'Relational database toolkit' },
  ],
  'TOOLS & IDEs': [
    { name: 'Git / GitHub', color: '#f34f29', projects: PROJECTS.filter((p) => p.links.some((l) => l.href.includes('github.com'))).map((p) => p.name), noteSuffix: 'on github' },
    { name: 'VS Code', color: '#007acc', projects: [], note: 'Main code editor' },
    { name: 'Android Studio', color: '#3dda84', projects: [], note: 'Mobile tooling' },
    { name: 'Anti Gravity', color: '#22d3ee', projects: [], note: 'AI-powered IDE' },
  ],
}

const ALL_SKILLS = Object.values(SKILL_CATEGORIES).flat()
const TOP_USED = [...ALL_SKILLS]
  .filter((s) => s.projects.length && !s.noteSuffix)
  .sort((a, b) => b.projects.length - a.projects.length)
  .slice(0, 6)

/* ---------- Left panel: most-used tech across all projects (objective counts) ---------- */
function UsagePanel() {
  return (
    <div className="manga-panel relative bg-[#0a1526]/90 border border-cyan-500/30 p-5">
      <div className="flex items-baseline justify-between mb-1">
        <span className="font-cyber font-black text-sm tracking-[0.15em] text-white">MOST USED</span>
        <span className="text-[9px] font-mono tracking-[0.2em] text-fuchsia-300">ACROSS {PROJECTS.length} PROJECTS</span>
      </div>
      <p className="text-[10px] font-mono text-slate-500 mb-4">Counted from the projects below — no self-scoring.</p>
      <div className="space-y-3">
        {TOP_USED.map((s, i) => (
          <div key={s.name}>
            <div className="flex justify-between text-[11px] font-mono mb-1">
              <span className="text-slate-200 flex items-center gap-2">
                <i className="w-2 h-2 rotate-45" style={{ background: s.color }} />
                {s.name}
              </span>
              <span className="text-slate-400">
                <span className="text-white font-bold">{s.projects.length}</span> / {PROJECTS.length}
              </span>
            </div>
            <div className="usage-track h-2 bg-slate-900/80 border border-white/5 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                whileInView={{ width: `${(s.projects.length / PROJECTS.length) * 100}%` }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 * i, duration: 0.9, ease: 'easeOut' }}
                className="usage-fill h-full"
                style={{ background: `linear-gradient(90deg, ${s.color}80, ${s.color})`, boxShadow: `0 0 10px ${s.color}60` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Project strip: one cell per project, lit where the skill was used ---------- */
function ProjectStrip({ skill }) {
  return (
    <div className="flex gap-1">
      {PROJECTS.map((p, i) => {
        const used = skill.projects.includes(p.name)
        return (
          <button
            key={p.name}
            type="button"
            disabled={!used}
            onClick={() => openProject(p.name)}
            title={used ? `Used in ${p.name} — open project` : p.name}
            className={`strip-cell ${used ? 'is-used' : ''} flex-1 h-5 text-[8px] font-mono font-bold flex items-center justify-center border transition-transform ${
              used ? 'hover:-translate-y-0.5 cursor-pointer' : 'cursor-default'
            }`}
            style={
              used
                ? { background: `${skill.color}30`, borderColor: skill.color, color: skill.color }
                : { background: 'transparent', borderColor: 'rgba(148,163,184,0.15)', color: 'rgba(148,163,184,0.35)' }
            }
          >
            {String(i + 1).padStart(2, '0')}
          </button>
        )
      })}
    </div>
  )
}

function SkillCard({ skill, i }) {
  const n = skill.projects.length
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
      <TiltCard
        color={skill.color}
        max={6}
        className="manga-panel shine group bg-[#0a1526]/90 border border-white/5 p-5 h-full transition-all hover:border-cyan-500/50 hover:shadow-[0_0_25px_rgba(6,182,212,0.2)]"
        style={{ clipPath: 'polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px)' }}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 shrink-0 flex items-center justify-center bg-slate-900/80 border" style={{ borderColor: `${skill.color}50` }}>
              <div className="w-2.5 h-2.5 rotate-45" style={{ backgroundColor: skill.color, boxShadow: `0 0 10px ${skill.color}` }} />
            </div>
            <div className="min-w-0">
              <ScrambleText text={skill.name} trigger="mount" duration={500} delay={i * 80} className="block font-bold text-slate-100 tracking-wide truncate" />
              {skill.main && (
                <span className="main-badge inline-block mt-1 text-[8px] font-mono font-black tracking-[0.25em] px-1.5 py-px bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/50">
                  ★ MAIN STACK
                </span>
              )}
            </div>
          </div>
          {n > 0 && (
            <div className="text-right shrink-0">
              <div className="font-cyber font-black text-3xl leading-none" style={{ color: skill.color, textShadow: `0 0 12px ${skill.color}80` }}>
                <CountUp to={n} duration={0.9} />
              </div>
              <div className="text-[8px] font-mono tracking-[0.2em] text-slate-500 mt-1">{skill.noteSuffix ? skill.noteSuffix.toUpperCase() : n === 1 ? 'PROJECT' : 'PROJECTS'}</div>
            </div>
          )}
        </div>

        {n > 0 ? (
          <>
            <ProjectStrip skill={skill} />
            <div className="flex flex-wrap gap-1.5 mt-3">
              {skill.projects.slice(0, 4).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => openProject(name)}
                  className="manga-chip text-[10px] font-mono px-2 py-0.5 border border-white/10 bg-white/5 text-slate-300 hover:text-white hover:border-cyan-400/60 transition-colors"
                >
                  {name} ↗
                </button>
              ))}
              {skill.projects.length > 4 && (
                <span className="text-[10px] font-mono px-1 py-0.5 text-slate-500">+{skill.projects.length - 4} more</span>
              )}
            </div>
          </>
        ) : (
          <p className="text-xs font-mono text-slate-400 border-l-2 pl-3 py-1" style={{ borderColor: skill.color }}>
            {skill.note}
          </p>
        )}
      </TiltCard>
    </motion.div>
  )
}

function Marquee({ reverse }) {
  const items = reverse ? [...ALL_SKILLS].reverse() : ALL_SKILLS
  const row = (
    <span className="flex gap-4 pr-4">
      {items.map((s) => (
        <span key={s.name} className="manga-chip flex items-center gap-2 px-4 py-1.5 border border-white/10 bg-[#050e1a]/80 font-mono text-[11px] font-bold tracking-widest uppercase text-slate-300">
          <i className="w-1.5 h-1.5 rotate-45" style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
          {s.name}
        </span>
      ))}
    </span>
  )
  return (
    <div className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div className={`ticker-track flex ${reverse ? 'ticker-reverse' : ''}`} style={{ animationDuration: '55s' }}>
        {row}
        <span aria-hidden className="flex">{row}</span>
      </div>
    </div>
  )
}

export default function SkillsSection() {
  const [activeTab, setActiveTab] = useState('LANGUAGES')
  const skills = SKILL_CATEGORIES[activeTab]

  return (
    <SectionWrapper id="skills" title="SKILLS PROTOCOLS" subtitle="weaponry_systems">
      {/* Category Tabs */}
      <div className="flex flex-wrap justify-center gap-3 mb-4">
        {Object.keys(SKILL_CATEGORIES).map((cat, idx) => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`manga-tab ${activeTab === cat ? 'is-active' : ''} relative px-8 py-2.5 text-[10px] font-cyber font-bold uppercase tracking-[0.2em] transition-all duration-300 overflow-hidden group
              ${activeTab === cat ? 'text-white' : 'text-cyan-400/60 hover:text-cyan-300'}`}
            style={{ clipPath: 'polygon(15% 0, 100% 0, 100% 65%, 85% 100%, 0 100%, 0 35%)' }}
          >
            <div className={`absolute inset-0 transition-all duration-300 border border-cyan-500/30
              ${activeTab === cat ? 'bg-gradient-to-r from-cyan-500/30 to-fuchsia-500/30 border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-[#020617] group-hover:bg-cyan-500/5'}`}
            />
            {activeTab === cat && (
              <motion.div layoutId="activeTabGlow" className="absolute bottom-0 left-0 right-0 h-[2px] bg-fuchsia-400 shadow-[0_0_10px_#e879f9]" />
            )}
            <span className="relative z-10">
              <span className="text-fuchsia-400/70 mr-1.5">{String(idx + 1).padStart(2, '0')}</span>
              {cat}
            </span>
          </button>
        ))}
      </div>
      <p className="text-center text-[10px] font-mono tracking-[0.2em] text-slate-500 mb-10">
        CELLS <span className="text-cyan-300">01–{String(PROJECTS.length).padStart(2, '0')}</span> = PROJECTS IN THE MISSIONS LIST · CLICK TO OPEN
      </p>

      <div className="grid lg:grid-cols-[300px_1fr] gap-8 items-start max-w-5xl mx-auto">
        <UsagePanel />

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 30, skewX: -6 }}
            animate={{ opacity: 1, x: 0, skewX: 0 }}
            exit={{ opacity: 0, x: -30, skewX: 6 }}
            transition={{ duration: 0.3 }}
            className="grid md:grid-cols-2 gap-5"
          >
            {skills.map((skill, i) => (
              <SkillCard key={skill.name} skill={skill} i={i} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-16 space-y-3 -mx-6">
        <Marquee />
        <Marquee reverse />
      </div>
    </SectionWrapper>
  )
}
