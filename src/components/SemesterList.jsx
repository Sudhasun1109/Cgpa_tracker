import { useState } from 'react'
import SemesterCard from './SemesterCard'

export default function SemesterList({
  semesters,
  onAddSemester,
  onUpdateSemester,
  onDeleteSemester,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
}) {
  const [newSemester, setNewSemester] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    if (!newSemester.trim()) return
    onAddSemester(newSemester)
    setNewSemester('')
  }

  return (
    <section className="card">
      <div className="card__header card__header--row">
        <div>
          <h2>Semesters & Courses</h2>
          <p>Add each semester and enter course grades to calculate SGPA.</p>
        </div>
        <form className="add-semester" onSubmit={handleAdd}>
          <input
            type="text"
            value={newSemester}
            placeholder="e.g. Semester 1"
            onChange={(e) => setNewSemester(e.target.value)}
          />
          <button type="submit" className="btn btn--primary">
            Add Semester
          </button>
        </form>
      </div>

      {!semesters.length ? (
        <div className="empty-state empty-state--large">
          <h3>No semesters yet</h3>
          <p>Create your first semester to start tracking CGPA.</p>
        </div>
      ) : (
        <div className="semester-list">
          {semesters.map((semester) => (
            <SemesterCard
              key={semester.id}
              semester={semester}
              onUpdateName={onUpdateSemester}
              onDelete={onDeleteSemester}
              onAddCourse={onAddCourse}
              onUpdateCourse={onUpdateCourse}
              onDeleteCourse={onDeleteCourse}
            />
          ))}
        </div>
      )}
    </section>
  )
}
