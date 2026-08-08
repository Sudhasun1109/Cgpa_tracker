import { useEffect, useState } from 'react'
import { createId, defaultState, loadState, saveState } from '../utils/storage'

export function useCgpaStore() {
  const [data, setData] = useState(() => loadState())

  useEffect(() => {
    saveState(data)
  }, [data])

  const updateProfile = (updates) => {
    setData((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }))
  }

  const addSemester = (name) => {
    setData((prev) => ({
      ...prev,
      semesters: [
        ...prev.semesters,
        { id: createId(), name: name.trim(), courses: [] },
      ],
    }))
  }

  const updateSemester = (semesterId, name) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId ? { ...s, name: name.trim() } : s,
      ),
    }))
  }

  const deleteSemester = (semesterId) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.filter((s) => s.id !== semesterId),
    }))
  }

  const addCourse = (semesterId, course) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId
          ? {
              ...s,
              courses: [
                ...s.courses,
                {
                  id: createId(),
                  name: course.name.trim(),
                  code: course.code.trim(),
                  credits: Number(course.credits),
                  grade: course.grade,
                },
              ],
            }
          : s,
      ),
    }))
  }

  const updateCourse = (semesterId, courseId, updates) => {
    setData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) =>
        s.id === semesterId
          ? {
              ...s,
              courses: s.courses.map((c) =>
                c.id === courseId
                  ? {
                      ...c,
                      ...updates,
                      name: updates.name?.trim() ?? c.name,
                      code: updates.code?.trim() ?? c.code,
                      credits:
                        updates.credits !== undefined
                          ? Number(updates.credits)
                          : c.credits,
                    }
                  : c,
              ),
            }
          : s,
      ),
    }))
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
  }

  const resetAll = () => {
    setData(defaultState)
    localStorage.removeItem('cgpa-tracker-data')
  }

  return {
    data,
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
