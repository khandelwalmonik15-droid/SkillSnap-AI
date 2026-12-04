const CAREERS = [
  {
    title: 'Software developer',
    description: 'Design and build software, apps, or digital tools that help people do things more easily.',
    interests: ['technology', 'design & creativity'],
    skills: ['python', 'javascript', 'problem solving', 'data analysis'],
    strengths: ['Solving puzzles', 'Noticing patterns', 'Making things', 'Organizing a plan'],
    education: ['computer', 'software', 'engineering', 'technology', 'math'],
    weeklyHours: 3,
    develop: ['Programming fundamentals', 'Debugging', 'Version control'],
    detail: 'Developers work with a team to plan, build, test, and improve software. There are many specialties, from mobile apps to games and web tools.',
  },
  {
    title: 'Product designer',
    description: 'Help make apps, services, and products useful, clear, and enjoyable to use.',
    interests: ['design & creativity', 'technology'],
    skills: ['graphic design', 'research', 'communication', 'figma'],
    strengths: ['Making things', 'Helping people', 'Noticing patterns', 'Working with a team'],
    education: ['design', 'human-computer', 'arts', 'technology'],
    weeklyHours: 3,
    develop: ['User research', 'Wireframing', 'Prototyping'],
    detail: 'Product designers learn what people need, sketch possible solutions, and work with others to test and improve the experience.',
  },
  {
    title: 'Data analyst',
    description: 'Explore information, spot patterns, and explain what the data might tell us.',
    interests: ['technology', 'science', 'business'],
    skills: ['data analysis', 'spreadsheets', 'research', 'python'],
    strengths: ['Noticing patterns', 'Solving puzzles', 'Explaining ideas', 'Asking big questions'],
    education: ['data', 'statistics', 'math', 'computer', 'economics'],
    weeklyHours: 3,
    develop: ['Data visualization', 'Statistics basics', 'SQL'],
    detail: 'Analysts organize information, ask careful questions, and share findings that help teams make informed decisions.',
  },
  {
    title: 'Healthcare professional',
    description: 'Support people’s health and wellbeing in a variety of care and community settings.',
    interests: ['health & wellbeing', 'science', 'community impact'],
    skills: ['communication', 'research', 'teamwork', 'public speaking'],
    strengths: ['Helping people', 'Explaining ideas', 'Working with a team', 'Organizing a plan'],
    education: ['health', 'biology', 'nursing', 'medicine', 'psychology'],
    weeklyHours: 5,
    develop: ['Health sciences', 'Active listening', 'Care ethics'],
    detail: 'Healthcare includes many paths, from community health and therapy to clinical roles. Training depends on the path and location.',
  },
  {
    title: 'Environmental scientist',
    description: 'Study ecosystems and use evidence to understand environmental challenges.',
    interests: ['environment', 'science', 'community impact'],
    skills: ['research', 'data analysis', 'writing', 'spreadsheets'],
    strengths: ['Asking big questions', 'Noticing patterns', 'Organizing a plan', 'Solving puzzles'],
    education: ['environment', 'biology', 'ecology', 'earth', 'science'],
    weeklyHours: 4,
    develop: ['Field research', 'Ecology', 'Data interpretation'],
    detail: 'Environmental scientists gather and interpret information about the natural world, often working alongside communities and other specialists.',
  },
  {
    title: 'Teacher or educator',
    description: 'Help people understand new ideas and build confidence as they learn.',
    interests: ['education', 'community impact', 'media & storytelling'],
    skills: ['communication', 'writing', 'public speaking', 'video editing'],
    strengths: ['Explaining ideas', 'Helping people', 'Organizing a plan', 'Working with a team'],
    education: ['education', 'teaching', 'english', 'history', 'psychology'],
    weeklyHours: 3,
    develop: ['Lesson planning', 'Learning design', 'Group facilitation'],
    detail: 'Educators work in schools, community programs, museums, and online learning. The day-to-day work varies widely by setting.',
  },
  {
    title: 'Entrepreneur',
    description: 'Explore a problem, develop an idea, and learn how to turn it into a useful project or venture.',
    interests: ['business', 'technology', 'design & creativity', 'community impact'],
    skills: ['project planning', 'communication', 'social media', 'spreadsheets'],
    strengths: ['Making things', 'Organizing a plan', 'Asking big questions', 'Working with a team'],
    education: ['business', 'marketing', 'economics', 'design'],
    weeklyHours: 4,
    develop: ['Customer discovery', 'Budgeting basics', 'Pitching ideas'],
    detail: 'Entrepreneurship can start small with a club, creative project, or community idea. It involves learning from feedback and adapting plans.',
  },
  {
    title: 'Content creator',
    description: 'Plan and make videos, articles, podcasts, or other stories for an audience.',
    interests: ['media & storytelling', 'design & creativity', 'technology'],
    skills: ['writing', 'video editing', 'graphic design', 'social media'],
    strengths: ['Making things', 'Explaining ideas', 'Asking big questions', 'Working with a team'],
    education: ['media', 'journalism', 'communications', 'film', 'design'],
    weeklyHours: 2,
    develop: ['Story structure', 'Audio and video basics', 'Audience research'],
    detail: 'Creators research topics, shape stories, make media, and learn what helps an audience connect with the work.',
  },
  {
    title: 'Community organizer',
    description: 'Bring people together to understand local needs and work on shared goals.',
    interests: ['community impact', 'education', 'health & wellbeing', 'environment'],
    skills: ['communication', 'public speaking', 'research', 'project planning'],
    strengths: ['Helping people', 'Working with a team', 'Explaining ideas', 'Organizing a plan'],
    education: ['community', 'social', 'public policy', 'education', 'health'],
    weeklyHours: 3,
    develop: ['Facilitation', 'Community research', 'Program planning'],
    detail: 'Community organizers listen to people, coordinate projects, and help groups make progress on issues that matter to them.',
  },
]

const text = (value) => String(value || '').trim().toLowerCase()
const containsAny = (value, terms) => terms.some((term) => value.includes(term))
const unique = (items) => [...new Set(items.filter(Boolean))]

export function validateStudentProfile(profile) {
  if (!profile || typeof profile !== 'object') return false
  return Boolean(
    text(profile.degree) &&
    text(profile.institutionType) &&
    text(profile.semester) &&
    Array.isArray(profile.interests) && profile.interests.length &&
    Array.isArray(profile.skills) &&
    Array.isArray(profile.customSkills) &&
    Array.isArray(profile.careerPaths) &&
    Array.isArray(profile.strengths) && profile.strengths.length &&
    text(profile.hours),
  )
}

function scoreCareer(career, profile) {
  const interests = (profile.interests || []).map(text)
  const skills = [...(profile.skills || []), ...(profile.customSkills || [])].map(text)
  const ambitions = (profile.careerPaths || []).map(text)
  const strengths = (profile.strengths || []).map(text)
  const degree = text(profile.degree)
  const title = text(career.title)

  const ambitionMatch = ambitions.some((ambition) => ambition === title || title.includes(ambition) || ambition.includes(title))
  const interestMatches = career.interests.filter((interest) => interests.includes(text(interest))).length
  const skillMatches = career.skills.filter((skill) => skills.some((selected) => selected === text(skill) || selected.includes(text(skill)) || text(skill).includes(selected))).length
  const strengthMatches = career.strengths.filter((strength) => strengths.includes(text(strength))).length
  const educationMatch = containsAny(degree, career.education)
  const availableHours = Number((text(profile.hours).match(/\d+/) || [0])[0])
  const availabilityMatch = availableHours >= career.weeklyHours

  const total = 48 + (ambitionMatch ? 23 : 0) + Math.min(interestMatches * 4, 12) + Math.min(skillMatches * 3, 9) + (educationMatch ? 7 : 0) + Math.min(strengthMatches * 2, 6) + (availabilityMatch ? 4 : 0)
  const reasons = []
  if (ambitionMatch) reasons.push('You selected this path as one you want to explore.')
  if (interestMatches) reasons.push(`It connects with your interest in ${career.interests.filter((interest) => interests.includes(text(interest))).slice(0, 2).join(' and ')}.`)
  if (skillMatches) reasons.push('It can build on skills you already selected.')
  if (educationMatch) reasons.push('It relates to your current degree or program.')
  if (profile.semester && profile.institutionType) reasons.push(`You can explore how this path connects with your ${profile.semester} semester at ${profile.institutionType}.`)
  if (availabilityMatch) reasons.push(`Your ${profile.hours} weekly learning window could support steady exploration.`)
  if (!reasons.length) reasons.push('It offers a new direction to explore alongside your current interests and skills.')

  const relevantStrengths = career.strengths.filter((strength) => strengths.includes(text(strength)))
  return {
    ...career,
    score: Math.min(total, 96),
    reasons,
    relevantStrengths: relevantStrengths.length ? relevantStrengths.slice(0, 3) : (profile.strengths || []).slice(0, 2),
    existingSkills: unique([...(profile.skills || []), ...(profile.customSkills || [])]),
    skillsToDevelop: career.develop.filter((skill) => ![...(profile.skills || []), ...(profile.customSkills || [])].some((owned) => text(owned) === text(skill))),
  }
}

export function generateCareerRecommendations(profile) {
  if (!validateStudentProfile(profile)) return []
  return CAREERS
    .map((career) => scoreCareer(career, profile))
    .sort((first, second) => second.score - first.score || (first.title < second.title ? -1 : first.title > second.title ? 1 : 0))
    .slice(0, 3)
}
