import { useEffect, useState } from 'react'
import { useCgpaStore } from './hooks/useCgpaStore'
import { calculateCgpa, formatGpa } from './utils/grades'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import StudentProfile from './components/StudentProfile'
import SemesterList from './components/SemesterList'
import './App.css'

const THEME_KEY = 'cgpa-tracker-theme'

function App() {
  const {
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
  } = useCgpaStore()

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const { cgpa, totalCredits } = calculateCgpa(data.semesters)

  const handleReset = () => {
    if (
      window.confirm(
        'This will delete all profile, semester, and course data. Continue?',
      )
    ) {
      resetAll()
    }
  }

  return (
    <div className="app">
      <Header
        cgpa={formatGpa(cgpa)}
        totalCredits={totalCredits}
        semesterCount={data.semesters.length}
        studentName={data.profile.name}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main className="workspace">
        <aside className="workspace__sidebar">
          <Dashboard semesters={data.semesters} />
          <StudentProfile profile={data.profile} onChange={updateProfile} />
        </aside>

        <section className="workspace__main">
          <SemesterList
            semesters={data.semesters}
            onAddSemester={addSemester}
            onUpdateSemester={updateSemester}
            onDeleteSemester={deleteSemester}
            onAddCourse={addCourse}
            onUpdateCourse={updateCourse}
            onDeleteCourse={deleteCourse}
          />
        </section>
      </main>

      <footer className="footer">
        <p>
          {syncStatus === 'postgres'
            ? 'Synced with PostgreSQL backend.'
            : syncStatus === 'connecting'
              ? 'Connecting to PostgreSQL backend...'
              : 'Offline mode: saved in browser Local Storage.'}
        </p>
        <button
          type="button"
          className="btn btn--ghost btn--danger"
          onClick={handleReset}
        >
          Reset All Data
        </button>
      </footer>
    </div>
  )
}

export default App
