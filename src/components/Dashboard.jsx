import { calculateCgpa, calculateSemesterGpa, formatGpa } from '../utils/grades'

export default function Dashboard({ semesters }) {
  const { cgpa, totalCredits, courseCount } = calculateCgpa(semesters)

  const semesterStats = semesters.map((s) => ({
    name: s.name,
    ...calculateSemesterGpa(s.courses),
    courseCount: s.courses.length,
  }))

  const bestSemester = semesterStats.reduce(
    (best, current) =>
      current.courseCount && current.sgpa > (best?.sgpa ?? -1)
        ? current
        : best,
    null,
  )

  return (
    <section className="dashboard">
      <div className="dashboard__grid">
        <div className="metric-card metric-card--primary">
          <span className="metric-card__label">Overall CGPA</span>
          <span className="metric-card__value">{formatGpa(cgpa)}</span>
          <span className="metric-card__hint">Out of 10.00</span>
        </div>
        <div className="metric-card">
          <span className="metric-card__label">Total Credits</span>
          <span className="metric-card__value">{totalCredits}</span>
          <span className="metric-card__hint">Across all semesters</span>
        </div>
        <div className="metric-card">
          <span className="metric-card__label">Courses</span>
          <span className="metric-card__value">{courseCount}</span>
          <span className="metric-card__hint">Tracked subjects</span>
        </div>
        <div className="metric-card">
          <span className="metric-card__label">Best Semester</span>
          <span className="metric-card__value">
            {bestSemester ? formatGpa(bestSemester.sgpa) : '—'}
          </span>
          <span className="metric-card__hint">
            {bestSemester ? bestSemester.name : 'Add courses to compare'}
          </span>
        </div>
      </div>

      {semesterStats.length > 0 && (
        <div className="sgpa-chart">
          <h3>Semester-wise SGPA</h3>
          <div className="sgpa-bars">
            {semesterStats.map((s) => (
              <div key={s.name} className="sgpa-bar">
                <div className="sgpa-bar__track">
                  <div
                    className="sgpa-bar__fill"
                    style={{ width: `${(s.sgpa / 10) * 100}%` }}
                  />
                </div>
                <div className="sgpa-bar__info">
                  <span>{s.name}</span>
                  <strong>{formatGpa(s.sgpa)}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
