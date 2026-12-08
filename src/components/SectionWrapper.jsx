import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import ScrambleText from './fx/ScrambleText'
import { useManga } from './fx/theme'
import { SpeedLines, Sfx } from './manga/MangaFx'

const SECTION_INDEX = { about: '01', skills: '02', projects: '03', achievements: '04' }
// Manga edition: Japanese chapter titles + onomatopoeia per section
const MANGA = {
  about: { jp: '自己紹介', sfx: 'ゴゴゴ' },
  skills: { jp: '必殺技', sfx: 'ズバッ!' },
  projects: { jp: '作戦記録', sfx: 'ドーン!' },
  achievements: { jp: '栄光の記録', sfx: 'キラーン' },
}

export default function SectionWrapper({ id, title, subtitle, children, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const bgX = useTransform(scrollYProgress, [0, 1], ['12%', '-22%'])
  const num = SECTION_INDEX[id]
  const manga = useManga()
  const mg = MANGA[id]

  return (
    <section id={id} className={`py-24 px-6 relative overflow-hidden ${className}`} ref={ref}>
      {/* Giant outlined background word with parallax */}
      <motion.div
        aria-hidden
        style={{ x: bgX }}
        className="absolute top-10 left-0 whitespace-nowrap font-cyber font-black text-[18vw] leading-none pointer-events-none select-none outline-word"
      >
        {title}
      </motion.div>

      {/* One-off scan sweep when the section enters */}
      {!manga && inView && (
        <motion.div
          aria-hidden
          initial={{ top: '0%', opacity: 1 }}
          animate={{ top: '100%', opacity: 0 }}
          transition={{ duration: 1.4, ease: 'easeInOut' }}
          className="absolute left-0 right-0 h-[2px] bg-cyan-300 shadow-[0_0_25px_6px_rgba(34,211,238,0.6)] pointer-events-none z-20"
        />
      )}

      {/* HUD corner brackets */}
      <div className="absolute left-4 top-4 w-16 h-16 border-t-2 border-l-2 border-cyan-500/30 pointer-events-none" />
      <div className="absolute right-4 bottom-4 w-16 h-16 border-b-2 border-r-2 border-fuchsia-500/30 pointer-events-none" />

      <div className="max-w-6xl mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          {manga && mg && (
            <div aria-hidden className="absolute left-1/2 top-[-60px] w-[900px] h-[400px] -translate-x-1/2 opacity-[0.12] pointer-events-none [mask-image:radial-gradient(closest-side,black,transparent)]">
              <SpeedLines className="w-full h-full" inner={0.2} count={80} />
            </div>
          )}
          {manga && mg && (
            <motion.div
              initial={{ scale: 2.4, opacity: 0, rotate: -25 }}
              animate={inView ? { scale: 1, opacity: 1, rotate: -12 } : {}}
              transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 11 }}
              className="absolute right-0 md:right-[3%] -top-12 hidden sm:block"
            >
              <Sfx text={mg.sfx} className="text-3xl md:text-4xl sfx-jitter" />
            </motion.div>
          )}
          {manga && mg ? (
            <p className="chapter-label mb-4 relative">
              第{num}話 <span className="mx-2">·</span> {mg.jp}
            </p>
          ) : subtitle && (
            <p className="text-cyan-500/80 text-xs font-mono font-bold tracking-[0.4em] uppercase mb-3 flex items-center justify-center gap-3">
              {num && <span className="text-fuchsia-400">[{num}]</span>}
              <span>{'// '}<ScrambleText text={subtitle} duration={600} /></span>
            </p>
          )}
          <h2
            className="relative text-4xl md:text-6xl font-black text-white tracking-tight glitch-auto neon-title"
            data-text={title}
          >
            {manga ? (
              <motion.span
                initial={{ scale: 0.3, rotate: -6, opacity: 0 }}
                animate={inView ? { scale: 1, rotate: -2, opacity: 1 } : {}}
                transition={{ type: 'spring', stiffness: 320, damping: 13 }}
                className="inline-block"
              >
                {title}
              </motion.span>
            ) : (
              <ScrambleText text={title} duration={1000} />
            )}
          </h2>
          <div className="flex items-center justify-center gap-4 mt-5">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: 0.9, delay: 0.3 }}
              style={{ originX: 1 }}
              className="h-[2px] w-24 bg-gradient-to-r from-transparent to-cyan-400 shadow-[0_0_8px_#22d3ee]"
            />
            <div className="w-2.5 h-2.5 rotate-45 border-2 border-fuchsia-400 shadow-[0_0_10px_#e879f9] animate-spin-slow" />
            <motion.div
              initial={{ scaleX: 0 }}
              animate={inView ? { scaleX: 1 } : {}}
              transition={{ duration: 0.9, delay: 0.3 }}
              style={{ originX: 0 }}
              className="h-[2px] w-24 bg-gradient-to-l from-transparent to-fuchsia-400 shadow-[0_0_8px_#e879f9]"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40, filter: 'blur(8px)' }}
          animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {children}
        </motion.div>
      </div>
    </section>
  )
}
