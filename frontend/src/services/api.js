const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000').replace(/\/$/, '')

async function post(path, body) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    throw new Error('SkillSnap API is unavailable. Check that the backend is running, then try again.')
  }
  const result = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(result.error || 'The request could not be completed.')
  return result
}

// The onboarding profile already uses the backend's profile field names. Keep
// the selection as a title because that is the backend contract.
export const chatWithAI = (message, context = {}) => post('/api/ai/chat', { ...context, message })
export const getCareerAdvice = (selectedCareer, profile = {}) => post('/api/ai/career-advice', { selectedCareer: typeof selectedCareer === 'string' ? selectedCareer : selectedCareer?.title || '', profile })
export const getRoadmapAdvice = (selectedCareer, profile = {}, roadmap = {}) => post('/api/ai/roadmap-advice', { selectedCareer: typeof selectedCareer === 'string' ? selectedCareer : selectedCareer?.title || '', profile, roadmap })
