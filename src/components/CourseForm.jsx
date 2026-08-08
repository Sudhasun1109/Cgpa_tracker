import { useState } from 'react'
import { GRADE_OPTIONS } from '../utils/grades'

const emptyCourse = { name: '', code: '', credits: '', grade: 'A' }

export default function CourseForm({ onSubmit }) {
  const [course, setCourse] = useState(emptyCourse)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!course.name.trim() || !course.credits) return
    onSubmit(course)
    setCourse(emptyCourse)
  }

  return (
    <form className="course-form" onSubmit={handleSubmit}>
      <label className="field">
        <span>Course Name</span>
        <input
          type="text"
          value={course.name}
          placeholder="Data Structures"
          onChange={(e) => setCourse({ ...course, name: e.target.value })}
          required
        />
      </label>
      <label className="field">
        <span>Course Code</span>
        <input
          type="text"
          value={course.code}
          placeholder="CS301"
          onChange={(e) => setCourse({ ...course, code: e.target.value })}
        />
      </label>
      <label className="field field--small">
        <span>Credits</span>
        <input
          type="number"
          min="1"
          max="10"
          value={course.credits}
          placeholder="3"
          onChange={(e) => setCourse({ ...course, credits: e.target.value })}
          required
        />
      </label>
      <label className="field field--small">
        <span>Grade</span>
        <select
          value={course.grade}
          onChange={(e) => setCourse({ ...course, grade: e.target.value })}
        >
          {GRADE_OPTIONS.map((g) => (
            <option key={g.value} value={g.value}>
              {g.value} ({g.points})
            </option>
          ))}
        </select>
      </label>
      <button type="submit" className="btn btn--primary">
        Add Course
      </button>
    </form>
  )
}
