import { useCgpaStore } from './hooks/useCgpaStore'
import { calculateCgpa, formatGpa } from './utils/grades'
import Header from './components/Header'
import Dashboard from './components/Dashboard'
import StudentProfile from './components/StudentProfile'
import SemesterList from './components/SemesterList'
import './App.css'

function App() {
  const {
    data,
    updateProfile,
    addSemester,
    updateSemester,
    deleteSemester,
    addCourse,
    updateCourse,
    deleteCourse,
    resetAll,
  } = useCgpaStore()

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
        <p>Data stored locally in your browser using Local Storage.</p>
        <button type="button" className="btn btn--ghost btn--danger" onClick={handleReset}>
          Reset All Data
        </button>
      </footer>
    </div>
  )
}

export default App
