import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Trophy, Medal, BadgeCheck } from 'lucide-react'
import SectionWrapper from './SectionWrapper'
import TiltCard from './fx/TiltCard'
import { CountUp } from './fx/misc'
import { useManga } from './fx/theme'
import { Starburst } from './manga/MangaFx'

const ACHIEVEMENTS = [
  { year: 2025, name: 'Top 8 – Startup Olympics 2025 (NEU)', type: 'comp' },
  { year: 2024, name: 'Top 7 – CodeFest 2024 (JSClub – FPT University)', type: 'comp' },
  { year: 2023, name: 'IELTS 6.0 Certificate', type: 'cert' },
  { year: 2018, name: 'Encouragement Award – AMC Australia', type: 'award' },
  { year: 2018, name: 'Encouragement Award – City-level Physics', type: 'award' },
  { year: 2018, name: '3rd Prize – City-level Scientific Research', type: 'award' },
  { year: 2018, name: 'Excellent Student – Lao Cai City', type: 'award' },
  { year: 2017, name: 'Encouragement Award – Computer Programming', type: 'award' },
  { year: 2017, name: 'Encouragement Award – AMC Australia', type: 'award' },
  { year: 2016, name: 'Encouragement Award – AMC Australia', type: 'award' },
]

// The three headline results, with their real rank / score
const FEATURED = [
  { rank: 'TOP 8', title: 'Startup Olympics', year: 2025, org: 'National Economics University (NEU)', type: 'comp', color: '#facc15' },
  { rank: 'TOP 7', title: 'CodeFest', year: 2024, org: 'JSClub · FPT University', type: 'comp', color: '#22d3ee' },
  { rank: '6.0', title: 'IELTS', year: 2023, org: 'English proficiency certificate', type: 'cert', color: '#e879f9' },
]

const TYPES = {
  comp: { label: 'COMPETITION', color: '#10b981', Icon: Trophy },
  cert: { label: 'CERTIFICATE', color: '#06b6d4', Icon: BadgeCheck },
  award: { label: 'ACADEMIC', color: '#fbbf24', Icon: Medal },
}

const FILTERS = [
  { id: 'all', label: 'ALL' },
  { id: 'comp', label: 'COMPETITION' },
  { id: 'cert', label: 'CERTIFICATE' },
  { id: 'award', label: 'ACADEMIC' },
]

// Chronicle columns: old → new, with the quiet years collapsed into one gap marker
const YEARS = [...new Set(ACHIEVEMENTS.map((a) => a.year))].sort((a, b) => a - b)
const COLUMNS = YEARS.flatMap((y, i) => {
  const prev = YEARS[i - 1]
  return prev && y - prev > 1 ? [{ gap: `${prev + 1}–${y - 1}` }, { year: y }] : [{ year: y }]
})

/* ---------------- Hall of Fame ---------------- */
function FameCard({ f, i, manga }) {
  const Icon = TYPES[f.type].Icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: -30 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ delay: i * 0.15, type: 'spring', stiffness: 120, damping: 14 }}
      className={i === 0 ? 'md:-translate-y-4' : ''}
    >
      <TiltCard color={f.color} max={12} className="fame-card manga-panel shine relative h-full overflow-hidden p-[2px] rounded-sm">
        {/* animated conic border */}
        <div className="fame-border absolute inset-[-60%] pointer-events-none" style={{ background: `conic-gradient(from 0deg, transparent 0 70%, ${f.color} 85%, transparent 100%)` }} />
        <div className="relative h-full bg-[#050e1a] px-6 pt-6 pb-5 flex flex-col items-center text-center">
          {manga && <span className="hanko absolute top-3 right-3 rotate-[-12deg]">達成</span>}
          <div className="relative mb-3">
            {manga ? (
              <Starburst className="w-40 h-28" points={16} strokeWidth={2.5} fill={['#ffd400', '#7dd3fc', '#fda4af'][i]}>
                <span className="font-manga text-5xl text-[#111]">{f.rank}</span>
              </Starburst>
            ) : (
              <div className="font-cyber font-black text-6xl leading-none" style={{ color: f.color, textShadow: `0 0 28px ${f.color}` }}>
                {f.rank}
              </div>
            )}
          </div>
          <Icon className="w-5 h-5 mb-2" style={{ color: f.color }} />
          <div className="font-cyber font-black text-xl tracking-wider text-white uppercase">{f.title}</div>
          <div className="text-[11px] font-mono text-slate-400 mt-1">{f.org}</div>
          <div className="mt-4 pt-3 w-full border-t border-white/10 flex justify-between text-[9px] font-mono tracking-[0.25em]">
            <span style={{ color: TYPES[f.type].color }}>{TYPES[f.type].label}</span>
            <span className="text-slate-500">{f.year}</span>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  )
}

/* ---------------- Chronicle ---------------- */
function Badge({ a, dim, delay }) {
  const T = TYPES[a.type]
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.8 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, type: 'spring', stiffness: 220, damping: 16 }}
      className={`transition-all duration-300 ${dim ? 'opacity-20 grayscale scale-95' : ''}`}
    >
      <div className="chron-badge manga-panel manga-sm group relative bg-[#0a1120]/80 border border-white/10 p-2.5 hover:-translate-y-1 transition-transform" style={{ borderTopColor: T.color }}>
        <div className="flex items-center gap-1.5 mb-1">
          <T.Icon className="w-3.5 h-3.5 shrink-0" style={{ color: T.color }} />
          <span className="text-[8px] font-mono tracking-[0.2em]" style={{ color: T.color }}>{T.label}</span>
        </div>
        <div className="text-[11px] leading-snug text-slate-200 font-medium">{a.name}</div>
      </div>
    </motion.div>
  )
}

function Chronicle({ filter }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <div className="overflow-x-auto pb-4 -mx-6 px-6">
      <div ref={ref} className="relative min-w-[880px]">
        <div className="flex items-end gap-3">
          {COLUMNS.map((col) =>
            col.gap ? (
              <div key={col.gap} className="w-16 shrink-0" />
            ) : (
              <div key={col.year} className="flex-1 flex flex-col-reverse gap-2">
                {ACHIEVEMENTS.filter((a) => a.year === col.year).map((a, k) => (
                  <Badge key={a.name} a={a} dim={filter !== 'all' && filter !== a.type} delay={0.2 + k * 0.08} />
                ))}
              </div>
            ),
          )}
        </div>

        {/* rail */}
        <div className="relative mt-5 h-[3px] bg-white/10 chron-rail">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={inView ? { scaleX: 1 } : {}}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
            style={{ originX: 0 }}
            className="chron-fill absolute inset-0 bg-gradient-to-r from-yellow-300 via-fuchsia-500 to-cyan-400 shadow-[0_0_12px_#e879f9]"
          />
          <span className="absolute -right-1 top-1/2 -translate-y-1/2 border-y-[7px] border-y-transparent border-l-[12px] border-l-cyan-400 chron-arrow" />
        </div>
        <div className="flex gap-3 mt-3">
          {COLUMNS.map((col) =>
            col.gap ? (
              <div key={col.gap} className="w-16 shrink-0 text-center text-[9px] font-mono text-slate-600 tracking-widest">
                ··· {col.gap}
              </div>
            ) : (
              <div key={col.year} className="flex-1 text-center">
                <span className="chron-year inline-block font-cyber font-black text-2xl text-white/80">{col.year}</span>
                <div className="text-[9px] font-mono text-slate-500">
                  {ACHIEVEMENTS.filter((a) => a.year === col.year).length} unlocked
                </div>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  )
}

export default function AchievementsSection() {
  const [filter, setFilter] = useState('all')
  const manga = useManga()
  const comps = ACHIEVEMENTS.filter((a) => a.type === 'comp').length

  return (
    <SectionWrapper id="achievements" title="UNLOCKED ARCHIVES" subtitle="milestones">
      <div className="max-w-6xl mx-auto">
        {/* Hall of Fame */}
        <div className="flex items-center gap-4 mb-8">
          <span className="font-cyber font-black text-sm tracking-[0.3em] text-yellow-300 whitespace-nowrap">★ HALL OF FAME</span>
          <span className="flex-1 h-px bg-gradient-to-r from-yellow-300/60 to-transparent" />
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-20 [perspective:1000px]">
          {FEATURED.map((f, i) => (
            <FameCard key={f.title} f={f} i={i} manga={manga} />
          ))}
        </div>

        {/* Chronicle header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="font-cyber font-black text-sm tracking-[0.3em] text-cyan-300 mb-2">⟶ CHRONICLE</div>
            <div className="flex gap-6 font-mono text-[10px] tracking-[0.2em] text-slate-500">
              <span>
                <b className="text-white text-lg font-cyber"><CountUp to={ACHIEVEMENTS.length} /></b> UNLOCKED
              </span>
              <span>
                <b className="text-white text-lg font-cyber"><CountUp to={comps} /></b> COMPETITIONS
              </span>
              <span>
                <b className="text-white text-lg font-cyber">{YEARS[0]}–{YEARS[YEARS.length - 1]}</b>
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {FILTERS.map((f) => {
              const on = filter === f.id
              const n = f.id === 'all' ? ACHIEVEMENTS.length : ACHIEVEMENTS.filter((a) => a.type === f.id).length
              return (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`manga-tab ${on ? 'is-active' : ''} relative px-3 py-1.5 text-[9px] font-mono font-bold tracking-[0.2em] ${on ? 'text-white' : 'text-slate-400 hover:text-cyan-300'}`}
                >
                  <div className={`absolute inset-0 border ${on ? 'border-cyan-400 bg-cyan-500/15' : 'border-white/10 bg-[#020617]'}`} />
                  <span className="relative">
                    {f.label} <span className="text-fuchsia-400">{n}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <Chronicle filter={filter} />
      </div>
    </SectionWrapper>
  )
}
