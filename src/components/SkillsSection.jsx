import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import SectionWrapper from './SectionWrapper'
import TiltCard from './fx/TiltCard'
import ScrambleText from './fx/ScrambleText'
import { CountUp } from './fx/misc'
import { Monitor, Smartphone, Gamepad2 } from 'lucide-react'
import { PROJECTS, openProject } from '../data/projects'
import IconCard from './fx/IconCard'
import { mascotFocus } from './three/mascotBus'
import { BracesIcon, BrowserIcon, ServerIcon, WrenchIcon } from './projects/FilterIcons'

const KIND_ICON = { web: Monitor, mobile: Smartphone, game: Gamepad2 }
const CATEGORY_META = {
  'LANGUAGES': { Icon: BracesIcon, color: '#facc15', label: 'LANGUAGES', hint: 'JS · TS · Java · C#' },
  'FRONTEND': { Icon: BrowserIcon, color: '#22d3ee', label: 'FRONTEND', hint: 'React · Next · Three' },
  'BACKEND & DB': { Icon: ServerIcon, color: '#4ade80', label: 'BACKEND & DB', hint: 'Node · Nest · Postgres' },
  'TOOLS & IDEs': { Icon: WrenchIcon, color: '#f472b6', label: 'TOOLS', hint: 'Git · Firebase · Vercel' },
}

/*
 * No self-given scores. Each skill is backed by evidence: the real projects
 * (from data/projects.js) that used it. Skills without a public project get a
 * short factual note instead.
 */
const IKIOT = 'iKiot'
const PORT = 'TheDarkDuck Portfolio'
const DEARU = 'DearU'
const GUNDAM = 'GundamShop'
const CINEMA = 'CinemaManagement'
const DATVIET = 'DatVietSteel WMS'
const EMOTIQ = 'EmotiQ'
const BECO = 'BeCompany'
const RRR = '3Rs – Road, Rules, Racer'
const TODO = 'ToDoList'
const EVENT = 'EventHub'
const WEB = PROJECTS.filter((p) => p.kind === 'web').map((p) => p.name)

const SKILL_CATEGORIES = {
  'LANGUAGES': [
    { name: 'JavaScript', color: '#f7df1e', projects: [PORT, GUNDAM, CINEMA, DATVIET, EMOTIQ, TODO, EVENT] },
    { name: 'TypeScript', color: '#3178c6', projects: [IKIOT, DEARU] },
    { name: 'Java', color: '#f89820', projects: [BECO] },
    { name: 'C# (Unity)', color: '#9c30b4', projects: [RRR] },
    { name: 'C', color: '#00599c', projects: [], note: 'Programming foundations' },
  ],
  'FRONTEND': [
    { name: 'ReactJS', color: '#61dafb', projects: [IKIOT, PORT, DEARU, GUNDAM, CINEMA, DATVIET, EMOTIQ, TODO, EVENT] },
    { name: 'Next.js', color: '#e2e8f0', projects: [IKIOT] },
    { name: 'React Native', color: '#61dafb', projects: [DEARU] },
    { name: 'Tailwind CSS', color: '#38bdf8', projects: [IKIOT, PORT, GUNDAM, EMOTIQ, BECO, TODO, EVENT] },
    { name: 'Three.js', color: '#a78bfa', projects: [PORT, DEARU] },
    { name: 'Framer Motion / GSAP', color: '#ff4ecd', projects: [PORT, DEARU, GUNDAM] },
    { name: 'HTML / CSS', color: '#e34f26', projects: WEB },
  ],
  'BACKEND & DB': [
    { name: 'NodeJS (Express)', color: '#68a063', projects: [GUNDAM, CINEMA, DATVIET] },
    { name: 'NestJS', color: '#e0234e', projects: [IKIOT] },
    { name: 'PostgreSQL', color: '#336791', projects: [IKIOT, DATVIET] },
    { name: 'Prisma', color: '#5a67d8', projects: [IKIOT] },
    { name: 'MongoDB', color: '#4db33d', projects: [GUNDAM, CINEMA] },
    { name: 'Supabase', color: '#3ecf8e', projects: [DATVIET] },
    { name: 'MySQL', color: '#00758f', projects: [], note: 'Relational database toolkit' },
  ],
  'TOOLS & IDEs': [
    { name: 'Git / GitHub', color: '#f34f29', projects: PROJECTS.filter((p) => p.links.some((l) => l.href.includes('github.com'))).map((p) => p.name), noteSuffix: 'on github' },
    { name: 'Firebase', color: '#ffca28', projects: [DEARU, GUNDAM] },
    { name: 'Vercel', color: '#e2e8f0', projects: [PORT] },
    { name: 'Postman', color: '#ff6c37', projects: [], note: 'API testing' },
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
  const last = PROJECTS.length - 1
  return (
    <div className="flex gap-1">
      {PROJECTS.map((p, i) => {
        const used = skill.projects.includes(p.name)
        const Kind = KIND_ICON[p.kind]
        const align = i < 2 ? 'left-0' : i > last - 2 ? 'right-0' : 'left-1/2 -translate-x-1/2'
        return (
          <div key={p.name} className="relative flex-1 group/cell">
            <button
              type="button"
              disabled={!used}
              onClick={() => openProject(p.name)}
              aria-label={used ? `Open ${p.name}` : `${p.name} (not used)`}
              className={`strip-cell ${used ? 'is-used' : ''} relative w-full h-7 flex items-center justify-center border overflow-hidden transition-transform ${
                used ? 'hover:-translate-y-0.5 cursor-pointer' : 'cursor-default'
              }`}
              style={
                used
                  ? { background: `${p.color}22`, borderColor: `${p.color}aa` }
                  : { background: 'transparent', borderColor: 'rgba(148,163,184,0.15)' }
              }
            >
              <span
                className={`strip-num font-cyber font-black text-[10px] leading-none ${used ? '' : 'opacity-40'}`}
                style={{ color: used ? p.color : '#64748b' }}
              >
                {String(i + 1).padStart(2, '0')}
              </span>
            </button>
            {/* Tooltip */}
            <div
              role="tooltip"
              className={`strip-tip absolute bottom-full mb-2 ${align} z-40 pointer-events-none opacity-0 translate-y-1 group-hover/cell:opacity-100 group-hover/cell:translate-y-0 transition-all duration-150 whitespace-nowrap px-2.5 py-1.5 bg-[#020617] border text-left`}
              style={{ borderColor: used ? skill.color : 'rgba(148,163,184,0.3)' }}
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-white">
                <Kind className="w-3.5 h-3.5" style={{ color: p.color }} />
                {p.name}
              </div>
              <div className="text-[9px] font-mono mt-0.5" style={{ color: used ? skill.color : '#64748b' }}>
                {p.kind.toUpperCase()} · {used ? 'used here — click to open ↗' : 'not used here'}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function SkillCard({ skill, i }) {
  const n = skill.projects.length
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.08 }}
      onMouseEnter={(e) => mascotFocus(e.currentTarget, 'peek')}
    >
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
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="font-cyber font-black text-3xl leading-none" style={{ color: skill.color, textShadow: `0 0 12px ${skill.color}80` }}>
              <CountUp to={n} duration={0.9} />
            </div>
            <div className="text-[8px] font-mono tracking-[0.2em] text-slate-500 mt-1">{skill.noteSuffix ? skill.noteSuffix.toUpperCase() : n === 1 ? 'PROJECT' : 'PROJECTS'}</div>
          </div>
        </div>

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
      </TiltCard>
    </motion.div>
  )
}

/* Skills without a public project yet: compact chips instead of empty cards */
function Toolbox({ skills }) {
  if (!skills.length) return null
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25 }}
      className="toolbox md:col-span-2 border border-dashed border-white/15 px-4 py-3"
    >
      <div className="text-[9px] font-mono tracking-[0.3em] text-slate-500 mb-2.5">ALSO IN THE TOOLBOX · NO PUBLIC PROJECT YET</div>
      <div className="flex flex-wrap gap-2">
        {skills.map((s) => (
          <span key={s.name} className="manga-chip flex items-center gap-2 px-3 py-1.5 border border-white/10 bg-white/5">
            <i className="w-2 h-2 rotate-45 shrink-0" style={{ background: s.color, boxShadow: `0 0 8px ${s.color}` }} />
            <span className="text-[11px] font-bold text-slate-200">{s.name}</span>
            <span className="text-[10px] font-mono text-slate-500">— {s.note}</span>
          </span>
        ))}
      </div>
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
      {/* Category cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-[540px] mx-auto mb-4">
        {Object.keys(SKILL_CATEGORIES).map((cat) => {
          const m = CATEGORY_META[cat]
          const list = SKILL_CATEGORIES[cat]
          return (
            <IconCard
              key={cat}
              Icon={m.Icon}
              label={m.label}
              hint={m.hint}
              count={list.length}
              color={m.color}
              on={activeTab === cat}
              onClick={() => setActiveTab(cat)}
              layoutGroup="skill-cat"
            />
          )
        })}
      </div>
      <div className="strip-legend flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] font-mono tracking-[0.15em] text-slate-500 mb-10">
        <span>
          NUMBERS = PROJECT <span className="text-cyan-300 font-bold">#01–#{String(PROJECTS.length).padStart(2, '0')}</span> IN MY PROJECTS
        </span>
        <span className="flex items-center gap-1.5">
          <span className="legend-used w-7 h-5 border flex items-center justify-center font-cyber font-black text-[9px]" style={{ borderColor: '#f97316aa', background: '#f9731622', color: '#f97316' }}>
            03
          </span>
          used in it
        </span>
        <span className="flex items-center gap-1.5">
          <span className="legend-unused w-7 h-5 border border-slate-600/30 flex items-center justify-center font-cyber font-black text-[9px] text-slate-600">
            07
          </span>
          not used
        </span>
        <span className="text-cyan-300">HOVER = NAME · CLICK = OPEN</span>
      </div>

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
            {skills.filter((x) => x.projects.length).map((skill, i, arr) => (
              <div key={skill.name} className={arr.length === 1 ? 'md:col-span-2' : ''}>
                <SkillCard skill={skill} i={i} />
              </div>
            ))}
            <Toolbox skills={skills.filter((x) => !x.projects.length)} />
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
