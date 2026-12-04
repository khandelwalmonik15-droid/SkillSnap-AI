import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, BrainCircuit, Compass,
  Fingerprint, Sparkles, Target, WandSparkles,
} from 'lucide-react'

const steps = [
  { number: '01', icon: Fingerprint, title: 'Start with you', text: 'Your interests, strengths, and the things you want from work.' },
  { number: '02', icon: BrainCircuit, title: 'See the connections', text: 'AI connects your profile to roles and skills you may not have considered.' },
  { number: '03', icon: Compass, title: 'Choose your next step', text: 'Explore practical paths forward, at a pace that feels right for you.' },
]

function CareerMap({ reduceMotion }) {
  return (
    <motion.div
      className="career-map"
      initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : 0.15, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Illustration of an AI matching personal strengths to a career in product design"
      role="img"
    >
      <div className="map-orbit orbit-one" />
      <div className="map-orbit orbit-two" />
      <div className="map-topline"><span><span className="live-dot" /> YOUR CAREER SIGNAL</span><span className="map-index">01 / 03</span></div>
      <div className="map-core"><div className="core-halo" /><div className="core-icon"><WandSparkles size={25} strokeWidth={1.5} /></div><span className="core-caption">YOU</span></div>
      <div className="signal signal-left"><span className="signal-icon"><AudioLines size={15} /></span><span>Creative thinking</span><i /></div>
      <div className="signal signal-right"><span className="signal-icon"><Target size={15} /></span><span>Pattern spotting</span><i /></div>
      <div className="signal signal-bottom"><span className="signal-icon"><Sparkles size={15} /></span><span>People first</span><i /></div>
      <svg className="map-lines" viewBox="0 0 520 390" fill="none" aria-hidden="true">
        <path d="M260 190 109 117M260 190 413 113M260 190 260 326" />
        <circle cx="109" cy="117" r="3" /><circle cx="413" cy="113" r="3" /><circle cx="260" cy="326" r="3" />
      </svg>
      <div className="match-card"><div className="match-card-head"><span className="match-kicker">A path taking shape</span><span className="match-badge">GOOD FIT</span></div><div className="match-role">Product designer <ArrowUpRight size={16} /></div><div className="match-meta">Design · Technology · People</div><div className="match-meter"><span /></div><div className="match-foot"><span>Strengths that connect</span><strong>84%</strong></div></div>
      <div className="map-caption"><span className="caption-star">✳</span> A possibility, not a prescription.</div>
    </motion.div>
  )
}

function Reveal({ children, className = '', reduceMotion, delay = 0 }) {
  return <motion.div className={className} initial={reduceMotion ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduceMotion ? 0 : 0.6, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}

export default function Home({ onStart }) {
  const reduceMotion = useReducedMotion()

  return (
    <main className="site-shell">
      <div aria-hidden="true" className="ambient-glow" />
      <header className="site-header">
        <a href="#top" aria-label="SkillSnap AI home" className="brand-mark"><span className="brand-icon"><Sparkles size={18} strokeWidth={2.2} /></span><span className="brand-name">SkillSnap <span>AI</span></span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#possibilities">Possibilities</a></nav>
        <a className="header-cta" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Find your direction <ArrowUpRight size={15} /></a>
      </header>

      <section id="top" className="hero-section">
        <motion.div className="hero-copy" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}>
          <div className="eyebrow"><span className="eyebrow-dot" /> CAREER DISCOVERY, REIMAGINED</div>
          <p className="brand-tagline">Your potential. <span>Unfiltered.</span></p>
          <h1>Your future,<br /><span className="headline-gradient">in focus.</span></h1>
          <p className="hero-description">A little more clarity can change everything. Discover careers that fit who you are, and the skills that can take you there.</p>
          <div className="hero-actions"><a className="primary-link" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Discover what’s possible <ArrowUpRight size={16} /></a><a className="text-link" href="#how-it-works">Get to know us <ArrowDown size={15} /></a></div>
          <div className="hero-note"><span className="note-rule" />Made for your next chapter.</div>
        </motion.div>
        <CareerMap reduceMotion={reduceMotion} />
        <a className="scroll-cue" href="#how-it-works" aria-label="Scroll to how it works"><span>SCROLL TO EXPLORE</span><ArrowDown size={13} /></a>
      </section>

      <section id="how-it-works" className="how-section section-wrap">
        <Reveal reduceMotion={reduceMotion} className="section-intro"><p className="section-kicker">A clearer way forward</p><h2>Find your direction.<br /><span>Keep your options open.</span></h2><p>There isn’t one right path. SkillSnap helps you see more of them, starting with what makes you, you.</p></Reveal>
        <div className="steps-grid">{steps.map(({ number, icon: Icon, title, text }, index) => <Reveal key={number} reduceMotion={reduceMotion} delay={index * 0.08} className="step-card"><div className="step-top"><span className="step-icon"><Icon size={18} strokeWidth={1.7} /></span><span className="step-number">{number}</span></div><h3>{title}</h3><p>{text}</p></Reveal>)}</div>
      </section>

      <section id="possibilities" className="possibilities-section section-wrap">
        <Reveal reduceMotion={reduceMotion} className="possibilities-panel"><div className="possibilities-copy"><p className="section-kicker">A starting point, not a box</p><h2>More than one way<br />to be <span>good at something.</span></h2><p>Bring your whole self. Your curiosity, your way of thinking, the things you care about. They can lead somewhere unexpected.</p><a className="inline-link" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Explore your possibilities <ArrowRight size={16} /></a></div><div className="possibility-orb" aria-hidden="true"><div className="orb-ring ring-a" /><div className="orb-ring ring-b" /><div className="orb-center"><Sparkles size={23} /></div><span className="orb-label label-a">YOUR STRENGTHS</span><span className="orb-label label-b">NEW DIRECTIONS</span><span className="orb-label label-c">WHAT YOU LOVE</span></div></Reveal>
      </section>

      <section id="get-started" className="closing-section"><Reveal reduceMotion={reduceMotion}><div className="closing-spark"><Sparkles size={17} /></div><p className="section-kicker">The next step is yours</p><h2>Ready to see what<br /><span>you could become?</span></h2><p>Start with a question. Leave with a few new possibilities to explore.</p><a className="primary-link" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Build your student profile <ArrowUpRight size={16} /></a></Reveal></section>

      <footer className="site-footer"><a href="#top" className="footer-brand">SkillSnap <span>AI</span></a><span>Your potential. Unfiltered.</span><a href="mailto:hello@skillsnap.ai">Say hello <ArrowUpRight size={13} /></a></footer>
    </main>
  )
}
