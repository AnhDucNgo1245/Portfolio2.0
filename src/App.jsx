import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Github, Mail, ChevronDown, Menu, X, Sun, Moon, Terminal } from "lucide-react";
import ThreeBackground from "./components/ThreeBackground";
import ScrollMascot from "./components/three/ScrollMascot";
import IDCard from "./components/IDCard";
import TypewriterRole from "./components/TypewriterRole";
import AboutSection from "./components/AboutSection";
import SkillsSection from "./components/SkillsSection";
import ProjectsSection from "./components/ProjectsSection";
import AchievementsSection from "./components/AchievementsSection";
import ErrorBoundary from "./components/ErrorBoundary";
import CyberKatana from "./components/CyberKatana";
import BusyWorkspace from "./components/workspace/BusyWorkspace";
import CyberCursor from "./components/CyberCursor";
import BootSequence from "./components/BootSequence";
import { HeroHud, HeroTicker } from "./components/HeroHud";
import ScrambleText from "./components/fx/ScrambleText";
import { Magnetic, useActiveSection } from "./components/fx/misc";
import { DataRain, MouseSpotlight, SideRail, ScrollBar, Overdrive } from "./components/fx/GlobalFx";
import { useTheme, useManga } from "./components/fx/theme";
import { SpeedLines, Starburst, Sfx, Bubble, MangaClickFx, ThemeWipe, MangaPaper, ToBeContinued } from "./components/manga/MangaFx";
import MangaCursor from "./components/manga/MangaCursor";

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Archives", href: "#achievements" },
  { label: "Contact", href: "#footer" },
];
const NAV_IDS = NAV_LINKS.map((l) => l.href.slice(1));

function ThemeToggle({ className = "", withLabel = false, onDone }) {
  const [theme, toggle] = useTheme();
  const light = theme === "light";
  return (
    <button
      onClick={() => {
        toggle();
        onDone?.();
      }}
      title={light ? "Switch to dark (cyber) theme" : "Switch to light theme"}
      aria-label="Toggle theme"
      className={`theme-toggle flex h-9 items-center justify-center gap-2 border transition-all ${
        withLabel ? "px-4" : "w-9"
      } ${className}`}
      style={{ clipPath: "polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px)" }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ rotate: -90, scale: 0, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0, opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="flex"
        >
          {light ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </motion.span>
      </AnimatePresence>
      {withLabel && <span className="font-mono text-xs tracking-[0.2em] uppercase">{light ? "Dark mode" : "Light mode"}</span>}
    </button>
  );
}

const NAV_JP = ["自己紹介", "スキル", "作品", "実績", "連絡"];

function NavbarLink({ label, href, index, active }) {
  const [isHovered, setIsHovered] = useState(false);
  const ref = useRef(null);
  const manga = useManga();

  return (
    <a
      ref={ref}
      href={href}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`text-sm font-bold transition-all tracking-[0.2em] relative px-5 py-2 flex items-center group shrink-0 uppercase italic ${
        active ? "text-white" : "text-slate-400 hover:text-white hover:[text-shadow:0_0_10px_#e879f9,0_0_22px_#22d3ee]"
      }`}
    >
      {/* Manga: comic starburst pops behind the label + katakana caption */}
      <AnimatePresence>
        {manga && isHovered && (
          <motion.div
            key="burst"
            initial={{ scale: 0, rotate: -40 }}
            animate={{ scale: 1, rotate: index % 2 ? 6 : -6 }}
            exit={{ scale: 0, rotate: 30, opacity: 0 }}
            transition={{ type: "spring", stiffness: 520, damping: 14 }}
            className="absolute -inset-x-3 -inset-y-4 z-0 pointer-events-none"
          >
            <Starburst points={12} strokeWidth={3} className="w-full h-full" />
          </motion.div>
        )}
      </AnimatePresence>
      {manga && (
        <motion.span
          initial={false}
          animate={{ opacity: isHovered || active ? 1 : 0, y: isHovered || active ? 0 : -4 }}
          className="absolute left-1/2 -translate-x-1/2 -bottom-4 font-jp font-bold text-[9px] not-italic tracking-[0.2em] text-[#e60012] whitespace-nowrap pointer-events-none"
        >
          {NAV_JP[index]}
        </motion.span>
      )}

      <AnimatePresence>
        {!manga && isHovered && (
          <motion.div
            initial={{ x: -27, y: -110, opacity: 0, rotate: -10 }}
            animate={{ x: -37, y: -15, opacity: 1, rotate: 0 }}
            exit={{ x: -27, y: 50, opacity: 0, scaleY: 0.4, filter: "brightness(3)" }}
            transition={{
              y: { type: "spring", stiffness: 700, damping: 18 },
              rotate: { type: "spring", stiffness: 300, damping: 10 },
              opacity: { duration: 0.12 },
            }}
            className="absolute z-0 pointer-events-none flex flex-col items-center"
          >
            <CyberKatana />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Neon slash streak across the label */}
      <AnimatePresence>
        {!manga && isHovered && (
          <motion.span
            key="slash"
            initial={{ scaleX: 0, opacity: 1 }}
            animate={{ scaleX: [0, 1, 1], opacity: [1, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, times: [0, 0.45, 1], ease: "easeOut", delay: 0.12 }}
            className="absolute left-2 right-0 top-1/2 h-[2px] -rotate-6 origin-left pointer-events-none z-20 bg-gradient-to-r from-transparent via-fuchsia-300 to-cyan-200 shadow-[0_0_10px_#e879f9]"
          />
        )}
      </AnimatePresence>

      {active && (
        <motion.span
          layoutId="nav-active"
          transition={{ type: "spring", stiffness: 380, damping: 30 }}
          className="nav-active-pill absolute inset-0 border border-fuchsia-400/60 bg-fuchsia-500/10 shadow-[0_0_18px_rgba(232,121,249,0.35),inset_0_0_12px_rgba(232,121,249,0.2)]"
          style={{ clipPath: "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)" }}
        />
      )}

      <motion.span animate={{ x: isHovered && !manga ? 12 : 0, scale: isHovered && manga ? 1.12 : 1 }} className="relative z-10 whitespace-nowrap flex items-baseline gap-1.5">
        <span className="text-[9px] not-italic font-mono text-fuchsia-400/80">{String(index + 1).padStart(2, "0")}</span>
        <ScrambleText text={label} trigger="hover" hoverTarget={ref} duration={420} />
      </motion.span>

      <span className="absolute -bottom-1 left-0 w-0 h-[1.5px] bg-gradient-to-r from-fuchsia-400 via-cyan-300 to-yellow-300 transition-all duration-300 group-hover:w-full shadow-[0_0_8px_#e879f9]" />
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
            <span className="font-cyber text-cyan-300 text-base md:text-lg tracking-wider font-bold glitch-auto whitespace-nowrap" data-text="DA's Portfolio">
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
          <ThemeToggle className="hidden md:flex" />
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
              <ThemeToggle withLabel className="mt-6 self-start" onDone={() => setMobileOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function MangaHeroDecor() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden>
      {/* Concentration lines centred on the name */}
      <div className="absolute top-1/2 left-[28%] w-[170vmax] h-[170vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.13]">
        <SpeedLines className="w-full h-full" inner={0.14} count={120} />
      </div>
      {/* Menacing SFX */}
      <motion.div
        initial={{ opacity: 0, scale: 2 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5, type: "spring", stiffness: 200, damping: 12 }}
        className="absolute left-[39%] top-[12%] hidden md:block"
      >
        <Sfx text="ドドドド" vertical className="text-5xl lg:text-6xl sfx-jitter" />
      </motion.div>
      <motion.div
        initial={{ opacity: 0, scale: 2 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8, type: "spring", stiffness: 200, damping: 12 }}
        className="absolute right-[4%] bottom-[16%] hidden lg:block"
      >
        <Sfx text="ゴゴゴゴ" color="#1d4ed8" className="text-4xl sfx-jitter -rotate-12 inline-block" />
      </motion.div>
      {/* Panel gutters, like a manga page layout */}
      <div className="absolute inset-x-6 top-[84px] bottom-[64px] border-[3px] border-[#111] hidden md:block" />
    </div>
  );
}

function HeroSection() {
  const manga = useManga();
  return (
    <section id="home" className="min-h-screen flex items-center px-6 pt-20 pb-20 relative overflow-hidden">
      <div className="absolute left-0 right-0 top-1/3 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent pointer-events-none" />
      <div className="absolute left-0 right-0 bottom-1/3 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent pointer-events-none" />

      <ErrorBoundary>
        <div className="dark-only">
          <BusyWorkspace />
        </div>
      </ErrorBoundary>
      <div className="dark-only">
        <HeroHud />
      </div>
      {manga && <MangaHeroDecor />}

      <div className="max-w-6xl mx-auto w-full grid md:grid-cols-2 gap-16 items-center relative z-10 pointer-events-none">
        <div className="[&_a]:pointer-events-auto">
          {manga ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.4, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              transition={{ type: "spring", stiffness: 300, damping: 12 }}
              className="mb-8 inline-block origin-bottom-left"
            >
              <Bubble tail="left">
                <span className="font-jp font-black text-[#e60012] mr-2">やあ!</span>
                <span className="font-manga text-xl tracking-wider text-[#111]">HELLO, I AM…</span>
              </Bubble>
            </motion.div>
          ) : (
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
          )}

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="hero-name relative text-5xl md:text-7xl font-black text-white leading-tight tracking-tighter mb-4"
          >
            {manga && (
              <span className="absolute -left-14 top-1 hidden xl:block font-jp font-black text-lg text-[#e60012] sfx-vertical whitespace-nowrap tracking-[0.1em]">
                ゴー・ドゥック・アイン
              </span>
            )}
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
                className="manga-chip text-xs px-3 py-1 border border-cyan-500/30 bg-[#050e1a]/80 text-cyan-300/80 font-mono shadow-[0_0_10px_rgba(34,211,238,0.15)]"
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
          className="flex flex-col items-center pointer-events-auto"
        >
          <ErrorBoundary>
            <div className="keep-dark">
              <IDCard />
            </div>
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
  const manga = useManga();
  return (
    <footer id="footer" className="relative mt-24 pt-24 overflow-hidden border-t border-fuchsia-500/20">
      <div className="absolute inset-0 footer-grid pointer-events-none" />
      {manga && (
        <div className="absolute top-[30%] left-1/2 w-[160vmax] h-[160vmax] -translate-x-1/2 -translate-y-1/2 opacity-[0.12] pointer-events-none">
          <SpeedLines className="w-full h-full" inner={0.12} count={130} />
        </div>
      )}
      <div className="dark-only absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] max-w-full h-[400px] bg-fuchsia-600/20 blur-[120px] rounded-full pointer-events-none" />

      <div className="relative max-w-5xl mx-auto px-6 text-center">
        {manga ? (
          <p className="chapter-label mb-6">
            第05話 <span className="mx-2">·</span> 連絡
          </p>
        ) : (
          <p className="text-fuchsia-400 font-mono text-xs tracking-[0.5em] mb-6">
            [05] {"// "}
            <ScrambleText text="UPLINK_READY" />
          </p>
        )}
        <h2 className="footer-title relative font-cyber font-black text-4xl sm:text-6xl md:text-7xl leading-[1.05] tracking-tight mb-10">
          {manga && (
            <Sfx text="ドン!" className="absolute -top-14 right-0 md:right-[8%] text-4xl md:text-5xl sfx-jitter" />
          )}
          <span className="block text-white glitch-auto" data-text="LET'S BUILD">
            LET'S BUILD
          </span>
          <span className="block text-gradient-hot glitch-auto" data-text="THE FUTURE">
            THE FUTURE
          </span>
        </h2>

        <div className="manga-panel max-w-xl mx-auto text-left bg-[#020617]/90 border border-cyan-500/30 shadow-[0_0_40px_rgba(34,211,238,0.12)] mb-12">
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

        <p className="dark-only text-slate-600 text-[10px] font-mono tracking-[0.3em] uppercase mb-2">psst… try ↑ ↑ ↓ ↓ ← → ← → B A</p>
        <p className="text-slate-500 text-[10px] tracking-[0.4em] uppercase pb-2">
          © 2026 Ngo Duc Anh · {manga ? "Manga Edition" : "Cyber-Swordcraft Edition"}
        </p>
        <p className="model-credit text-slate-600 text-[10px] font-mono pb-10">
          3D mecha model{" "}
          <a
            href="https://sketchfab.com/3d-models/the-origingundamthe-origin-ver-b1fbcc97214a431bbc024f7bc929c41a"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-cyan-300"
          >
            “Gundam (THE ORIGIN ver)”
          </a>{" "}
          by{" "}
          <a href="https://sketchfab.com/nama_140" target="_blank" rel="noopener noreferrer" className="underline hover:text-cyan-300">
            みそ太郎
          </a>{" "}
          ·{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline hover:text-cyan-300">
            CC BY 4.0
          </a>{" "}
          · optimised &amp; re-shaded
        </p>
        {manga && (
          <div className="flex justify-end pb-8">
            <ToBeContinued />
          </div>
        )}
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
      className="app-root min-h-screen text-slate-100 font-sans overflow-x-hidden selection:bg-fuchsia-500/40 selection:text-white"
    >
      {/* Dark (cyber) theme only: heavy atmosphere layers */}
      <div className="dark-only">
        <ErrorBoundary fallback={<div className="fixed inset-0 z-0" style={{ background: "#020617" }} />}>
          <ThreeBackground />
        </ErrorBoundary>
        <DataRain />
        <div className="cyber-grid-floor" />
        <MouseSpotlight />
        <div className="scanlines" />
        <div className="noise-overlay" />
        <div className="vignette" />
        <BootSequence />
        <CyberCursor />
      </div>
      <ScrollBar />
      <SideRail />
      <Overdrive />
      <ThemeWipe />
      <MangaClickFx />
      <MangaCursor />
      <MangaPaper />
      <ErrorBoundary fallback={<span hidden />}>
        <ScrollMascot />
      </ErrorBoundary>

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
