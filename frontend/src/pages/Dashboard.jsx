import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, BookOpenCheck, BriefcaseBusiness, Check, Clock3, Compass, GraduationCap, LayoutDashboard, RefreshCw, Sparkles, Target, UserRound, Wrench } from 'lucide-react'
import { readDashboardData } from '../services/dashboardData.js'
import { chatWithAI } from '../services/api.js'
import AIAdvice from '../components/AIAdvice.jsx'

function NavigationItem({ icon: Icon, label, active = false, onClick }) {
  return <button type="button" className={`dashboard-nav-item${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined} onClick={onClick}><Icon size={16} strokeWidth={1.8} /><span>{label}</span>{active && <span className="nav-current-dot" />}</button>
}

function SectionCard({ icon: Icon, label, action, children, className = '' }) {
  return <section className={`dashboard-card ${className}`}><div className="dashboard-card-heading"><span className="dashboard-card-icon"><Icon size={16} /></span><h2>{label}</h2>{action}</div>{children}</section>
}

function DashboardState({ status, message, onEdit, onRetry }) {
  const incomplete = status === 'incomplete'
  return <main className="dashboard-state-shell"><div className="dashboard-state-card"><span className="dashboard-state-icon">{incomplete ? <GraduationCap size={23} /> : <RefreshCw size={21} />}</span><p className="section-kicker">{incomplete ? 'STUDENT DASHBOARD' : 'DASHBOARD DATA'}</p><h1>{incomplete ? 'Let’s start with your profile.' : 'Your dashboard needs a refresh.'}</h1><p>{message}</p>{incomplete ? <button className="dashboard-primary-button" onClick={onEdit}>Continue onboarding <ArrowRight size={15} /></button> : <div className="dashboard-state-actions"><button className="dashboard-primary-button" onClick={onRetry}>Try again <RefreshCw size={14} /></button><button className="dashboard-secondary-button" onClick={onEdit}>Review profile</button></div>}</div></main>
}

export default function Dashboard({ onHome, onDiscover, onRoadmap, onProfile, onEdit }) {
  const reduceMotion = useReducedMotion()
  const [data, setData] = useState({ status: 'loading' })
  const [chatMessage, setChatMessage] = useState('')
  const [chatReply, setChatReply] = useState(null)
  const [chatStatus, setChatStatus] = useState('idle')
  const redirecting = useRef(false)
  const refresh = useCallback(() => setData(readDashboardData()), [])

  useEffect(() => {
    refresh()
    const onStorage = (event) => {
      if (!event.key || event.key.startsWith('skillsnap-')) refresh()
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('focus', refresh)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('focus', refresh)
    }
  }, [refresh])

  useEffect(() => {
    if (data.status === 'incomplete' && !redirecting.current) {
      redirecting.current = true
      onEdit()
    }
  }, [data.status, onEdit])

  const completeIds = useMemo(() => new Set(data.completedTasks?.map((task) => task.id) || []), [data.completedTasks])
  const nextTask = data.roadmap?.tasks.find((task) => !completeIds.has(task.id))
  const completedPct = data.progressPercent || 0
  const sendChat = async (event) => {
    event.preventDefault()
    if (!chatMessage.trim() || chatStatus === 'loading') return
    setChatStatus('loading')
    try {
      const profile = JSON.parse(localStorage.getItem('skillsnap-student-profile') || '{}')
      const result = await chatWithAI(chatMessage.trim(), { profile, selectedCareer: data.selectedCareer?.title || '' })
      setChatReply(result)
      setChatMessage('')
      setChatStatus('ready')
    } catch (error) { setChatStatus(error.message || 'Chat is temporarily unavailable.') }
  }

  if (data.status === 'loading') return <main className="dashboard-state-shell" role="status"><div className="dashboard-state-card"><span className="dashboard-state-icon"><Sparkles size={22} /></span><p className="section-kicker">YOUR SPACE, TAKING SHAPE</p><h1>Loading your dashboard.</h1><p>Reading your saved profile and learning progress.</p></div></main>
  if (data.status === 'incomplete') return <DashboardState status="incomplete" message={data.message} onEdit={onEdit} />
  if (data.status === 'error') return <DashboardState status="error" message={data.message} onEdit={onEdit} onRetry={refresh} />

  return <main className="dashboard-shell">
    <aside className="dashboard-sidebar"><a className="dashboard-brand" href="/" onClick={(event) => { event.preventDefault(); onHome() }}><span className="brand-icon"><Sparkles size={17} /></span><span>SkillSnap <b>AI</b></span></a><div className="sidebar-label">WORKSPACE</div><nav className="dashboard-navigation" aria-label="Dashboard navigation"><NavigationItem icon={LayoutDashboard} label="Overview" active onClick={() => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })} /><NavigationItem icon={Compass} label="Career discovery" onClick={onDiscover} /><NavigationItem icon={BookOpenCheck} label="Learning roadmap" onClick={onRoadmap} /><NavigationItem icon={UserRound} label="Student profile" onClick={onProfile} /></nav><div className="sidebar-bottom"><span className="sidebar-avatar">{data.profile.name.slice(0, 1).toUpperCase()}</span><span className="sidebar-student"><strong>{data.profile.name}</strong><small>Student workspace</small></span><button className="sidebar-home" type="button" onClick={onHome} aria-label="Return to SkillSnap home"><ArrowUpRight size={15} /></button></div></aside>
    <div className="dashboard-main"><header className="dashboard-topbar"><div><span className="dashboard-breadcrumb">WORKSPACE <span>/</span> OVERVIEW</span><span className="dashboard-mobile-brand">SkillSnap <b>AI</b></span></div><div className="dashboard-top-actions"><span className="dashboard-demo-badge"><span /> DEMO MODE</span><button type="button" className="dashboard-profile-shortcut" onClick={onProfile}><span className="sidebar-avatar">{data.profile.name.slice(0, 1).toUpperCase()}</span><span>{data.profile.name}</span></button></div></header>
      <div className="dashboard-content"><motion.section className="dashboard-welcome" initial={reduceMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .32 }}><div><p className="section-kicker"><span className="eyebrow-dot" /> YOUR POTENTIAL. UNFILTERED.</p><h1>Welcome back, {data.profile.name}.</h1><p>{data.selectedCareer ? <>Your current direction is <strong>{data.selectedCareer.title}</strong>. Keep building toward what interests you.</> : 'Choose a career path to explore, then build a learning plan around it.'}</p></div><button className="dashboard-edit-link" onClick={onEdit}>Update answers <ArrowUpRight size={14} /></button></motion.section>
        <section className="dashboard-highlights" aria-label="Student overview">
          <SectionCard icon={BriefcaseBusiness} label="Career overview" className="career-overview-card">{data.selectedCareer ? <><div className="dashboard-career-title">{data.selectedCareer.title}</div><div className="dashboard-career-meta"><span>{data.selectedCareer.score}%</span><span>Illustrative demo estimate</span></div><div className="dashboard-inline-meter" role="meter" aria-label="Illustrative demo career estimate" aria-valuemin="0" aria-valuemax="100" aria-valuenow={data.selectedCareer.score}><span style={{ width: `${data.selectedCareer.score}%` }} /></div><button className="dashboard-text-action" onClick={onDiscover}>Explore career details <ArrowRight size={14} /></button></> : <div className="dashboard-empty-card"><p>No career selected yet. Explore your recommendations and choose a path to focus on.</p><button className="dashboard-text-action" onClick={onDiscover}>Open Career Discovery <ArrowRight size={14} /></button></div>}</SectionCard>
          <SectionCard icon={Target} label="Learning progress" className="progress-overview-card">{data.roadmap ? <><div className="dashboard-progress-row"><div className="dashboard-progress-ring" style={{ '--progress': `${completedPct}%` }}><span>{completedPct}%</span></div><div><strong>{data.completedCount} <small>/ {data.totalTasks} tasks</small></strong><p>completed on your roadmap</p></div></div><div className="dashboard-progress-track" role="progressbar" aria-label="Roadmap task completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow={completedPct}><span style={{ width: `${completedPct}%` }} /></div><button className="dashboard-text-action" onClick={onRoadmap}>View learning roadmap <ArrowRight size={14} /></button></> : <div className="dashboard-empty-card"><p>Select a career recommendation to create a roadmap and track your progress.</p><button className="dashboard-text-action" onClick={onDiscover}>Choose a career path <ArrowRight size={14} /></button></div>}</SectionCard>
        </section>
        <section className="dashboard-detail-grid">
          <SectionCard icon={Wrench} label="Skills overview" className="skills-overview-card"><div className="dashboard-skill-column"><div className="dashboard-skill-heading"><span className="skill-dot owned" /><h3>Skills you have</h3><span>{data.existingSkills.length}</span></div>{data.existingSkills.length ? <div className="dashboard-skill-tags">{data.existingSkills.map((skill) => <span key={skill}>{skill}</span>)}</div> : <p className="dashboard-muted">No skills added to your profile yet.</p>}</div><div className="dashboard-skill-column"><div className="dashboard-skill-heading"><span className="skill-dot growth" /><h3>Skills to develop</h3><span>{data.skillsToDevelop.length}</span></div>{data.skillsToDevelop.length ? <div className="dashboard-skill-tags develop-tags">{data.skillsToDevelop.map((skill) => <span key={skill}>{skill}</span>)}</div> : <p className="dashboard-muted">Choose a recommended career to see suggested skills.</p>}</div></SectionCard>
          <SectionCard icon={Clock3} label="Weekly learning target" className="weekly-overview-card"><div className="weekly-target-number">{data.weeklyHours}<span>hrs</span></div><p className="weekly-target-caption">A flexible weekly target based on your availability of <strong>{data.weeklyAvailability}</strong>.</p><div className="weekly-target-footer"><Clock3 size={14} /> Adjust this any time in onboarding</div></SectionCard>
          <SectionCard icon={RefreshCw} label="Recent activity" className="activity-overview-card" action={<span className="activity-count">{data.completedCount ? `${data.completedCount} done` : 'No activity yet'}</span>}>{data.recentActivity.length ? <ul className="dashboard-activity-list">{data.recentActivity.map((task) => <li key={task.id}><span className="activity-check"><Check size={12} /></span><span><strong>{task.title.replace(/^(Learn: |Project: )/, '')}</strong><small>{task.kind === 'project' ? 'Project completed' : 'Skill task completed'}</small></span></li>)}</ul> : <div className="dashboard-activity-empty"><p>Completed roadmap tasks will appear here.</p>{data.roadmap && <button className="dashboard-text-action" onClick={onRoadmap}>Start your first task <ArrowRight size={14} /></button>}</div>}</SectionCard>
          <SectionCard icon={Sparkles} label="Recommended next action" className="next-action-card"><div className="next-action-content"><span className="next-action-icon">{nextTask ? <BookOpenCheck size={18} /> : <Compass size={18} />}</span><div><strong>{nextTask ? nextTask.title : data.roadmap ? 'You completed this roadmap.' : 'Choose a career to get started.'}</strong><p>{nextTask ? `Continue your ${data.selectedCareer.title} learning plan.` : data.roadmap ? 'Explore another career path and start a new plan.' : 'Your recommendations can help you choose a direction.'}</p></div></div><button className="dashboard-primary-button" onClick={data.roadmap ? onRoadmap : onDiscover}>{data.roadmap ? 'Continue roadmap' : 'Explore careers'} <ArrowRight size={15} /></button></SectionCard>
        </section>
        <SectionCard icon={Sparkles} label="Ask SkillSnap AI" className="next-action-card"><p className="dashboard-muted">Ask about your career direction or a next learning step.</p><form onSubmit={sendChat} className="dashboard-chat-form"><label className="visually-hidden" htmlFor="skillsnap-chat-message">Your question</label><input id="skillsnap-chat-message" value={chatMessage} onChange={(event) => setChatMessage(event.target.value)} maxLength={1000} placeholder="What should I explore next?" /><button className="dashboard-primary-button" disabled={chatStatus === 'loading' || !chatMessage.trim()}>{chatStatus === 'loading' ? 'Thinking…' : 'Send'} <ArrowRight size={15} /></button></form>{chatStatus !== 'idle' && chatStatus !== 'ready' && chatStatus !== 'loading' && <p role="alert">{chatStatus}</p>}{chatReply && <div className="ai-mentor-reply" role="status"><strong>{chatReply.isDemo ? 'Demo response' : 'AI response'}</strong><AIAdvice message={chatReply.message} /></div>}</SectionCard>
        {data.progressRecovered && <p className="dashboard-data-note" role="status">Saved roadmap progress didn’t match your current profile, so the dashboard is showing progress for your current plan only.</p>}
        <section className="dashboard-quick-nav" aria-label="Quick navigation"><div><p className="section-kicker">YOUR WORKSPACE</p><h2>Keep your next steps close.</h2></div><div className="dashboard-quick-links"><button onClick={onDiscover}><Compass size={16} /> Career Discovery <ArrowUpRight size={13} /></button><button onClick={onRoadmap}><BookOpenCheck size={16} /> Learning Roadmap <ArrowUpRight size={13} /></button><button onClick={onProfile}><UserRound size={16} /> Profile <ArrowUpRight size={13} /></button></div></section>
        <footer className="dashboard-footer"><span>SkillSnap AI · Your potential. Unfiltered.</span><span>Recommendations and roadmap progress are saved on this device.</span></footer>
      </div>
    </div>
  </main>
}
