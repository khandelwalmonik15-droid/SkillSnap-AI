import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Compass, RefreshCw, Sparkles, Target } from 'lucide-react'
import { generateCareerRecommendations, validateStudentProfile } from '../services/careerRecommendations.js'
import { getCareerAdvice } from '../services/api.js'
import AIAdvice from '../components/AIAdvice.jsx'

function MatchScore({ score }) {
  return <div className="career-score-wrap"><div className="career-score" role="meter" aria-label="Illustrative demo match estimate" aria-valuemin="0" aria-valuemax="100" aria-valuenow={score} style={{ '--score': `${score}%` }}><div><strong>{score}%</strong><small>DEMO ESTIMATE</small></div></div><span>Illustrative demo estimate</span></div>
}

function CareerCard({ career, index, open, onToggle, onRoadmap, reduceMotion, profile }) {
  const [advice, setAdvice] = useState(null)
  const [adviceState, setAdviceState] = useState('idle')
  const requestAdvice = async () => {
    setAdviceState('loading')
    try { setAdvice(await getCareerAdvice(career.title, profile)); setAdviceState('ready') }
    catch (error) { setAdviceState(error.message || 'Career advice is temporarily unavailable.') }
  }
  const growSkills = career.skillsToDevelop || career.develop
  return <motion.article className={`career-result-card${open ? ' expanded' : ''}`} initial={reduceMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .35, delay: reduceMotion ? 0 : index * .07 }}>
    <div className="career-card-main"><div className="career-card-content"><div className="career-card-label"><span className="career-rank">0{index + 1}</span><span className="career-label-line" /> CAREER TO EXPLORE</div><h2>{career.title}</h2><p className="career-description">{career.description}</p>
      <div className="career-reasons"><h3>Why it may suit you</h3><ul>{career.reasons.slice(0, 3).map((reason) => <li key={reason}><Check size={14} aria-hidden="true" />{reason}</li>)}</ul></div>
      <div className="career-strengths"><h3>Relevant strengths</h3><div className="career-tags">{career.relevantStrengths.map((strength) => <span key={strength}>{strength}</span>)}</div></div>
    </div><MatchScore score={career.score} /></div>
    <button className="career-detail-toggle" type="button" aria-expanded={open} onClick={onToggle}><span>{open ? 'Hide skill gap details' : 'Explore this career'}</span><ChevronDown size={16} className={open ? 'rotated' : ''} /></button>
    {open && <div className="career-detail"><p>{career.detail}</p><div className="skill-gap-grid"><section><h3><span className="skill-dot owned" />Skills you already have</h3>{career.existingSkills.length ? <div className="career-tags">{career.existingSkills.map((skill) => <span key={skill}>{skill}</span>)}</div> : <p className="skill-empty">Add skills in onboarding to personalize this list.</p>}</section><section><h3><span className="skill-dot growth" />Skills to explore next</h3><div className="career-tags recommended-tags">{growSkills.map((skill) => <span key={skill}>{skill}</span>)}</div></section></div><p className="gap-note">These are ideas for exploration, not a test of readiness or a required checklist.</p><button className="career-detail-toggle" type="button" disabled={adviceState === 'loading'} onClick={requestAdvice}>{adviceState === 'loading' ? 'Getting career advice…' : 'Ask AI for career advice'}</button>{typeof adviceState === 'string' && adviceState !== 'idle' && adviceState !== 'loading' && <p role="alert">{adviceState}</p>}{advice && <aside className="demo-notice ai-advice-message" role="status"><Sparkles size={17} /><div><strong>{advice.isDemo ? 'Demo career advice' : 'Career advice'}</strong><AIAdvice message={advice.message} /></div></aside>}<button className="career-roadmap-button" type="button" onClick={() => onRoadmap(career.title)}>Build a roadmap for this career <ArrowRight size={15} /></button></div>}
  </motion.article>
}

function Comparison({ careers }) {
  return <section className="career-comparison" aria-labelledby="comparison-title"><div className="comparison-heading"><div><p className="section-kicker">SIDE BY SIDE</p><h2 id="comparison-title">Compare your paths</h2></div><span>{careers.length} possibilities</span></div><div className="comparison-table-wrap"><table><thead><tr><th scope="col">Career</th><th scope="col">Demo estimate</th><th scope="col">Relevant strengths</th><th scope="col">Skills to explore</th></tr></thead><tbody>{careers.map((career) => <tr key={career.title}><th scope="row">{career.title}</th><td><strong className="comparison-score">{career.score}%</strong><small>demo estimate</small></td><td>{career.relevantStrengths.join(', ')}</td><td>{(career.skillsToDevelop || career.develop).slice(0, 3).join(', ')}</td></tr>)}</tbody></table></div><p className="comparison-disclaimer">Scores are illustrative demo estimates based on the answers you shared. They are not scientifically validated, and they do not predict whether you will succeed in a career.</p></section>
}

export default function CareerDiscovery({ onHome, onEdit, onProfile, onDashboard, onRoadmap }) {
  const reduceMotion = useReducedMotion()
  const [status, setStatus] = useState('loading')
  const [careers, setCareers] = useState([])
  const [profile, setProfile] = useState(null)
  const [openCareer, setOpenCareer] = useState('')
  const [showComparison, setShowComparison] = useState(false)
  const [readError, setReadError] = useState(false)
  const loadTimer = useRef(null)

  const loadResults = () => {
    setStatus('loading')
    setReadError(false)
    window.clearTimeout(loadTimer.current)
    loadTimer.current = window.setTimeout(() => {
      let raw
      try {
        raw = localStorage.getItem('skillsnap-student-profile')
      } catch {
        setReadError(true)
        setStatus('error')
        return
      }
      if (!raw) { setProfile(null); setCareers([]); setStatus('empty'); return }
      let answers
      try {
        answers = JSON.parse(raw)
      } catch {
        setReadError(true)
        setStatus('error')
        return
      }
      if (!validateStudentProfile(answers)) { setProfile(answers); setCareers([]); setStatus('empty'); return }
      try {
        const results = generateCareerRecommendations(answers)
        if (results.length !== 3) throw new Error('Could not create three career suggestions.')
        setProfile(answers)
        setCareers(results)
        setStatus('ready')
      } catch {
        setReadError(false)
        setStatus('error')
      }
    }, 140)
  }

  useEffect(() => {
    loadResults()
    return () => window.clearTimeout(loadTimer.current)
  // Results are read on entry and refreshed by the explicit retry action.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return <main className="discovery-shell">
    <header className="onboarding-header discovery-header"><a className="brand-mark" href="/" onClick={(event) => { event.preventDefault(); onHome() }}><span className="brand-icon"><Sparkles size={18} /></span><span className="brand-name">SkillSnap <span>AI</span></span></a><nav className="discovery-nav" aria-label="Profile navigation"><button type="button" onClick={onDashboard}>Dashboard</button><button type="button" onClick={() => onRoadmap()}>My roadmap</button><button type="button" onClick={onProfile}>Student profile</button><button type="button" onClick={onEdit}>Update answers</button></nav></header>
    {status === 'loading' && <section className="discovery-state" role="status"><span className="state-icon loading-icon"><Sparkles size={22} /></span><p className="section-kicker">DEMO MODE</p><h1>Putting your interests in focus.</h1><p>Preparing a few career directions from your answers.</p><div className="loading-track"><span /></div></section>}
    {status === 'empty' && <section className="discovery-state" aria-labelledby="empty-title"><span className="state-icon"><Compass size={22} /></span><p className="section-kicker">A FEW MORE DETAILS NEEDED</p><h1 id="empty-title">Let’s complete your profile.</h1><p>Your saved answers are missing some details needed to create personalized demo suggestions.</p><button className="primary-link" onClick={onEdit}>Continue onboarding <ArrowRight size={16} /></button></section>}
    {status === 'error' && <section className="discovery-state" role="alert"><span className="state-icon"><Target size={22} /></span><p className="section-kicker">RESULTS COULD NOT LOAD</p><h1>Let’s try that again.</h1><p>{readError ? 'There was a problem reading your saved answers in this browser.' : 'The demo recommendations could not be prepared.'}</p><button className="primary-link" onClick={loadResults}><RefreshCw size={15} /> Try again</button></section>}
    {status === 'ready' && <>
      <section className="discovery-intro"><div className="discovery-intro-copy"><p className="section-kicker"><span className="eyebrow-dot" /> CAREER DISCOVERY · DEMO RESULTS</p><h1>{profile?.name ? `${profile.name}, here are` : 'Here are'}<br /><span>three paths to explore.</span></h1><p>These suggestions use your interests, skills, education, career ambitions, and available learning time as a starting point for exploration.</p><div className="student-context"><span>{profile.degree}</span><span>{profile.semester} semester · {profile.institutionType}</span><span>{profile.hours} per week</span></div></div><aside className="demo-notice"><Sparkles size={17} /><div><strong>Demo recommendations</strong><p>Illustrative estimates only. Not scientifically validated or guaranteed outcomes.</p></div></aside></section>
      <section className="results-section" aria-labelledby="results-title"><div className="results-heading"><div><p className="section-kicker">POSSIBILITIES, NOT PRESCRIPTIONS</p><h2 id="results-title">Your career matches</h2></div><span className="results-count">03 <span>PATHS</span></span></div><div className="career-results-list">{careers.map((career, index) => <CareerCard key={career.title} career={career} index={index} open={openCareer === career.title} onToggle={() => setOpenCareer((current) => current === career.title ? '' : career.title)} onRoadmap={onRoadmap} reduceMotion={reduceMotion} profile={profile} />)}</div>
        <div className="compare-action"><p>Want to see the paths side by side?</p><button type="button" className="compare-button" aria-expanded={showComparison} aria-controls="career-comparison-panel" onClick={() => setShowComparison((shown) => !shown)}>{showComparison ? 'Hide comparison' : 'Compare all three'} <ArrowRight size={15} /></button></div>
        {showComparison && <div id="career-comparison-panel"><Comparison careers={careers} /></div>}
      </section>
      <section className="discovery-next"><div><p className="section-kicker">YOUR NEXT STEP</p><h2>Stay curious. Keep exploring.</h2><p>These paths are ideas to investigate. Your interests can grow and your direction can change.</p></div><button type="button" className="primary-link" onClick={onEdit}>Update my answers <ArrowUpRight size={16} /></button></section>
    </>}
    <footer className="discovery-footer"><button onClick={onHome} type="button"><ArrowLeft size={14} /> SkillSnap AI</button><span>Your potential. Unfiltered.</span><span>Recommendations are generated locally in demo mode.</span></footer>
  </main>
}
