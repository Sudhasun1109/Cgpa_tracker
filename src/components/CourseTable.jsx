import { GRADE_OPTIONS, getGradePoints } from '../utils/grades'

export default function CourseTable({ courses, onUpdate, onDelete }) {
  if (!courses.length) {
    return (
      <div className="empty-state">
        <p>No courses added yet. Add your first course above.</p>
      </div>
    )
  }

  return (
    <div className="table-wrap">
      <table className="course-table">
        <thead>
          <tr>
            <th>Course</th>
            <th>Code</th>
            <th>Credits</th>
            <th>Grade</th>
            <th>Points</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {courses.map((course) => (
            <tr key={course.id}>
              <td>
                <input
                  className="inline-input"
                  value={course.name}
                  onChange={(e) =>
                    onUpdate(course.id, { name: e.target.value })
                  }
                />
              </td>
              <td>
                <input
                  className="inline-input inline-input--code"
                  value={course.code}
                  onChange={(e) =>
                    onUpdate(course.id, { code: e.target.value })
                  }
                />
              </td>
              <td>
                <input
                  className="inline-input inline-input--small"
                  type="number"
                  min="1"
                  max="10"
                  value={course.credits}
                  onChange={(e) =>
                    onUpdate(course.id, { credits: e.target.value })
                  }
                />
              </td>
              <td>
                <select
                  className="inline-select"
                  value={course.grade}
                  onChange={(e) =>
                    onUpdate(course.id, { grade: e.target.value })
                  }
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.value}
                    </option>
                  ))}
                </select>
              </td>
              <td className="points-cell">
                {getGradePoints(course.grade) * Number(course.credits)}
              </td>
              <td>
                <button
                  type="button"
                  className="btn btn--ghost btn--icon"
                  onClick={() => onDelete(course.id)}
                  title="Delete course"
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
