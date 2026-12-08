import { useRef } from 'react'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import ScrambleText from './fx/ScrambleText'

const SECTION_INDEX = { about: '01', skills: '02', projects: '03', achievements: '04' }

export default function SectionWrapper({ id, title, subtitle, children, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const bgX = useTransform(scrollYProgress, [0, 1], ['12%', '-22%'])
  const num = SECTION_INDEX[id]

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
      {inView && (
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
          {subtitle && (
            <p className="text-cyan-500/80 text-xs font-mono font-bold tracking-[0.4em] uppercase mb-3 flex items-center justify-center gap-3">
              {num && <span className="text-fuchsia-400">[{num}]</span>}
              <span>{'// '}<ScrambleText text={subtitle} duration={600} /></span>
            </p>
          )}
          <h2
            className="text-4xl md:text-6xl font-black text-white tracking-tight glitch-auto neon-title"
            data-text={title}
          >
            <ScrambleText text={title} duration={1000} />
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
