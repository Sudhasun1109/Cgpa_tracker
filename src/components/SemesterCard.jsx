import { calculateSemesterGpa, formatGpa } from '../utils/grades'
import CourseForm from './CourseForm'
import CourseTable from './CourseTable'

export default function SemesterCard({
  semester,
  onUpdateName,
  onDelete,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
}) {
  const { sgpa, totalCredits } = calculateSemesterGpa(semester.courses)

  return (
    <article className="semester-card">
      <div className="semester-card__header">
        <input
          className="semester-title"
          value={semester.name}
          onChange={(e) => onUpdateName(semester.id, e.target.value)}
        />
        <div className="semester-card__meta">
          <span className="badge">SGPA {formatGpa(sgpa)}</span>
          <span className="badge badge--muted">{totalCredits} credits</span>
          <button
            type="button"
            className="btn btn--ghost btn--danger"
            onClick={() => onDelete(semester.id)}
          >
            Delete
          </button>
        </div>
      </div>

      <CourseForm onSubmit={(course) => onAddCourse(semester.id, course)} />
      <CourseTable
        courses={semester.courses}
        onUpdate={(courseId, updates) =>
          onUpdateCourse(semester.id, courseId, updates)
        }
        onDelete={(courseId) => onDeleteCourse(semester.id, courseId)}
      />
    </article>
  )
}
