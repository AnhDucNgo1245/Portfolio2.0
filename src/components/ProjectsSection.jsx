import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence, useInView } from 'framer-motion'
import { ChevronLeft, ChevronRight, Monitor, Smartphone, Gamepad2, Crown } from 'lucide-react'
import { PROJECTS, PROJECT_FILTERS, SELECT_PROJECT_EVENT, hasLive, hasCode } from '../data/projects'
import SectionWrapper from './SectionWrapper'
import ScrambleText from './fx/ScrambleText'
import TiltCard from './fx/TiltCard'
import { useManga } from './fx/theme'
import { Starburst, SpeedLines } from './manga/MangaFx'
import ProjectPreview from './projects/ProjectPreview'
import { AllIcon, LaptopIcon, PhoneIcon, GamepadIcon, LiveIcon, CodeIcon } from './projects/FilterIcons'

const KIND_ICON = { web: Monitor, mobile: Smartphone, game: Gamepad2 }
const pad = (n) => String(n).padStart(2, '0')

function Badges({ p, small }) {
  const cls = `proj-badge ${small ? 'text-[8px] px-1.5' : 'text-[9px] px-2'} py-px font-mono font-bold tracking-widest border`
  return (
    <>
      {hasLive(p) && <span className={`${cls} is-live border-lime-400/60 text-lime-300 bg-lime-400/10`}>● LIVE</span>}
      {hasCode(p) && <span className={`${cls} border-cyan-400/50 text-cyan-300 bg-cyan-400/10`}>{'</>'} CODE</span>}
      {/lead/i.test(p.role) && <span className={`${cls} border-yellow-400/60 text-yellow-300 bg-yellow-400/10`}>♛ LEAD</span>}
    </>
  )
}

/* ---------------- Filter bar: device cards ---------------- */
const FILTER_META = {
  all: { Icon: AllIcon, color: '#e2e8f0', hint: 'Everything', group: 'type' },
  web: { Icon: LaptopIcon, color: '#22d3ee', hint: 'Sites & web apps', group: 'type' },
  mobile: { Icon: PhoneIcon, color: '#f472b6', hint: 'Phone apps', group: 'type' },
  game: { Icon: GamepadIcon, color: '#a78bfa', hint: 'Playable games', group: 'type' },
  live: { Icon: LiveIcon, color: '#a3e635', hint: 'Try it online', group: 'extra' },
  code: { Icon: CodeIcon, color: '#facc15', hint: 'Source on GitHub', group: 'extra' },
}

function FilterCard({ f, on, onClick }) {
  const m = FILTER_META[f.id]
  const n = PROJECTS.filter(f.test).length
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.95 }}
      aria-pressed={on}
      className={`filter-card manga-panel manga-sm ${on ? 'is-active' : ''} group relative w-full h-full flex flex-col items-center text-center px-2 pt-4 pb-3 border transition-colors ${
        on ? 'bg-[#0a1a2e]' : 'bg-[#050e1a]/80 border-white/10 hover:border-white/25'
      }`}
      style={on ? { borderColor: m.color, boxShadow: `0 0 28px ${m.color}40, inset 0 0 20px ${m.color}18` } : undefined}
    >
      <span
        className="filter-count absolute top-1.5 right-1.5 min-w-5 h-5 px-1 rounded-full text-[10px] font-mono font-bold flex items-center justify-center"
        style={on ? { background: m.color, color: '#020617' } : { background: 'rgba(255,255,255,0.08)', color: '#94a3b8' }}
      >
        {n}
      </span>
      <span className="filter-icon w-11 h-11 mb-2 transition-transform group-hover:scale-110" style={{ color: on ? m.color : '#64748b' }}>
        <m.Icon active={on} />
      </span>
      <span className={`font-cyber font-black text-[11px] tracking-[0.15em] ${on ? 'text-white' : 'text-slate-300'}`}>{f.label}</span>
      <span className="filter-hint text-[9px] font-mono text-slate-500 mt-0.5 leading-tight">{m.hint}</span>
      {on && (
        <motion.span layoutId="filter-on" className="absolute -bottom-px left-3 right-3 h-[3px]" style={{ background: m.color, boxShadow: `0 0 12px ${m.color}` }} />
      )}
    </motion.button>
  )
}

function FilterBar({ filter, setFilter }) {
  const group = (g) => PROJECT_FILTERS.filter((f) => FILTER_META[f.id].group === g)
  return (
    <div className="flex flex-col md:flex-row md:items-stretch justify-center gap-3 md:gap-6 mb-10">
      <div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {group('type').map((f) => (
            <div key={f.id} className="w-full sm:w-[118px]">
              <FilterCard f={f} on={filter === f.id} onClick={() => setFilter(f.id)} />
            </div>
          ))}
        </div>
      </div>
      <div className="hidden md:block w-px self-stretch bg-gradient-to-b from-transparent via-white/15 to-transparent filter-divider" />
      <div>
        <div className="grid grid-cols-2 gap-3">
          {group('extra').map((f) => (
            <div key={f.id} className="w-full sm:w-[118px]">
              <FilterCard f={f} on={filter === f.id} onClick={() => setFilter(f.id)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Spotlight ---------------- */
function Spotlight({ p, index, pos, total, onPrev, onNext, manga }) {
  const KindIcon = KIND_ICON[p.kind]
  return (
    <div className="manga-panel spotlight relative bg-[#020617]/85 border overflow-hidden" style={{ borderColor: p.color + '70', boxShadow: `0 0 50px ${p.color}25` }}>
      {/* top bar */}
      <div className="relative z-10 flex items-center justify-between px-5 py-3 border-b" style={{ borderColor: p.color + '30' }}>
        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.3em]">
          <span className="text-slate-500">MISSION</span>
          <span className="text-white font-bold text-sm">{pad(index + 1)}</span>
          <span className="text-slate-600">/ {pad(PROJECTS.length)}</span>
          <span className="hidden sm:inline-flex items-center gap-1.5 ml-3 text-slate-400">
            <KindIcon className="w-3.5 h-3.5" style={{ color: p.color }} /> {p.kind.toUpperCase()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden md:inline text-[9px] font-mono text-slate-600 tracking-widest mr-1">← → KEYS</span>
          <button onClick={onPrev} aria-label="Previous project" className="spot-nav w-8 h-8 flex items-center justify-center border border-white/10 text-slate-300 hover:text-white hover:border-cyan-400/60 transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[10px] font-mono text-slate-500 w-10 text-center">{pos + 1}/{total}</span>
          <button onClick={onNext} aria-label="Next project" className="spot-nav w-8 h-8 flex items-center justify-center border border-white/10 text-slate-300 hover:text-white hover:border-cyan-400/60 transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={p.name}
          initial={{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
          animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
          exit={{ opacity: 0, clipPath: 'inset(0 0 0 100%)' }}
          transition={{ duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
          className="relative grid lg:grid-cols-[1.15fr_1fr]"
        >
          {/* Preview */}
          <div className="relative p-5 lg:border-r" style={{ borderColor: p.color + '25' }}>
            {manga && (
              <SpeedLines className="absolute inset-0 w-full h-full opacity-[0.12] pointer-events-none" inner={0.35} count={60} />
            )}
            <div className="relative aspect-[16/11]">
              <ProjectPreview project={p} manga={manga} />
            </div>
            <div className="mt-2 text-[9px] font-mono tracking-[0.2em] text-slate-600">ILLUSTRATIVE PREVIEW · NOT A SCREENSHOT</div>
          </div>

          {/* Info */}
          <div className="relative p-6 flex flex-col">
            <div
              aria-hidden
              className="proj-index absolute right-2 bottom-0 font-cyber font-black text-[9rem] leading-none pointer-events-none select-none"
              style={{ color: 'transparent', WebkitTextStroke: `1px ${p.color}30` }}
            >
              {pad(index + 1)}
            </div>
            {manga && (
              <motion.div
                initial={{ scale: 0, rotate: -60 }}
                animate={{ scale: 1, rotate: 12 }}
                transition={{ type: 'spring', stiffness: 420, damping: 11, delay: 0.2 }}
                className="absolute -top-2 right-3 w-20 h-20 z-20 pointer-events-none"
              >
                <Starburst strokeWidth={3} className="w-full h-full">
                  <span className="font-manga text-lg text-[#111]">{hasLive(p) ? 'LIVE!' : 'NEW!'}</span>
                </Starburst>
              </motion.div>
            )}

            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[10px] font-mono tracking-widest text-slate-500">{p.period}</span>
              <Badges p={p} />
            </div>
            <h3 className="font-cyber font-black text-3xl xl:text-4xl text-white uppercase tracking-wide leading-tight mb-1" style={{ textShadow: `0 0 18px ${p.color}60` }}>
              <ScrambleText text={p.name} trigger="mount" duration={600} />
            </h3>
            <div className="text-[11px] font-mono tracking-[0.25em] mb-5 flex items-center gap-2" style={{ color: p.color }}>
              {/lead/i.test(p.role) && <Crown className="w-3.5 h-3.5" />}
              {p.role.toUpperCase()}
            </div>

            <p className="manga-bubble-box text-slate-300 text-sm leading-relaxed mb-6 font-mono">
              <span style={{ color: p.color }}>&gt; </span>
              {p.desc}
            </p>

            <div className="text-[9px] font-mono text-slate-500 uppercase tracking-[0.25em] mb-2">Built with</div>
            <div className="flex flex-wrap gap-2 mb-6">
              {p.tech.map((t, i) => (
                <motion.span
                  key={t}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.06 }}
                  className="manga-chip text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1.5 border"
                  style={{ color: p.color, borderColor: p.color + '50', background: p.color + '12' }}
                >
                  {t}
                </motion.span>
              ))}
            </div>

            <div className="mt-auto flex flex-wrap gap-3 relative z-10">
              {p.links.length ? (
                p.links.map((l) => (
                  <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-cyber !px-4 !py-2 !text-[10px] flex items-center gap-2" style={{ color: p.color, borderColor: p.color + '60' }}>
                    <l.icon className="w-4 h-4" /> {l.label}
                  </a>
                ))
              ) : (
                <span className="text-[10px] font-mono text-slate-500 border border-dashed border-white/10 px-3 py-2">NO PUBLIC LINK YET</span>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* ---------------- Tile ---------------- */
const Tile = forwardRef(function Tile({ p, index, active, onClick }, ref) {
  const KindIcon = KIND_ICON[p.kind]
  return (
    <motion.button
      ref={ref}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      transition={{ duration: 0.25 }}
      onClick={onClick}
      className="text-left"
    >
      <TiltCard
        color={p.color}
        max={10}
        className={`manga-panel manga-sm ${active ? 'is-active' : ''} shine group h-full bg-[#050e1a]/90 border p-4 overflow-hidden transition-colors`}
        style={{ borderColor: active ? p.color : 'rgba(255,255,255,0.06)' }}
      >
        <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ background: p.color, boxShadow: active ? `0 0 14px ${p.color}` : 'none' }} />
        <div
          aria-hidden
          className="proj-index absolute -right-1 -bottom-4 font-cyber font-black text-6xl leading-none pointer-events-none"
          style={{ color: 'transparent', WebkitTextStroke: `1px ${p.color}${active ? '70' : '30'}` }}
        >
          {pad(index + 1)}
        </div>
        <div className="flex items-center justify-between mb-3">
          <KindIcon className="w-4 h-4" style={{ color: p.color }} />
          <span className="text-[9px] font-mono text-slate-600">{p.period}</span>
        </div>
        <div className="font-cyber font-black text-[13px] tracking-wide uppercase text-white leading-tight mb-1 pr-6">{p.name}</div>
        <div className="text-[9px] font-mono text-slate-500 truncate mb-3">{p.tech.slice(0, 3).join(' · ')}</div>
        <div className="flex flex-wrap gap-1">
          <Badges p={p} small />
        </div>
        {active && (
          <motion.div layoutId="tile-active" className="absolute inset-0 border-2 pointer-events-none" style={{ borderColor: p.color }} />
        )}
      </TiltCard>
    </motion.button>
  )
})

export default function ProjectsSection() {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [filter, setFilter] = useState('all')
  const manga = useManga()
  const rootRef = useRef(null)
  const inView = useInView(rootRef, { amount: 0.3 })

  const visible = useMemo(() => {
    const f = PROJECT_FILTERS.find((x) => x.id === filter)
    return PROJECTS.map((p, i) => ({ p, i })).filter(({ p }) => f.test(p))
  }, [filter])

  // keep the selection inside the current filter
  useEffect(() => {
    if (!visible.some((v) => v.i === selectedIndex)) setSelectedIndex(visible[0]?.i ?? 0)
  }, [visible, selectedIndex])

  const pos = Math.max(0, visible.findIndex((v) => v.i === selectedIndex))
  const go = (d) => setSelectedIndex(visible[(pos + d + visible.length) % visible.length].i)

  // ← → keyboard navigation while the section is on screen
  useEffect(() => {
    if (!inView) return
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Skills section can deep-link into a project
  useEffect(() => {
    const onSelect = (e) => {
      const i = PROJECTS.findIndex((p) => p.name === e.detail)
      if (i >= 0) {
        setFilter('all')
        setSelectedIndex(i)
      }
    }
    window.addEventListener(SELECT_PROJECT_EVENT, onSelect)
    return () => window.removeEventListener(SELECT_PROJECT_EVENT, onSelect)
  }, [])

  const active = PROJECTS[selectedIndex]

  return (
    <SectionWrapper id="projects" title="MY PROJECTS" subtitle="combat_logs">
      <div ref={rootRef} className="max-w-6xl mx-auto">
        <FilterBar filter={filter} setFilter={setFilter} />

        <Spotlight
          p={active}
          index={selectedIndex}
          pos={pos}
          total={visible.length}
          onPrev={() => go(-1)}
          onNext={() => go(1)}
          manga={manga}
        />

        {/* Mission tiles */}
        <motion.div layout className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 mt-6 [overflow-anchor:none]">
          <AnimatePresence mode="popLayout">
            {visible.map(({ p, i }) => (
              <Tile key={p.name} p={p} index={i} active={i === selectedIndex} onClick={() => setSelectedIndex(i)} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </SectionWrapper>
  )
}
