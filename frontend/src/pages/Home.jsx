import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, BrainCircuit, Compass,
  Fingerprint, Sparkles, Target, WandSparkles, Code2, Palette, Leaf, BarChart3, Check,
} from 'lucide-react'

const steps = [
  { number: '01', icon: Fingerprint, title: 'Start with you', text: 'Your interests, strengths, and the things you want from work.' },
  { number: '02', icon: BrainCircuit, title: 'See the connections', text: 'AI connects your profile to roles and skills you may not have considered.' },
  { number: '03', icon: Compass, title: 'Choose your next step', text: 'Explore practical paths forward, at a pace that feels right for you.' },
]
const paths = [
  { title: 'Product designer', field: 'DESIGN + TECHNOLOGY', icon: Palette, color: 'violet', skills: 'Empathy · Prototyping · Visual thinking' },
  { title: 'Data analyst', field: 'DATA + DISCOVERY', icon: BarChart3, color: 'blue', skills: 'Patterns · Research · Clear storytelling' },
  { title: 'Software developer', field: 'ENGINEERING + BUILDING', icon: Code2, color: 'pink', skills: 'Logic · Curiosity · Creative problem solving' },
  { title: 'Environmental scientist', field: 'SCIENCE + IMPACT', icon: Leaf, color: 'green', skills: 'Observation · Systems thinking · Research' },
]
const skillSignals = ['Creative thinking', 'Problem solving', 'People skills', 'Pattern spotting', 'Curiosity', 'Communication']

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

export default function Home({ onStart, onExplore }) {
  const reduceMotion = useReducedMotion()
  const [selectedSkills, setSelectedSkills] = useState(['Creative thinking', 'Curiosity'])

  return (
    <main className="site-shell">
      <div aria-hidden="true" className="ambient-glow" />
      <header className="site-header">
        <a href="#top" aria-label="SkillSnap AI home" className="brand-mark"><span className="brand-icon"><Sparkles size={18} strokeWidth={2.2} /></span><span className="brand-name">SkillSnap <span>AI</span></span></a>
        <nav className="main-nav" aria-label="Main navigation"><a href="#how-it-works">How it works</a><a href="#career-paths">Career paths</a><a href="#skill-signals">Your skills</a></nav>
        <a className="header-cta" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Find your direction <ArrowUpRight size={15} /></a>
      </header>

      <section id="top" className="hero-section">
        <motion.div className="hero-copy" initial={reduceMotion ? false : { opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}>
          <div className="eyebrow"><span className="eyebrow-dot" /> CAREER DISCOVERY, REIMAGINED</div>
          <p className="brand-tagline">CAREER DISCOVERY, BUILT AROUND YOU</p>
          <h1>Your potential.<br /><span className="headline-gradient">Unfiltered.</span></h1>
          <p className="hero-description">Your interests have somewhere to go. Find career directions that connect with who you are, then turn curiosity into a practical next step.</p>
          <div className="hero-actions"><a className="primary-link" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Get started <ArrowUpRight size={16} /></a><a className="text-link" href="/discover" onClick={(event) => { event.preventDefault(); onExplore() }}>Explore careers <ArrowRight size={15} /></a></div>
          <div className="hero-note"><span className="note-rule" />Made for your next chapter.</div>
        </motion.div>
        <CareerMap reduceMotion={reduceMotion} />
        <a className="scroll-cue" href="#how-it-works" aria-label="Scroll to how it works"><span>SCROLL TO EXPLORE</span><ArrowDown size={13} /></a>
      </section>

      <section id="how-it-works" className="how-section section-wrap">
        <Reveal reduceMotion={reduceMotion} className="section-intro"><p className="section-kicker">A clearer way forward</p><h2>Find your direction.<br /><span>Keep your options open.</span></h2><p>There isn’t one right path. SkillSnap helps you see more of them, starting with what makes you, you.</p></Reveal>
        <div className="steps-grid">{steps.map(({ number, icon: Icon, title, text }, index) => <Reveal key={number} reduceMotion={reduceMotion} delay={index * 0.08} className="step-card"><div className="step-top"><span className="step-icon"><Icon size={18} strokeWidth={1.7} /></span><span className="step-number">{number}</span></div><h3>{title}</h3><p>{text}</p></Reveal>)}</div>
      </section>

      <section id="career-paths" className="paths-section section-wrap">
        <Reveal reduceMotion={reduceMotion} className="paths-heading"><div><p className="section-kicker">A universe of directions</p><h2>There’s more than one<br /><span>way to make an impact.</span></h2></div><p>Explore a few paths. Your own mix of interests may point somewhere unexpected.</p></Reveal>
        <div className="path-grid">{paths.map(({ title, field, icon: Icon, color, skills }, index) => <Reveal key={title} reduceMotion={reduceMotion} delay={index * .06}><a className={`path-card path-${color}`} href="/discover" onClick={(event) => { event.preventDefault(); onExplore() }}><div className="path-card-top"><span className="path-icon"><Icon size={18} /></span><ArrowUpRight size={16} className="path-arrow" /></div><span className="path-field">{field}</span><h3>{title}</h3><p>{skills}</p></a></Reveal>)}</div>
      </section>

      <section id="skill-signals" className="signals-section section-wrap">
        <Reveal reduceMotion={reduceMotion} className="signals-panel"><div className="signals-copy"><p className="section-kicker">Your skills, seen differently</p><h2>Small signals.<br /><span>Surprising directions.</span></h2><p>Skills don’t have to come from a job title. The way you think, learn, and show up can open doors, too.</p><a className="inline-link" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Map your strengths <ArrowRight size={16} /></a></div><div className="skill-discovery" aria-label="Interactive skill signal selector"><div className="skill-discovery-head"><span><span className="live-dot" /> YOUR SIGNALS</span><span>{String(selectedSkills.length).padStart(2, '0')} SELECTED</span></div><div className="skill-orbit" aria-hidden="true"><div className="skill-orbit-ring" /><div className="skill-orbit-core"><Sparkles size={20} /></div><span className="skill-link skill-link-a" /><span className="skill-link skill-link-b" /><span className="skill-link skill-link-c" /></div><p className="skill-prompt">What sounds like you?</p><div className="skill-chips">{skillSignals.map((skill) => { const selected = selectedSkills.includes(skill); return <button type="button" key={skill} aria-pressed={selected} className={`signal-chip${selected ? ' selected' : ''}`} onClick={() => setSelectedSkills((current) => selected ? current.filter((item) => item !== skill) : [...current, skill])}>{selected && <Check size={12} />}{skill}</button> })}</div></div></Reveal>
      </section>

      <section id="get-started" className="closing-section"><Reveal reduceMotion={reduceMotion}><div className="closing-spark"><Sparkles size={17} /></div><p className="section-kicker">The next step is yours</p><h2>Ready to see what<br /><span>you could become?</span></h2><p>Start with a question. Leave with a few new possibilities to explore.</p><a className="primary-link" href="/onboarding" onClick={(event) => { event.preventDefault(); onStart() }}>Build your student profile <ArrowUpRight size={16} /></a></Reveal></section>

      <footer className="site-footer"><a href="#top" className="footer-brand">SkillSnap <span>AI</span></a><span>Your potential. Unfiltered.</span><a href="mailto:hello@skillsnap.ai">Say hello <ArrowUpRight size={13} /></a></footer>
    </main>
  )
}
