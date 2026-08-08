const STORAGE_KEY = 'cgpa-tracker-data'

export const defaultState = {
  profile: {
    name: '',
    rollNumber: '',
    branch: '',
    college: '',
  },
  semesters: [],
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultState
    const parsed = JSON.parse(raw)
    return {
      profile: { ...defaultState.profile, ...parsed.profile },
      semesters: Array.isArray(parsed.semesters) ? parsed.semesters : [],
    }
  } catch {
    return defaultState
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function createId() {
  return crypto.randomUUID()
}
