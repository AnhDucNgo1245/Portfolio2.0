import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Mail, ChevronDown, Menu, X, Zap, Terminal } from "lucide-react";
import ThreeBackground from "./components/ThreeBackground";
import IDCard from "./components/IDCard";
import TypewriterRole from "./components/TypewriterRole";
import AboutSection from "./components/AboutSection";
import SkillsSection from "./components/SkillsSection";
import ProjectsSection from "./components/ProjectsSection";
import AchievementsSection from "./components/AchievementsSection";
import ErrorBoundary from "./components/ErrorBoundary";
import BusyWorkspace from "./components/workspace/BusyWorkspace";
import CyberCursor from "./components/CyberCursor";
import BootSequence from "./components/BootSequence";
import { HeroHud, HeroTicker } from "./components/HeroHud";
import ScrambleText from "./components/fx/ScrambleText";
import { Magnetic, useActiveSection } from "./components/fx/misc";
import { DataRain, MouseSpotlight, SideRail, ScrollBar, Overdrive, toggleOverdrive } from "./components/fx/GlobalFx";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Archives", href: "#achievements" },
  { label: "Contact", href: "#footer" },
];
const NAV_IDS = NAV_LINKS.map((l) => l.href.slice(1));

/* Cyber Plasma Saber (Yellow) shown when hovering a nav link */
function PlasmaSaber() {
  return (
    <svg width="24" height="150" viewBox="0 0 24 150" fill="none" className="text-yellow-400 drop-shadow-[0_0_12px_rgba(250,204,21,0.9)]">
      {/* Plasma Blade Aura */}
      <path d="M12 10L12 85" stroke="currentColor" strokeWidth="7" strokeLinecap="round" opacity="0.5" className="blur-[1px]" />
      {/* Plasma Blade Core */}
      <path d="M12 10L12 85" stroke="white" strokeWidth="2.5" strokeLinecap="round" className="drop-shadow-[0_0_4px_rgba(255,255,255,0.8)]" />
      <path d="M10.5 10L12 0L13.5 10L12 15L10.5 10Z" fill="white" />
      {/* Angled Tech Guard */}
      <path d="M6 82L12 85L18 82L12 89Z" fill="#0f172a" stroke="currentColor" strokeWidth="1.5" />
      {/* Tech Hilt */}
      <rect x="10" y="86" width="4" height="22" rx="1" fill="#0f172a" stroke="currentColor" strokeWidth="1" />
      <line x1="9" y1="92" x2="15" y2="92" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="9" y1="98" x2="15" y2="98" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="9" y1="104" x2="15" y2="104" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      {/* Glowing Power Cell inside Pommel */}
      <circle cx="12" cy="112" r="3" fill="#0f172a" stroke="currentColor" strokeWidth="1" />
      <circle cx="12" cy="112" r="1.5" fill="#fde047" className="animate-pulse shadow-[0_0_5px_rgba(253,224,71,1)]" />
      {/* Data Stream / Energy Emitting */}
      <motion.g
        animate={{ y: [0, 6, 0], opacity: [0.3, 0.8, 0.3] }}
        transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
      >
        <line x1="12" y1="117" x2="12" y2="135" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
        <rect x="11" y="137" width="2" height="3" fill="currentColor" />
        <rect x="10.5" y="125" width="3" height="1" fill="white" />
      </motion.g>
    </svg>
  );
}

function NavbarLink({ label, href, index, active }) {
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef(null);

  return (
    <a
      ref={ref}
      href={href}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`text-sm font-bold transition-all tracking-[0.2em] relative px-5 py-2 flex items-center group shrink-0 uppercase italic ${
        active ? "text-white" : "text-slate-400 hover:text-yellow-400"
      }`}
    >
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ x: -25, y: -100, opacity: 0, scaleY: 1.5 }}
            animate={{ x: -35, y: -15, opacity: 1, scaleY: 1 }}
            exit={{ x: -25, y: 60, opacity: 0, scaleY: 0.5 }}
            transition={{ y: { type: "spring", stiffness: 700, damping: 18 } }}
            className="absolute z-0 pointer-events-none flex flex-col items-center"
          >
            <PlasmaSaber />
          </motion.div>
        )}
      </AnimatePresence>

      {active && (
        <motion.span
          layoutId="nav-active"
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="absolute inset-0 border border-fuchsia-400/60 bg-fuchsia-500/10 shadow-[0_0_18px_rgba(232,121,249,0.35),inset_0_0_12px_rgba(232,121,249,0.2)]"
          style={{ clipPath: "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)" }}
        />
      )}

      <motion.span animate={{ x: isHovered ? 12 : 0 }} className="relative z-10 whitespace-nowrap flex items-baseline gap-1.5">
        <span className="text-[9px] not-italic font-mono text-fuchsia-400/80">{String(index + 1).padStart(2, "0")}</span>
        <ScrambleText text={label} trigger="hover" hoverTarget={ref} duration={420} />
      </motion.span>

      <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-yellow-400 transition-all duration-300 group-hover:w-full shadow-[0_0_8px_#facc15]" />
    </a>
  );
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const active = useActiveSection(NAV_IDS);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handler);
    return () => window.removeEventListener("scroll", handler);
  }, []);

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8 }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "backdrop-blur-xl bg-[#040a16]/80 shadow-[0_10px_40px_rgba(0,0,0,0.6)]"
          : "bg-gradient-to-b from-[#020617]/80 to-transparent"
      }`}
    >
      <div className="w-full px-5 md:px-8 py-3.5 grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-3 justify-self-start group">
          <span className="relative w-9 h-9 flex items-center justify-center shrink-0">
            <span className="absolute inset-0 border-2 border-cyan-400/70 rotate-45 group-hover:rotate-[135deg] transition-transform duration-700 shadow-[0_0_12px_rgba(34,211,238,0.5)]" />
            <span className="absolute inset-1.5 border border-fuchsia-400/70 rotate-45 animate-spin-slow" />
            <span className="relative font-cyber font-black text-[11px] text-white">DA</span>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-cyber text-cyan-300 text-base md:text-lg tracking-wider font-bold glitch-auto" data-text="DA's Portfolio">
              DA's Portfolio
            </span>
            <span className="text-[8px] font-mono tracking-[0.35em] text-fuchsia-400/80 mt-1">
              v2.077 <span className="text-lime-400 animate-pulse">● LIVE</span>
            </span>
          </span>
        </a>

        {/* Links */}
        <div className="hidden md:flex justify-center gap-1 lg:gap-4 items-center">
          {NAV_LINKS.map((link, i) => (
            <NavbarLink key={link.label} {...link} index={i} active={active === link.href.slice(1)} />
          ))}
        </div>

        {/* Right actions */}
        <div className="flex justify-end items-center gap-3">
          <button
            onClick={toggleOverdrive}
            title="OVERDRIVE (or try the Konami code)"
            className="hidden md:flex w-9 h-9 items-center justify-center border border-yellow-400/40 text-yellow-300 hover:bg-yellow-400 hover:text-[#020617] hover:shadow-[0_0_20px_#facc15] transition-all"
            style={{ clipPath: "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)" }}
          >
            <Zap className="w-4 h-4" />
          </button>
          <Magnetic className="hidden lg:inline-block">
            <a href="mailto:ngoducanhzza@gmail.com" className="btn-hire">
              HIRE_ME
            </a>
          </Magnetic>
          <button onClick={() => setMobileOpen((v) => !v)} className="md:hidden text-cyan-300 p-1">
            {mobileOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Animated neon baseline */}
      <div className={`nav-line transition-opacity duration-500 ${scrolled ? "opacity-100" : "opacity-40"}`} />

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.4, ease: [0.7, 0, 0.3, 1] }}
            className="md:hidden fixed inset-x-0 top-[64px] h-[calc(100vh-64px)] bg-[#020617]/95 backdrop-blur-xl border-t border-fuchsia-500/30"
          >
            <div className="px-8 py-10 flex flex-col gap-6">
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  initial={{ x: -40, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.07 }}
                  className="font-cyber font-black text-3xl uppercase tracking-wider text-white flex items-baseline gap-3"
                >
                  <span className="text-xs font-mono text-fuchsia-400">{String(i + 1).padStart(2, "0")}</span>
                  <span className="glitch-auto" data-text={link.label}>
                    {link.label}
                  </span>
                </motion.a>
              ))}
              <button
                onClick={() => {
                  toggleOverdrive();
                  setMobileOpen(false);
                }}
                className="mt-6 self-start btn-cyber !text-yellow-300 !border-yellow-400/50"
              >
                ⚡ Overdrive
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function HeroSection() {
  return (
    <section id="home" className="min-h-screen flex items-center px-6 pt-20 pb-20 relative overflow-hidden">
      <div className="absolute left-0 right-0 top-1/3 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent pointer-events-none" />
      <div className="absolute left-0 right-0 bottom-1/3 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent pointer-events-none" />

      <ErrorBoundary>
        <BusyWorkspace />
      </ErrorBoundary>
      <HeroHud />

      <div className="max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-16 items-center relative z-10 pointer-events-none">
        <div className="[&_a]:pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 mb-6"
          >
            <div className="h-[2px] w-10 bg-gradient-to-r from-fuchsia-500 to-cyan-400 shadow-[0_0_8px_#e879f9]" />
            <span className="text-cyan-300/80 text-sm font-mono font-bold uppercase tracking-[0.3em]">
              <ScrambleText text="> Hello, I am" trigger="mount" delay={300} />
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter mb-4"
          >
            <span className="glitch-auto neon-flicker" data-text="NGO">
              NGO
            </span>
            <br />
            <span className="text-gradient glitch-auto" data-text="DUC ANH">
              DUC ANH
            </span>
          </motion.h1>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mb-8">
            <TypewriterRole />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap gap-2 mb-10"
          >
            {["Java", "ReactJS", "NodeJS", "Unity", "FPT University"].map((tag, i) => (
              <motion.span
                key={tag}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + i * 0.08 }}
                className="text-xs px-3 py-1 border border-cyan-500/30 bg-[#050e1a]/80 text-cyan-300/80 font-mono shadow-[0_0_10px_rgba(34,211,238,0.15)]"
              >
                {tag}
              </motion.span>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0 }}
            className="flex gap-6 items-center pointer-events-auto"
          >
            <Magnetic>
              <a href="#about" className="btn-cyber btn-cyber-glow">
                Explore
              </a>
            </Magnetic>
            <a
              href="https://github.com/AnhDucNgo1245"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-slate-400 hover:text-fuchsia-300 transition-all font-mono font-bold text-xs uppercase tracking-widest"
            >
              <Github className="w-5 h-5" /> // GITHUB_LINK
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="flex justify-center pointer-events-auto"
        >
          <ErrorBoundary>
            <IDCard />
          </ErrorBoundary>
        </motion.div>
      </div>

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 1.8 }}
        className="absolute bottom-14 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10 pointer-events-none"
      >
        <span className="text-slate-500 text-[9px] uppercase tracking-[0.4em] font-mono">Scroll Down</span>
        <ChevronDown className="w-5 h-5 text-fuchsia-400/70" />
      </motion.div>

      <HeroTicker />
    </section>
  );
}

function CyberDivider({ icon = "❖", code = "0x00" }) {
  return (
    <div className="relative flex items-center gap-6 px-6 max-w-6xl mx-auto py-6">
      <div className="flex-1 h-px bg-cyan-500/20 relative overflow-hidden">
        <span className="divider-pulse" />
      </div>
      <div className="relative w-10 h-10 flex items-center justify-center">
        <span className="absolute inset-0 border border-cyan-400/50 rotate-45 animate-spin-slow" />
        <span className="absolute inset-2 border border-fuchsia-400/60 rotate-45" />
        <span className="font-mono text-base text-cyan-300 drop-shadow-[0_0_8px_rgba(34,211,238,0.9)]">{icon}</span>
        <span className="absolute -bottom-5 text-[8px] font-mono tracking-[0.3em] text-slate-600">{code}</span>
      </div>
      <div className="flex-1 h-px bg-fuchsia-500/20 relative overflow-hidden">
        <span className="divider-pulse divider-pulse-rev" />
      </div>
    </div>
  );
}

const FOOTER_TICKER = "END_OF_TRANSMISSION /// THANKS FOR VISITING /// STAY CYBER /// ";

function Footer() {
  return (
    <footer id="footer" className="relative mt-24 pt-24 overflow-hidden border-t border-fuchsia-500/20">
      <div className="absolute inset-0 footer-grid pointer-events-none" />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] max-w-full h-[400px] bg-fuchsia-600/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-6 text-center">
        <p className="text-fuchsia-400 font-mono text-xs tracking-[0.5em] mb-6">
          [05] {"// "}
          <ScrambleText text="UPLINK_READY" />
        </p>
        <h2 className="font-cyber font-black text-4xl sm:text-6xl md:text-7xl leading-[1.05] tracking-tight mb-10">
          <span className="block text-white glitch-auto" data-text="LET'S BUILD">
            LET'S BUILD
          </span>
          <span className="block text-gradient-hot glitch-auto" data-text="THE FUTURE">
            THE FUTURE
          </span>
        </h2>

        <div className="max-w-xl mx-auto text-left bg-[#020617]/90 border border-cyan-500/30 shadow-[0_0_40px_rgba(34,211,238,0.12)] mb-12">
          <div className="flex items-center gap-2 px-3 py-2 border-b border-cyan-500/20 text-[10px] font-mono text-cyan-300 tracking-widest">
            <Terminal className="w-3.5 h-3.5" /> contact.sh
            <span className="ml-auto flex gap-1.5">
              <i className="w-2 h-2 bg-fuchsia-500" />
              <i className="w-2 h-2 bg-yellow-400" />
              <i className="w-2 h-2 bg-lime-400" />
            </span>
          </div>
          <div className="p-4 font-mono text-xs space-y-1.5">
            <div className="text-cyan-300">&gt; ./contact --init</div>
            <div className="text-slate-400">
              <span className="text-lime-400">[OK]</span> mail: <span className="text-white">ngoducanhzza@gmail.com</span>
            </div>
            <div className="text-slate-400">
              <span className="text-lime-400">[OK]</span> github: <span className="text-white">AnhDucNgo1245</span>
            </div>
            <div className="text-slate-400">
              <span className="text-yellow-300">[STATUS]</span> open to internships &amp; freelance
            </div>
            <div className="text-cyan-300">
              &gt; <span className="inline-block w-2 h-3.5 bg-cyan-300 align-middle animate-pulse" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-6 mb-16">
          <Magnetic>
            <a href="mailto:ngoducanhzza@gmail.com" className="btn-cyber btn-cyber-glow flex items-center gap-2">
              <Mail className="w-4 h-4" /> Send_Signal
            </a>
          </Magnetic>
          <Magnetic>
            <a
              href="https://github.com/AnhDucNgo1245"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cyber flex items-center gap-2 !text-fuchsia-300 !border-fuchsia-400/40"
            >
              <Github className="w-4 h-4" /> Github
            </a>
          </Magnetic>
        </div>

        <p className="text-slate-600 text-[10px] font-mono tracking-[0.3em] uppercase mb-2">psst… try ↑ ↑ ↓ ↓ ← → ← → B A</p>
        <p className="text-slate-500 text-[10px] tracking-[0.4em] uppercase pb-10">© 2025 Ngo Duc Anh · Cyber-Swordcraft Edition</p>
      </div>

      <div className="relative overflow-hidden bg-fuchsia-500 text-[#020617] py-1.5">
        <div className="ticker-track ticker-reverse flex whitespace-nowrap font-cyber font-black text-[11px] tracking-[0.25em]">
          <span>{FOOTER_TICKER.repeat(6)}</span>
          <span aria-hidden>{FOOTER_TICKER.repeat(6)}</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <div
      className="min-h-screen text-slate-100 font-sans overflow-x-hidden selection:bg-fuchsia-500/40 selection:text-white"
      style={{ background: "#050e1a" }}
    >
      <ErrorBoundary fallback={<div className="fixed inset-0 z-0" style={{ background: "#020617" }} />}>
        <ThreeBackground />
      </ErrorBoundary>
      <DataRain />

      {/* Premium Global Overlays */}
      <div className="cyber-grid-floor" />
      <MouseSpotlight />
      <div className="scanlines" />
      <div className="noise-overlay" />
      <div className="vignette" />
      <BootSequence />
      <CyberCursor />
      <ScrollBar />
      <SideRail />
      <Overdrive />

      <Navbar />

      <div className="relative z-10 od-target">
        <HeroSection />
        <CyberDivider icon="✦" code="0xA1" />
        <ErrorBoundary>
          <AboutSection />
        </ErrorBoundary>
        <CyberDivider icon="❖" code="0xB2" />
        <ErrorBoundary>
          <SkillsSection />
        </ErrorBoundary>
        <CyberDivider icon="⚡" code="0xC3" />
        <ErrorBoundary>
          <ProjectsSection />
        </ErrorBoundary>
        <CyberDivider icon="✧" code="0xD4" />
        <ErrorBoundary>
          <AchievementsSection />
        </ErrorBoundary>

        <Footer />
      </div>
    </div>
  );
}
