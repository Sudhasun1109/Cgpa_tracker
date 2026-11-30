import { useEffect, useRef, useState } from 'react'
import { createId, defaultState, loadState, saveState } from '../utils/storage'

async function apiRequest(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`)
  }
  if (res.status === 204) return null
  return res.json()
}

export function useCgpaStore() {
  const [data, setData] = useState(() => loadState())
  const [syncStatus, setSyncStatus] = useState('connecting') // 'postgres' | 'local' | 'connecting'
  const profileTimerRef = useRef(null)

  useEffect(() => {
    let active = true
    apiRequest('/api/state')
      .then((serverData) => {
        if (!active) return
        setData({
          profile: { ...defaultState.profile, ...serverData.profile },
          semesters: Array.isArray(serverData.semesters)
            ? serverData.semesters
            : [],
        })
        setSyncStatus('postgres')
      })
      .catch(() => {
        if (!active) return
        setSyncStatus('local')
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    saveState(data)
  }, [data])

  const updateProfile = (updates) => {
    setData((prev) => {
      const nextProfile = { ...prev.profile, ...updates }
      clearTimeout(profileTimerRef.current)
      profileTimerRef.current = setTimeout(() => {
        apiRequest('/api/profile', {
          method: 'PUT',
          body: JSON.stringify(nextProfile),
        })
          .then(() => setSyncStatus('postgres'))
          .catch(() => setSyncStatus('local'))
      }, 300)
      return { ...prev, profile: nextProfile }
    })
  }

  const addSemester = (name) => {
    const trimmed = name.trim()
    if (!trimmed) return
    const id = createId()

    setData((prev) => ({
      ...prev,
      semesters: [...prev.semesters, { id, name: trimmed, courses: [] }],
    }))

    apiRequest('/api/semesters', {
      method: 'POST',
      body: JSON.stringify({ id, name: trimmed }),
    })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  const updateSemester = (semesterId, name) => {
    const trimmed = name.trim()
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId ? { ...s, name: trimmed } : s,
      ),
    }))

    if (!trimmed) return
    apiRequest(`/api/semesters/${semesterId}`, {
      method: 'PATCH',
      body: JSON.stringify({ name: trimmed }),
    })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  const deleteSemester = (semesterId) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.filter((s) => s.id !== semesterId),
    }))

    apiRequest(`/api/semesters/${semesterId}`, { method: 'DELETE' })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  const addCourse = (semesterId, course) => {
    const newCourse = {
      id: createId(),
      name: course.name.trim(),
      code: course.code.trim(),
      credits: Number(course.credits),
      grade: course.grade,
    }

    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId
          ? { ...s, courses: [...s.courses, newCourse] }
          : s,
      ),
    }))

    apiRequest(`/api/semesters/${semesterId}/courses`, {
      method: 'POST',
      body: JSON.stringify(newCourse),
    })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  const updateCourse = (semesterId, courseId, updates) => {
    const normalized = {
      ...updates,
      ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
      ...(updates.code !== undefined ? { code: updates.code.trim() } : {}),
      ...(updates.credits !== undefined
        ? { credits: Number(updates.credits) }
        : {}),
    }

    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId
          ? {
              ...s,
              courses: s.courses.map((c) =>
                c.id === courseId ? { ...c, ...normalized } : c,
              ),
            }
          : s,
      ),
    }))

    apiRequest(`/api/courses/${courseId}`, {
      method: 'PATCH',
      body: JSON.stringify(normalized),
    })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  const deleteCourse = (semesterId, courseId) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId
          ? { ...s, courses: s.courses.filter((c) => c.id !== courseId) }
          : s,
      ),
    }))

    apiRequest(`/api/courses/${courseId}`, { method: 'DELETE' })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  const resetAll = () => {
    setData(defaultState)
    localStorage.removeItem('cgpa-tracker-data')

    apiRequest('/api/reset', { method: 'DELETE' })
      .then(() => setSyncStatus('postgres'))
      .catch(() => setSyncStatus('local'))
  }

  return {
    data,
    syncStatus,
    updateProfile,
    addSemester,
    updateSemester,
    deleteSemester,
    addCourse,
    updateCourse,
    deleteCourse,
    resetAll,
  }
}
