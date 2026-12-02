import { useEffect, useState } from 'react'
import { useCgpaStore } from './hooks/useCgpaStore'
import Header from './components/Header'
import Dashboard, { KpiStrip } from './components/Dashboard'
import StudentProfile from './components/StudentProfile'
import SemesterList from './components/SemesterList'
import LoginPage from './components/LoginPage'
import './App.css'

const THEME_KEY = 'cgpa-tracker-theme'
const AUTH_KEY = 'cgpa-tracker-auth'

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

  const [activeTab, setActiveTab] = useState('semesters')

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem(THEME_KEY) || 'light'
    } catch {
      return 'light'
    }
  })

  const [auth, setAuth] = useState(() => {
    try {
      const raw = localStorage.getItem(AUTH_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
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

  const handleAuthSuccess = (payload) => {
    const nextAuth = { token: payload.token, user: payload.user }
    setAuth(nextAuth)
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(nextAuth))
    } catch {
      // ignore
    }
  }

  const handleGuest = () => {
    const guestAuth = { user: { name: 'Guest', guest: true } }
    setAuth(guestAuth)
    try {
      localStorage.setItem(AUTH_KEY, JSON.stringify(guestAuth))
    } catch {
      // ignore
    }
  }

  const handleLogout = () => {
    setAuth(null)
    try {
      localStorage.removeItem(AUTH_KEY)
    } catch {
      // ignore
    }
  }

  if (!auth) {
    return (
      <LoginPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onAuthSuccess={handleAuthSuccess}
        onGuest={handleGuest}
      />
    )
  }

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
        activeTab={activeTab}
        onTabChange={setActiveTab}
        semesterCount={data.semesters.length}
        studentName={data.profile.name}
        authUser={auth.user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      <KpiStrip semesters={data.semesters} />

      <main className="stage">
        {activeTab === 'semesters' && (
          <SemesterList
            semesters={data.semesters}
            onAddSemester={addSemester}
            onUpdateSemester={updateSemester}
            onDeleteSemester={deleteSemester}
            onAddCourse={addCourse}
            onUpdateCourse={updateCourse}
            onDeleteCourse={deleteCourse}
          />
        )}

        {activeTab === 'analytics' && (
          <Dashboard
            semesters={data.semesters}
            onGoToSemesters={() => setActiveTab('semesters')}
          />
        )}

        {activeTab === 'profile' && (
          <StudentProfile profile={data.profile} onChange={updateProfile} />
        )}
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
