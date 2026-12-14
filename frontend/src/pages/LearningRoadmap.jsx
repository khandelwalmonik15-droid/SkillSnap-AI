import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BookOpenCheck, Check, ChevronDown, Clock3, Compass, Flag, GraduationCap, RefreshCw, Sparkles, Target } from 'lucide-react'
import { generateCareerRecommendations, validateStudentProfile } from '../services/careerRecommendations.js'
import { generateLearningRoadmap } from '../services/learningRoadmap.js'
import { getRoadmapAdvice } from '../services/api.js'
import AIAdvice from '../components/AIAdvice.jsx'

const PROFILE_KEY = 'skillsnap-student-profile'
const CAREER_KEY = 'skillsnap-selected-career'
const PROGRESS_KEY = 'skillsnap-roadmap-progress-v1'

export default function LearningRoadmap({ onHome, onDiscover, onProfile, onDashboard, onEdit }) {
  const reduceMotion = useReducedMotion()
  const [status, setStatus] = useState('loading')
  const [roadmap, setRoadmap] = useState(null)
  const [career, setCareer] = useState(null)
  const [completed, setCompleted] = useState([])
  const [recovered, setRecovered] = useState(false)
  const [error, setError] = useState(false)
  const [advice, setAdvice] = useState(null)
  const [adviceStatus, setAdviceStatus] = useState('loading')
  const timer = useRef(null)
  useEffect(() => {
    timer.current = window.setTimeout(() => {
      try {
        const rawProfile = localStorage.getItem(PROFILE_KEY)
        if (!rawProfile) { setStatus('missing'); return }
        const profile = JSON.parse(rawProfile)
        if (!validateStudentProfile(profile)) { setStatus('incomplete'); return }
        const selectedTitle = localStorage.getItem(CAREER_KEY)
        if (!selectedTitle) { setStatus('unselected'); return }
        const selected = generateCareerRecommendations(profile).find((item) => item.title === selectedTitle)
        if (!selected) { setStatus('unselected'); return }
        const generated = generateLearningRoadmap(profile, selected)
        if (!generated) { setStatus('unavailable'); return }
        setCareer(selected)
        setRoadmap(generated)
        let completedIds = []
        try {
          const savedProgress = JSON.parse(localStorage.getItem(PROGRESS_KEY) || 'null')
          if (savedProgress?.signature === generated.signature && Array.isArray(savedProgress.completed)) {
            const taskIds = new Set(generated.tasks.map((task) => task.id))
            completedIds = savedProgress.completed.filter((id) => taskIds.has(id))
            setCompleted(completedIds)
          } else {
            setCompleted([])
            setRecovered(Boolean(savedProgress))
          }
        } catch {
          setCompleted([])
          setRecovered(true)
        }
        getRoadmapAdvice(selectedTitle, profile, {
          phases: generated.phases.map(({ id, name, weekRange }) => ({ id, name, weekRange })),
          tasks: generated.tasks.map(({ id, title }) => ({ id, title })),
          completed: completedIds,
        })
          .then((result) => { setAdvice(result); setAdviceStatus('ready') })
          .catch((requestError) => { setAdviceStatus(requestError.message || 'Roadmap advice is temporarily unavailable.') })
        setStatus('ready')
      } catch {
        setError(true)
        setStatus('error')
      }
    }, 100)
    return () => window.clearTimeout(timer.current)
  }, [])

  useEffect(() => {
    if (status !== 'ready' || !roadmap) return
    try { localStorage.setItem(PROGRESS_KEY, JSON.stringify({ signature: roadmap.signature, careerTitle: roadmap.careerTitle, completed, updatedAt: new Date().toISOString() })) } catch { setError(true) }
  }, [completed, roadmap, status])

  const completion = roadmap?.tasks.length ? Math.round((completed.length / roadmap.tasks.length) * 100) : 0
  const toggleTask = (taskId) => setCompleted((current) => current.includes(taskId) ? current.filter((id) => id !== taskId) : [...current, taskId])

  return <main className="roadmap-shell">
    <header className="onboarding-header roadmap-header"><a className="brand-mark" href="/" onClick={(event) => { event.preventDefault(); onHome() }}><span className="brand-icon"><Sparkles size={18} /></span><span className="brand-name">SkillSnap <span>AI</span></span></a><nav className="roadmap-nav" aria-label="Roadmap navigation"><button type="button" onClick={onDashboard}>Dashboard</button><button type="button" onClick={onDiscover}>Career discovery</button><button type="button" onClick={onProfile}>Student profile</button></nav></header>
    {status === 'loading' && <section className="roadmap-state" role="status"><span className="roadmap-state-icon"><BookOpenCheck size={22} /></span><p className="section-kicker">PERSONALIZED ROADMAP</p><h1>Mapping your next steps.</h1><p>Organizing your learning plan around the career you chose.</p></section>}
    {['missing', 'incomplete', 'unselected', 'unavailable'].includes(status) && <section className="roadmap-state"><span className="roadmap-state-icon"><Compass size={22} /></span><p className="section-kicker">A ROADMAP STARTS WITH A DIRECTION</p><h1>{status === 'unselected' || status === 'unavailable' ? 'Choose a career to explore.' : 'Let’s finish setting up your profile.'}</h1><p>{status === 'unselected' || status === 'unavailable' ? 'Open Career Discovery and choose one of your recommendations to build a learning roadmap.' : 'Complete onboarding to get a roadmap based on your interests, skills, and available study time.'}</p><button className="primary-link" type="button" onClick={status === 'unselected' || status === 'unavailable' ? onDiscover : onEdit}>{status === 'unselected' || status === 'unavailable' ? 'Explore career suggestions' : 'Complete my profile'} <ArrowRight size={16} /></button></section>}
    {status === 'error' && <section className="roadmap-state" role="alert"><span className="roadmap-state-icon"><Target size={22} /></span><p className="section-kicker">ROADMAP DATA COULD NOT LOAD</p><h1>Let’s take another route.</h1><p>{error ? 'Saved roadmap data is unavailable in this browser. Your profile and recommendations are still here.' : 'This roadmap could not be prepared from the saved selection.'}</p><div className="roadmap-state-actions"><button className="primary-link" type="button" onClick={onDiscover}>Back to career discovery <ArrowRight size={16} /></button><button type="button" className="roadmap-restart-button" onClick={onEdit}>Rebuild my profile</button></div></section>}
    {status === 'ready' && roadmap && career && <>
      <section className="roadmap-intro"><div><p className="section-kicker"><span className="eyebrow-dot" /> YOUR LEARNING ROADMAP · DEMO</p><h1>A path toward<br /><span>{roadmap.careerTitle}.</span></h1><p>A flexible sequence of projects and skills to explore at a pace that fits your week.</p></div><div className="roadmap-progress-card"><div className="roadmap-progress-head"><span>OVERALL PROGRESS</span><strong>{completion}%</strong></div><div className="roadmap-progress-track" role="progressbar" aria-label="Roadmap completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completion}><span style={{ width: `${completion}%` }} /></div><p>{completed.length} of {roadmap.tasks.length} learning tasks complete</p></div></section>
      <div className="roadmap-content">
        <div className="roadmap-summary"><div><Clock3 size={17} /><span><strong>{roadmap.availableHours} hrs</strong><small>weekly target</small></span></div><div><Flag size={17} /><span><strong>{roadmap.totalWeeks} weeks</strong><small>estimated pace</small></span></div><div><Target size={17} /><span><strong>{roadmap.totalHours} hrs</strong><small>total learning time</small></span></div></div>
        {recovered && <p className="roadmap-notice" role="status"><RefreshCw size={14} /> Saved progress didn’t match this roadmap, so your task checklist was restarted.</p>}
        {error && <p className="roadmap-notice" role="alert">Progress could not be saved in this browser. Keep this page open to track your current session.</p>}
        <section className="weekly-targets" aria-labelledby="weekly-title"><div className="roadmap-section-heading"><div><p className="section-kicker">BUILT AROUND YOUR AVAILABILITY</p><h2 id="weekly-title">Your weekly learning targets</h2></div><span>{career.title}</span></div><div className="weekly-target-grid">{roadmap.phases.map((phase, index) => <article className="weekly-target" key={phase.id}><span className="weekly-index">0{index + 1}</span><div><strong>{phase.weekRange}</strong><p>{phase.weeklyTarget}</p></div></article>)}</div></section>
        <section className="weekly-targets advice-section" aria-live="polite"><div className="roadmap-section-heading"><div><p className="section-kicker">PERSONALIZED GUIDANCE</p><h2>Advice for your roadmap</h2></div><span>{adviceStatus === 'loading' ? 'Loading…' : advice?.isDemo ? 'DEMO MODE' : ''}</span></div>{adviceStatus === 'loading' ? <p className="roadmap-notice">Getting guidance for your selected career and learning plan…</p> : advice ? <div className="ai-advice-panel" role="status"><AIAdvice message={advice.message} /></div> : <p className="roadmap-notice" role="alert">{adviceStatus}</p>}</section>
        <section className="roadmap-phases" aria-labelledby="phases-title"><div className="roadmap-section-heading"><div><p className="section-kicker">A STEADY PROGRESSION</p><h2 id="phases-title">Your learning phases</h2></div><span>Check off tasks as you go</span></div>
          {roadmap.phases.map((phase, index) => {
            const phaseDone = phase.tasks.filter((task) => completed.includes(task.id)).length
            return <motion.article className="roadmap-phase-card" key={phase.id} initial={reduceMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .3, delay: reduceMotion ? 0 : index * .07 }}>
              <div className="phase-heading"><span className={`phase-index phase-${phase.id}`}>0{index + 1}</span><div className="phase-heading-copy"><div className="phase-title-line"><h3>{phase.name}</h3><span>{phase.weekRange}</span></div><p>{phase.objective}</p></div><div className="phase-time"><Clock3 size={14} /> {phase.estimatedHours} hrs</div></div>
              <div className="phase-content-grid"><section><h4><BookOpenCheck size={14} /> Skills to learn</h4><ul className="phase-skill-list">{phase.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul></section><section><h4><Sparkles size={14} /> Recommended project</h4><p>{phase.projects[0]}</p></section></div>
              <div className="phase-objective"><GraduationCap size={15} /><span><strong>Learning objective</strong>{phase.objective}</span></div>
              <div className="phase-tasks"><div className="task-heading"><h4>Learning tasks</h4><span>{phaseDone}/{phase.tasks.length} complete</span></div>{phase.tasks.map((task) => <label className={`roadmap-task${completed.includes(task.id) ? ' task-complete' : ''}`} key={task.id}><input type="checkbox" checked={completed.includes(task.id)} onChange={() => toggleTask(task.id)} /><span className="task-check"><Check size={13} /></span><span className="task-title">{task.title}</span><span className="task-time">{task.estimatedHours} hrs</span></label>)}</div>
            </motion.article>
          })}
        </section>
        <section className="roadmap-footer-cta"><div><p className="section-kicker">YOUR PLAN CAN CHANGE WITH YOU</p><h2>Keep exploring your direction.</h2><p>Update your answers any time to refresh your career suggestions and build another roadmap.</p></div><button className="secondary-roadmap-button" type="button" onClick={onDiscover}>Explore other careers <ArrowRight size={15} /></button></section>
      </div>
    </>}
    <footer className="discovery-footer"><button onClick={onHome} type="button"><ArrowLeft size={14} /> SkillSnap AI</button><span>Your potential. Unfiltered.</span><span>Learning plan generated locally in demo mode.</span></footer>
  </main>
}
