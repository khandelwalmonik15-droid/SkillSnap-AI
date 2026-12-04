import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, BriefcaseBusiness, Check, Clapperboard, Compass, Cpu, FlaskConical, GraduationCap, HeartPulse, Leaf, Palette, Sparkles, Users } from 'lucide-react'

const STORAGE_KEY = 'skillsnap-onboarding-v1'
const stages = [
  { title: 'Your education', eyebrow: 'A little about you', description: 'Tell us about your current studies so we can shape a relevant starting point.' },
  { title: 'What sparks your curiosity?', eyebrow: 'Follow your interests', description: 'Choose the topics you find yourself coming back to.' },
  { title: 'Skills you already have', eyebrow: 'Bring what you know', description: 'Choose skills you’ve practiced in class, projects, hobbies, or everyday life.' },
  { title: 'Career ambitions', eyebrow: 'Explore what could be', description: 'Choose any career paths you’d like to learn more about. You can change your mind as you discover new things.' },
  { title: 'Your strengths', eyebrow: 'How you like to contribute', description: 'Pick the things that feel most like you. There are no wrong answers.' },
  { title: 'Your weekly availability', eyebrow: 'Set a comfortable pace', description: 'Choose how much time you can make for learning in a typical week.' },
]
const interests = [
  { name: 'Technology', detail: 'Build tools and solve problems', icon: Cpu },
  { name: 'Design & creativity', detail: 'Imagine and make new things', icon: Palette },
  { name: 'Science', detail: 'Ask questions and find answers', icon: FlaskConical },
  { name: 'Business', detail: 'Turn ideas into useful ventures', icon: BriefcaseBusiness },
  { name: 'Health & wellbeing', detail: 'Support healthier lives', icon: HeartPulse },
  { name: 'Environment', detail: 'Care for our shared planet', icon: Leaf },
  { name: 'Education', detail: 'Help people learn and grow', icon: GraduationCap },
  { name: 'Media & storytelling', detail: 'Share ideas that connect', icon: Clapperboard },
  { name: 'Community impact', detail: 'Make a difference together', icon: Users },
]
const strengths = ['Solving puzzles', 'Making things', 'Explaining ideas', 'Noticing patterns', 'Helping people', 'Organizing a plan', 'Asking big questions', 'Working with a team']
const commonSkills = ['Communication', 'Research', 'Writing', 'Public speaking', 'Problem solving', 'Data analysis', 'Python', 'JavaScript', 'Graphic design', 'Video editing', 'Spreadsheets', 'Project planning', 'Teamwork', 'Social media']
const careerPaths = [
  { name: 'Software developer', detail: 'Create apps and digital tools', icon: Cpu },
  { name: 'Product designer', detail: 'Shape how people use technology', icon: Palette },
  { name: 'Data analyst', detail: 'Find patterns and explain what they mean', icon: FlaskConical },
  { name: 'Healthcare professional', detail: 'Help people live healthier lives', icon: HeartPulse },
  { name: 'Environmental scientist', detail: 'Study and protect the natural world', icon: Leaf },
  { name: 'Teacher or educator', detail: 'Make learning clear and engaging', icon: GraduationCap },
  { name: 'Entrepreneur', detail: 'Turn a useful idea into a venture', icon: BriefcaseBusiness },
  { name: 'Content creator', detail: 'Tell stories across media', icon: Clapperboard },
  { name: 'Community organizer', detail: 'Bring people together around a cause', icon: Users },
]
const initial = { name: '', degree: '', institutionType: '', semester: '', interests: [], skills: [], customSkills: [], careerPaths: [], strengths: [], hours: '', learningStyle: '' }

function readSaved() {
  try {
    const draft = localStorage.getItem(STORAGE_KEY)
    if (draft) return JSON.parse(draft) || {}
    const profile = JSON.parse(localStorage.getItem('skillsnap-student-profile'))
    return profile ? { step: 0, form: profile } : {}
  } catch { return {} }
}

function Choice({ label, selected, onClick, description, icon: Icon, card = false }) {
  return <button type="button" className={`onboard-choice${card ? ' interest-choice' : ''}${selected ? ' selected' : ''}`} aria-pressed={selected} onClick={onClick}>
    {Icon && <span className="interest-icon" aria-hidden="true"><Icon size={17} strokeWidth={1.7} /></span>}<span className="choice-check" aria-hidden="true">{selected && <Check size={14} />}</span><span className="choice-copy"><strong>{label}</strong>{description && <small>{description}</small>}</span>
  </button>
}

export default function Onboarding({ onComplete, onHome }) {
  const reduceMotion = useReducedMotion()
  const saved = useMemo(readSaved, [])
  const [step, setStep] = useState(Math.min(saved.step || 0, stages.length - 1))
  const [form, setForm] = useState({ ...initial, ...(saved.form || {}) })
  const [skillDraft, setSkillDraft] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, form })) }, [step, form])
  const update = (key, value) => { setForm((current) => ({ ...current, [key]: value })); setError('') }
  const toggle = (key, value) => update(key, form[key].includes(value) ? form[key].filter((item) => item !== value) : [...form[key], value])
  const addCustomSkill = () => {
    const value = skillDraft.trim().replace(/\s+/g, ' ')
    if (!value) return
    if (!form.customSkills.some((skill) => skill.toLowerCase() === value.toLowerCase()) && !commonSkills.some((skill) => skill.toLowerCase() === value.toLowerCase())) {
      update('customSkills', [...form.customSkills, value])
    }
    setSkillDraft('')
  }
  const canContinue = step === 0 ? form.name.trim() && form.degree && form.institutionType && form.semester : step === 1 ? form.interests.length > 0 : step === 2 ? form.skills.length + form.customSkills.length > 0 : step === 3 ? form.careerPaths.length > 0 : step === 4 ? form.strengths.length > 0 : form.hours && form.learningStyle
  const next = () => {
    if (!canContinue) { setError(step === 0 && !form.name.trim() ? 'Add your name to continue.' : step === 2 ? 'Choose or add at least one skill to continue.' : step === 3 ? 'Choose at least one career path to explore.' : 'Choose an option to continue.'); return }
    setError('')
    if (step < stages.length - 1) { setStep((value) => value + 1); return }
    const focus = form.interests[0] || 'curiosity'
    const profile = { ...form, name: form.name.trim(), createdAt: new Date().toISOString(), mode: 'demo', headline: `${focus} explorer`, role: form.careerPaths[0] || (focus === 'Technology' ? 'Product designer' : focus === 'Science' ? 'Research scientist' : focus === 'Business' ? 'Product strategist' : `${focus} specialist`), summary: `Your mix of ${form.strengths.slice(0, 2).join(' and ').toLowerCase()} could take you in interesting directions. This is a starting point to explore, not a fixed answer.` }
    localStorage.setItem('skillsnap-student-profile', JSON.stringify(profile))
    localStorage.removeItem(STORAGE_KEY)
    onComplete()
  }
  const stage = stages[step]

  return <main className="onboarding-shell">
    <header className="onboarding-header"><a className="brand-mark" href="/" onClick={(event) => { event.preventDefault(); onHome() }}><span className="brand-icon"><Sparkles size={18} /></span><span className="brand-name">SkillSnap <span>AI</span></span></a><span className="onboard-save"><span className="live-dot" /> Progress saved</span></header>
    <div className="onboarding-layout">
      <aside className="onboarding-aside"><span className="aside-mark"><Compass size={22} /></span><p className="section-kicker">YOUR POTENTIAL. UNFILTERED.</p><h1>Make space for<br /><span>what’s next.</span></h1><p>Your starting point is yours. Take a few minutes to map what you’re curious about.</p><div className="aside-note"><Sparkles size={15} /> No perfect answers. Just your answers.</div></aside>
      <section className="onboarding-card" aria-labelledby="stage-title">
        <div className="stage-top"><span className="stage-count">STEP {String(step + 1).padStart(2, '0')} <span>/ {String(stages.length).padStart(2, '0')}</span></span><span className="stage-percent">{Math.round(((step + 1) / stages.length) * 100)}%</span></div>
        <div className="progress-track" role="progressbar" aria-label="Onboarding progress" aria-valuemin="1" aria-valuemax={stages.length} aria-valuenow={step + 1}><span style={{ width: `${((step + 1) / stages.length) * 100}%` }} /></div>
        <motion.div key={step} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduceMotion ? 0 : .25 }} className="stage-content">
          <p className="section-kicker">{stage.eyebrow}</p><h2 id="stage-title">{stage.title}</h2><p className="stage-description">{stage.description}</p>
          {step === 0 && <div className="onboard-fields"><label className="onboard-label" htmlFor="student-name">What should we call you?</label><input id="student-name" className="onboard-input" autoComplete="given-name" value={form.name} onChange={(event) => update('name', event.target.value)} placeholder="Your first name" />
            <label className="onboard-label" htmlFor="student-degree">Degree or program</label><input id="student-degree" className="onboard-input" autoComplete="off" value={form.degree} onChange={(event) => update('degree', event.target.value)} placeholder="e.g. BSc Computer Science" />
            <fieldset className="choice-fieldset"><legend className="onboard-label">Institution type</legend><div className="choice-grid">{['Public university', 'Private university', 'Community college', 'Other'].map((item) => <Choice key={item} label={item} selected={form.institutionType === item} onClick={() => update('institutionType', item)} />)}</div></fieldset>
            <fieldset className="choice-fieldset"><legend className="onboard-label">Current semester</legend><div className="choice-grid semester-grid">{['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th+'].map((item) => <Choice key={item} label={`${item} semester`} selected={form.semester === item} onClick={() => update('semester', item)} />)}</div></fieldset></div>}
          {step === 1 && <fieldset className="choice-fieldset"><legend className="onboard-label">Choose all the areas you’d like to explore</legend><div className="choice-grid interest-grid">{interests.map(({ name, detail, icon }) => <Choice key={name} card icon={icon} label={name} description={detail} selected={form.interests.includes(name)} onClick={() => toggle('interests', name)} />)}</div></fieldset>}
          {step === 2 && <fieldset className="choice-fieldset"><legend className="onboard-label">Select skills you’ve tried or practiced</legend><div className="skill-chip-list">{commonSkills.map((item) => <button type="button" key={item} className={`skill-chip${form.skills.includes(item) ? ' selected' : ''}`} aria-pressed={form.skills.includes(item)} onClick={() => toggle('skills', item)}>{form.skills.includes(item) && <Check size={13} aria-hidden="true" />}{item}</button>)}{form.customSkills.map((item) => <button type="button" key={item} className="skill-chip selected custom-skill-chip" aria-pressed="true" onClick={() => update('customSkills', form.customSkills.filter((skill) => skill !== item))}><Check size={13} aria-hidden="true" />{item}<span className="remove-skill">×</span></button>)}</div><div className="custom-skill-row"><label className="visually-hidden" htmlFor="custom-skill">Add a skill</label><input id="custom-skill" className="onboard-input" value={skillDraft} onChange={(event) => setSkillDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); addCustomSkill() } }} placeholder="Add another skill" maxLength={40} /><button type="button" className="add-skill-button" onClick={addCustomSkill} disabled={!skillDraft.trim()}>Add skill</button></div><p className="skill-hint">Your experience can come from coursework, hobbies, volunteering, or personal projects.</p></fieldset>}
          {step === 3 && <fieldset className="choice-fieldset"><legend className="onboard-label">Select all the paths you’re curious about</legend><div className="choice-grid interest-grid">{careerPaths.map(({ name, detail, icon }) => <Choice key={name} card icon={icon} label={name} description={detail} selected={form.careerPaths.includes(name)} onClick={() => toggle('careerPaths', name)} />)}</div></fieldset>}
          {step === 4 && <fieldset className="choice-fieldset"><legend className="onboard-label">Select a few strengths you recognize</legend><div className="choice-grid">{strengths.map((item) => <Choice key={item} label={item} selected={form.strengths.includes(item)} onClick={() => toggle('strengths', item)} />)}</div></fieldset>}
          {step === 5 && <div className="onboard-fields"><fieldset className="choice-fieldset"><legend className="onboard-label">Available learning hours per week</legend><div className="choice-grid">{['1–2 hours', '3–5 hours', '6–8 hours', '9+ hours'].map((item) => <Choice key={item} label={item} selected={form.hours === item} onClick={() => update('hours', item)} />)}</div></fieldset><fieldset className="choice-fieldset"><legend className="onboard-label">How do you like to learn?</legend><div className="choice-grid">{['Short guided lessons', 'Hands-on projects', 'A mix of both'].map((item) => <Choice key={item} label={item} selected={form.learningStyle === item} onClick={() => update('learningStyle', item)} />)}</div></fieldset></div>}
        </motion.div>
        <div className="stage-footer">{error && <p className="form-error" role="alert">{error}</p>}<div className="stage-actions">{step > 0 ? <button type="button" className="back-button" onClick={() => { setError(''); setStep((value) => value - 1) }}><ArrowLeft size={16} /> Back</button> : <span className="privacy-note">Your answers stay in this browser.</span>}<button type="button" className="primary-link" onClick={next}>{step === stages.length - 1 ? 'Build my profile' : 'Continue'} <ArrowRight size={16} /></button></div></div>
      </section>
    </div>
    <footer className="onboarding-footer"><span>Your potential. Unfiltered.</span><span>Thoughtful steps, at your pace.</span></footer>
  </main>
}
