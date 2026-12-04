const CAREER_PHASES = {
  'software developer': {
    beginner: ['Programming fundamentals', 'Reading and writing code'], intermediate: ['APIs and databases', 'Testing and debugging'], advanced: ['System design basics', 'Code review and documentation'],
    projects: ['Build a small app that solves a problem you notice', 'Create and present a polished portfolio project'],
  },
  'product designer': {
    beginner: ['User-centered design', 'Sketching and wireframes'], intermediate: ['Prototyping and usability tests', 'Accessible interface patterns'], advanced: ['Design systems', 'Product case studies'],
    projects: ['Redesign one everyday app screen and explain your choices', 'Prototype and test a small multi-screen experience'],
  },
  'data analyst': {
    beginner: ['Spreadsheet analysis', 'Asking useful data questions'], intermediate: ['Data visualization', 'SQL and data cleaning'], advanced: ['Statistical reasoning', 'Presenting evidence clearly'],
    projects: ['Explore a small public dataset and share three findings', 'Build a clear dashboard with a short written explanation'],
  },
  'healthcare professional': {
    beginner: ['Health science foundations', 'Listening and communication'], intermediate: ['Community health and prevention', 'Evidence-based information'], advanced: ['Care ethics and privacy', 'Explaining health information clearly'],
    projects: ['Create a student-friendly guide to a wellbeing topic', 'Plan a community health information project with trusted sources'],
  },
  'environmental scientist': {
    beginner: ['Ecology foundations', 'Observation and field notes'], intermediate: ['Sampling and data interpretation', 'Environmental mapping'], advanced: ['Research methods', 'Communicating evidence and uncertainty'],
    projects: ['Document a local habitat or resource question', 'Analyze a small environmental dataset and present your findings'],
  },
  'teacher or educator': {
    beginner: ['Learning design basics', 'Clear explanations'], intermediate: ['Lesson planning', 'Feedback and assessment'], advanced: ['Inclusive learning design', 'Facilitating group learning'],
    projects: ['Create a short lesson that teaches one idea', 'Build a mini learning resource and ask peers to try it'],
  },
  entrepreneur: {
    beginner: ['Understanding a problem', 'Planning a small experiment'], intermediate: ['Customer discovery', 'Budgeting and project planning'], advanced: ['Testing a sustainable model', 'Pitching with evidence'],
    projects: ['Interview a few people about a problem they encounter', 'Prototype a small solution and explain what you learned'],
  },
  'content creator': {
    beginner: ['Story structure', 'Writing for an audience'], intermediate: ['Audio or video production', 'Editing and visual design'], advanced: ['Editorial planning', 'Audience insights and responsible publishing'],
    projects: ['Make a short story in a format you enjoy', 'Create a small series and reflect on audience feedback'],
  },
  'community organizer': {
    beginner: ['Active listening', 'Understanding community needs'], intermediate: ['Facilitation and collaboration', 'Planning a small program'], advanced: ['Partnership building', 'Evaluating community projects'],
    projects: ['Map a local issue using reliable sources and community perspectives', 'Plan a small collaborative activity and reflect on its impact'],
  },
}

const PHASE_INFO = [
  { id: 'beginner', name: 'Beginner', hours: 12, objective: 'Build a comfortable foundation and try the core ideas in a small, low-pressure exercise.' },
  { id: 'intermediate', name: 'Intermediate', hours: 18, objective: 'Combine foundational skills and apply them to a practical project with feedback.' },
  { id: 'advanced', name: 'Advanced', hours: 24, objective: 'Bring several skills together in a polished project and explain your choices.' },
]

const slug = (value) => String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function weeklyHoursFromAvailability(availability) {
  const value = String(availability || '')
  const numbers = value.match(/\d+/g)?.map(Number) || []
  if (!numbers.length) return 0
  if (value.includes('+')) return numbers[0]
  if (numbers.length > 1) return Math.ceil((numbers[0] + numbers[1]) / 2)
  return numbers[0]
}

export function generateLearningRoadmap(profile, career) {
  if (!profile || !career?.title || !weeklyHoursFromAvailability(profile.hours)) return null
  const careerKey = String(career.title).toLowerCase()
  const plan = CAREER_PHASES[careerKey]
  if (!plan) return null

  const availableHours = weeklyHoursFromAvailability(profile.hours)
  const existingSkills = [...(profile.skills || []), ...(profile.customSkills || [])]
  const owned = new Set(existingSkills.map((skill) => String(skill).toLowerCase()))
  const notOwned = (skills) => [...new Set(skills)].filter((skill) => !owned.has(skill.toLowerCase()))
  const foundationSkills = notOwned(career.skillsToDevelop?.length ? career.skillsToDevelop : career.develop || []).slice(0, 2)
  const phaseSkills = {
    beginner: notOwned([...foundationSkills, ...plan.beginner]).slice(0, 3),
    intermediate: notOwned(plan.intermediate),
    advanced: notOwned(plan.advanced),
  }
  let currentWeek = 1
  const phases = PHASE_INFO.map((phase, index) => {
    const weeks = Math.max(1, Math.ceil(phase.hours / availableHours))
    const tasks = [
      ...phaseSkills[phase.id].map((skill, skillIndex) => ({ id: `${slug(career.title)}-${phase.id}-skill-${skillIndex + 1}`, title: `Learn: ${skill}`, kind: 'skill', estimatedHours: index === 0 ? 3 : index === 1 ? 4 : 5 })),
      { id: `${slug(career.title)}-${phase.id}-project`, title: `Project: ${plan.projects[index]}`, kind: 'project', estimatedHours: phase.hours - phaseSkills[phase.id].length * (index === 0 ? 3 : index === 1 ? 4 : 5) },
    ]
    const firstWeek = currentWeek
    currentWeek += weeks
    return {
      ...phase,
      estimatedWeeks: weeks,
      weekRange: weeks === 1 ? `Week ${firstWeek}` : `Weeks ${firstWeek}–${currentWeek - 1}`,
      estimatedHours: phase.hours,
      skills: phaseSkills[phase.id],
      projects: [plan.projects[index]],
      objective: phase.objective,
      weeklyTarget: `${availableHours} hours per week across ${weeks} week${weeks === 1 ? '' : 's'}. Focus on ${phaseSkills[phase.id][0] || 'the phase project'} and make steady progress on the project.`,
      tasks,
    }
  })

  const signature = JSON.stringify({
    career: career.title,
    degree: profile.degree,
    institutionType: profile.institutionType,
    semester: profile.semester,
    interests: profile.interests,
    careerPaths: profile.careerPaths,
    skills: existingSkills,
    strengths: profile.strengths,
    hours: profile.hours,
    learningStyle: profile.learningStyle,
  })
  const tasks = phases.flatMap((phase) => phase.tasks)

  return {
    careerTitle: career.title,
    availableHours,
    totalHours: phases.reduce((total, phase) => total + phase.estimatedHours, 0),
    totalWeeks: phases.reduce((total, phase) => total + phase.estimatedWeeks, 0),
    phases,
    tasks,
    existingSkills,
    skillsToLearn: [...new Set(phases.flatMap((phase) => phase.skills))].filter((skill) => !owned.has(skill.toLowerCase())),
    signature,
  }
}
