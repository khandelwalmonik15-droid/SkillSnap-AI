import { generateCareerRecommendations, validateStudentProfile } from './careerRecommendations.js'
import { generateLearningRoadmap, weeklyHoursFromAvailability } from './learningRoadmap.js'

export const DASHBOARD_STORAGE_KEYS = {
  profile: 'skillsnap-student-profile',
  selectedCareer: 'skillsnap-selected-career',
  roadmapProgress: 'skillsnap-roadmap-progress-v1',
}

export function readDashboardData(storage) {
  let source
  let profileRaw
  let selectedTitle
  let progressRaw
  try {
    source = storage || globalThis.localStorage
    profileRaw = source.getItem(DASHBOARD_STORAGE_KEYS.profile)
    selectedTitle = source.getItem(DASHBOARD_STORAGE_KEYS.selectedCareer)
    progressRaw = source.getItem(DASHBOARD_STORAGE_KEYS.roadmapProgress)
  } catch {
    return { status: 'error', message: 'Dashboard data is unavailable in this browser.' }
  }
  if (!profileRaw) return { status: 'incomplete', message: 'Complete onboarding to build your dashboard.' }

  let profile
  try { profile = JSON.parse(profileRaw) } catch {
    return { status: 'incomplete', message: 'Your saved profile needs to be completed again.' }
  }
  const stringFields = ['name', 'degree', 'institutionType', 'semester', 'hours']
  const stringLists = ['interests', 'skills', 'customSkills', 'careerPaths', 'strengths']
  const fieldsValid = profile && stringFields.every((key) => typeof profile[key] === 'string' && profile[key].trim()) && stringLists.every((key) => Array.isArray(profile[key]) && profile[key].every((value) => typeof value === 'string'))
  if (!fieldsValid || !validateStudentProfile(profile)) {
    return { status: 'incomplete', message: 'Complete onboarding to build your dashboard.' }
  }

  const recommendations = generateCareerRecommendations(profile)
  const selectedCareer = recommendations.find((career) => career.title === selectedTitle) || null
  const roadmap = selectedCareer ? generateLearningRoadmap(profile, selectedCareer) : null
  const allTasks = roadmap?.tasks || []
  const taskById = new Map(allTasks.map((task) => [task.id, task]))
  let completedIds = []
  let progressRecovered = false

  if (roadmap && progressRaw) {
    try {
      const savedProgress = JSON.parse(progressRaw)
      if (savedProgress?.signature === roadmap.signature && Array.isArray(savedProgress.completed)) {
        completedIds = [...new Set(savedProgress.completed)].filter((id) => taskById.has(id))
      } else {
        progressRecovered = true
      }
    } catch {
      progressRecovered = true
    }
  }

  const completedTasks = completedIds.map((id) => taskById.get(id))
  return {
    status: 'ready',
    profile,
    recommendations,
    selectedCareer,
    roadmap,
    existingSkills: [...new Set([...(profile.skills || []), ...(profile.customSkills || [])])],
    skillsToDevelop: selectedCareer?.skillsToDevelop || [],
    weeklyAvailability: profile.hours,
    weeklyHours: weeklyHoursFromAvailability(profile.hours),
    completedTasks,
    totalTasks: allTasks.length,
    completedCount: completedTasks.length,
    progressPercent: allTasks.length ? Math.round((completedTasks.length / allTasks.length) * 100) : 0,
    recentActivity: completedTasks.slice(-5).reverse(),
    progressRecovered,
  }
}
