import { useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowDownRight, ArrowRight, ArrowUpRight, AudioLines, BookOpen, Check, Compass, GraduationCap, MessageCircle, Sparkles, Target, Timer } from 'lucide-react'
import { generateCareerRecommendations } from '../services/careerRecommendations.js'
import { generateLearningRoadmap } from '../services/learningRoadmap.js'

const sampleProfile = {
  name: 'Alex', degree: 'Computer science', institutionType: 'College', semester: '2nd',
  interests: ['Technology', 'Design & creativity'], skills: ['Python', 'Research'], customSkills: [],
  careerPaths: ['Product designer'], strengths: ['Making things', 'Noticing patterns', 'Helping people'],
  hours: '4–6 hours', learningStyle: 'Hands-on projects',
}
const sampleCareers = generateCareerRecommendations(sampleProfile)

function Reveal({ children, className = '', delay = 0 }) {
  const reduceMotion = useReducedMotion()
  return <motion.div className={className} initial={reduceMotion ? false : { opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: reduceMotion ? 0 : .55, delay, ease: [.22, 1, .36, 1] }}>{children}</motion.div>
}

function SampleLabel() { return <span className="signature-sample"><i /> SAMPLE PREVIEW</span> }

export default function Home({ onStart, onExplore }) {
  const reduceMotion = useReducedMotion()
  const [selectedTitle, setSelectedTitle] = useState(sampleCareers.find((career) => career.title === 'Product designer')?.title || sampleCareers[0]?.title)
  const selectedCareer = useMemo(() => sampleCareers.find((career) => career.title === selectedTitle) || sampleCareers[0], [selectedTitle])
  const roadmap = useMemo(() => generateLearningRoadmap(sampleProfile, selectedCareer), [selectedCareer])

  return <main className="site-shell signature-home">
    <div className="signature-atmosphere" aria-hidden="true" />
    <header className="signature-header"><a href="#top" className="signature-brand" aria-label="SkillSnap AI home"><span><Sparkles size={16} /></span>SkillSnap <b>AI</b></a><nav aria-label="Main navigation"><a href="#possibilities">Possibilities</a><a href="#roadmap">Roadmap</a><a href="#mentor">AI mentor</a></nav><button className="signature-header-cta" onClick={onStart}>Get started <ArrowUpRight size={14} /></button></header>

    <section id="top" className="signature-hero">
      <div className="signature-hero-copy"><motion.div initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .55 }}>
        <p className="signature-kicker"><span /> CAREER EXPLORATION FOR STUDENTS</p><h1>Your potential.<br /><em>Unfiltered.</em></h1>
        <p className="signature-intro">Follow what interests you toward a career direction, a learning plan, and a first project to try.</p>
        <div className="signature-actions"><button className="signature-primary" onClick={onStart}>Build your student profile <ArrowUpRight size={15} /></button><a href="#possibilities">Explore the idea <ArrowDownRight size={15} /></a></div>
        <div className="signature-footnote"><span>01</span> Start with what feels like you.</div>
      </motion.div></div>
      <motion.div className="signature-canvas-wrap" initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .7, delay: reduceMotion ? 0 : .12 }}>
        <div className="discovery-map" aria-label={`Sample preview: Alex's interests and skills connect to ${selectedCareer?.title || 'a career direction'}, then to a learning roadmap`}>
          <div className="map-heading"><div><span className="map-eyebrow">A PROFILE BECOMES A PATH</span><strong>One possible thread</strong></div><SampleLabel /></div>
          <div className="map-flow" aria-hidden="true"><span>INTERESTS + SKILLS</span><i /><span>CAREER DIRECTIONS</span><i /><span>LEARNING</span></div>
          <div className="map-graph">
            <svg className="map-wires" viewBox="0 0 680 330" preserveAspectRatio="none" aria-hidden="true"><path d="M115 165 C190 165 185 65 270 65 S360 130 430 130 S510 165 570 165"/><path d="M115 165 C190 165 185 165 270 165 S360 165 430 165 S510 165 570 165"/><path d="M115 165 C190 165 185 265 270 265 S360 200 430 200 S510 165 570 165"/></svg>
            <div className="map-node map-student"><span className="map-avatar">A</span><small>SAMPLE STUDENT</small><strong>Alex</strong><em>Starting points</em></div>
            <div className="map-node map-signal signal-one"><i>01</i><strong>Technology</strong><small>Interest</small></div><div className="map-node map-signal signal-two"><i>02</i><strong>Design</strong><small>Interest</small></div><div className="map-node map-signal signal-three"><i>03</i><strong>Python</strong><small>Skill</small></div>
            <div className="map-node map-career"><span className="map-career-mark"><Compass size={16}/></span><small>DIRECTION TO EXPLORE</small><strong>{selectedCareer?.title || 'Product designer'}</strong><em>Possible path</em></div>
            <div className="map-node map-learning"><BookOpen size={15}/><small>ROADMAP</small><strong>{roadmap?.phases[0]?.name || 'First steps'}</strong><em>{roadmap?.phases[0]?.skills[0] || 'Build a foundation'}</em></div>
          </div>
          <div className="map-footer"><span><i/> SAMPLE PREVIEW · BUILT FROM SAMPLE ANSWERS</span><button onClick={onExplore}>Explore paths <ArrowRight size={13}/></button></div>
        </div>
      </motion.div>
      <a className="signature-scroll" href="#confusion"><span>KEEP EXPLORING</span><ArrowDownRight size={14} /></a>
    </section>

    <section id="confusion" className="confusion-section">
      <div className="confusion-index">01 <span>/ THE STARTING POINT</span></div><Reveal className="confusion-layout"><h2>Too many tabs.<br />Too many opinions.<br /><em>Where do you begin?</em></h2><div className="confusion-aside"><div className="noise-field" aria-label="A visual representation of the many possible directions students may consider"><span>WHAT AM I GOOD AT?</span><i>DESIGN?</i><b>TECH</b><span>WHAT’S NEXT</span><i>SCIENCE</i><b>PEOPLE</b><span>MY INTERESTS</span><i>BUSINESS</i><span>DO I HAVE TO KNOW?</span><b>IMPACT</b></div><p>You don’t need a perfect plan. You need a useful place to start—and room to change your mind.</p></div></Reveal>
      <div className="confusion-rule"><span>START WITH WHAT YOU KNOW</span><i /><span>LEAVE ROOM FOR WHAT YOU DON’T</span></div>
    </section>

    <section id="possibilities" className="possibilities-section">
      <Reveal className="possibilities-heading"><div><span className="section-number">02 — YOUR SIGNALS</span><h2>Small details.<br /><em>New directions.</em></h2></div><p>Interests, skills, strengths, and study time can all help shape career suggestions worth exploring.</p></Reveal>
      <div className="exploration-layout"><Reveal className="signal-portrait"><div className="portrait-label"><span>PROFILE / SAMPLE</span><span>01</span></div><div className="portrait-initial">A<span>LEX</span></div><div className="portrait-caption"><strong>Design curious.<br />Tech minded.</strong><p>A sample profile made from interests, skills, and strengths.</p></div><div className="portrait-tags"><span>Making things</span><span>Pattern spotting</span><span>Python</span><span>Research</span></div></Reveal>
        <Reveal className="career-explorer" delay={.08}><div className="career-explorer-head"><div><span className="section-number">POSSIBLE DIRECTIONS</span><h3>Follow a thread.</h3></div><SampleLabel /></div><div className="career-list" role="group" aria-label="Explore sample career directions">{sampleCareers.map((career, index) => <button type="button" key={career.title} onClick={() => setSelectedTitle(career.title)} className={`career-choice${selectedTitle === career.title ? ' is-selected' : ''}`} aria-pressed={selectedTitle === career.title}><span className="career-choice-number">0{index + 1}</span><span className="career-choice-copy"><strong>{career.title}</strong><small>{career.description}</small></span><span className="career-choice-arrow"><ArrowUpRight size={16} /></span></button>)}</div><div className="explorer-note"><Compass size={14} /><span>Suggestions are possibilities to investigate, not predictions or a test of fit.</span><button onClick={onExplore}>Open discovery <ArrowRight size={14} /></button></div></Reveal></div>
    </section>

    <section id="roadmap" className="roadmap-section">
      <div className="roadmap-masthead"><Reveal><span className="section-number">03 — FROM IDEA TO ACTION</span><h2>A direction is<br />just the <em>beginning.</em></h2></Reveal><Reveal className="roadmap-intro" delay={.08}><SampleLabel /><p>Choose a career to explore, then get a sequence of skills and projects shaped around your available learning time.</p><div className="roadmap-context"><Timer size={15} /><span><strong>{roadmap?.availableHours} hours each week</strong><small>Based on Alex’s sample availability</small></span></div></Reveal></div>
      <Reveal className="roadmap-track"><div className="roadmap-track-line" />{roadmap?.phases.map((phase, index) => <article className={`roadmap-chapter chapter-${index}`} key={phase.id}><span className="chapter-index">0{index + 1}</span><span className="chapter-node"><i /></span><div className="chapter-content"><div className="chapter-title"><h3>{phase.name}</h3><span>{phase.weekRange}</span></div><p>{phase.objective}</p><div className="chapter-skill"><span>BUILD TOWARD</span>{phase.skills.slice(0, 2).join(' · ') || 'Project practice'}</div><div className="chapter-project"><BookOpen size={14} /><span><small>TRY A PROJECT</small>{phase.projects[0]}</span></div></div></article>)}</Reveal>
      <p className="roadmap-disclaimer">Illustrative sample roadmap · your actual plan is generated from your profile.</p>
    </section>

    <section id="mentor" className="mentor-section"><div className="mentor-side-mark">A QUESTION CAN BE A GOOD NEXT STEP</div><Reveal className="mentor-copy"><span className="section-number">04 — GUIDANCE WHEN YOU NEED IT</span><h2>Curiosity deserves<br /><em>a conversation.</em></h2><p>Ask the AI mentor about a career direction or learning plan. It can offer another perspective as you explore.</p><button className="mentor-link" onClick={onExplore}>Explore the student experience <ArrowRight size={15} /></button></Reveal><Reveal className="mentor-chat" delay={.1}><div className="mentor-chat-head"><span className="mentor-glyph"><MessageCircle size={16} /></span><div><strong>AI mentor</strong><small>Illustrative conversation</small></div><SampleLabel /></div><div className="chat-message student-message"><span>STUDENT</span><p>What could I try first if product design sounds interesting?</p></div><div className="chat-message mentor-reply"><span><Sparkles size={12} /> SAMPLE RESPONSE</span><p>Choose an app you use often. Sketch one screen that could be clearer, then ask a classmate what they think. It’s a small way to practice noticing how design solves everyday problems.</p></div><div className="mentor-chat-foot"><span>Example only · not a live response</span><span>CAREER EXPLORATION</span></div></Reveal></section>

    <section className="signature-closing"><div className="closing-grid" aria-hidden="true" /><Reveal><span className="closing-overline"><GraduationCap size={16} /> A FIRST STEP IS ENOUGH</span><h2>You don’t have to<br /><em>have it figured out.</em></h2><p>Start with what interests you. See where it could lead.</p><button className="signature-primary" onClick={onStart}>Find your direction <ArrowUpRight size={16} /></button><span className="closing-tagline">Your potential. Unfiltered.</span></Reveal></section>
    <footer className="signature-footer"><a href="#top" className="signature-brand"><span><Sparkles size={15} /></span>SkillSnap <b>AI</b></a><span>Career exploration, at your pace.</span><a href="#top">Back to top <ArrowUpRight size={13} /></a></footer>
  </main>
}
