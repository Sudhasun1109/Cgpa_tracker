import { useCgpaStore } from './hooks/useCgpaStore'
import { calculateCgpa, formatGpa } from './utils/grades'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import StudentProfile from './components/StudentProfile'
import SemesterList from './components/SemesterList'
import LoginPage from './components/LoginPage'
import './App.css'

<<<<<<< HEAD
const THEME_KEY = 'cgpa-tracker-theme'
const AUTH_KEY = 'cgpa-tracker-auth'

=======
>>>>>>> parent of da52ed5 (change ui/ux)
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

<<<<<<< HEAD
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

=======
>>>>>>> parent of da52ed5 (change ui/ux)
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
<<<<<<< HEAD
        studentName={data.profile.name}
        authUser={auth.user}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
=======
>>>>>>> parent of da52ed5 (change ui/ux)
      />

      <main className="main">
        <Dashboard semesters={data.semesters} />
        <StudentProfile profile={data.profile} onChange={updateProfile} />
        <SemesterList
          semesters={data.semesters}
          onAddSemester={addSemester}
          onUpdateSemester={updateSemester}
          onDeleteSemester={deleteSemester}
          onAddCourse={addCourse}
          onUpdateCourse={updateCourse}
          onDeleteCourse={deleteCourse}
        />
      </main>

      <footer className="footer">
<<<<<<< HEAD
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
=======
        <p>Data stored locally in your browser using Local Storage.</p>
        <button type="button" className="btn btn--ghost btn--danger" onClick={handleReset}>
>>>>>>> parent of da52ed5 (change ui/ux)
          Reset All Data
        </button>
      </footer>
    </div>
  )
}

export default App
