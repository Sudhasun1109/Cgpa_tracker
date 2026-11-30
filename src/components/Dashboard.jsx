import { calculateCgpa, calculateSemesterGpa, formatGpa } from '../utils/grades'

function getStandingLabel(cgpa) {
  if (cgpa >= 9) return 'Distinction'
  if (cgpa >= 8) return 'First Class+'
  if (cgpa >= 7) return 'First Class'
  if (cgpa >= 6) return 'Second Class'
  if (cgpa > 0) return 'In Progress'
  return 'No Grades Yet'
}

export default function Dashboard({ semesters }) {
  const { cgpa, totalCredits, courseCount } = calculateCgpa(semesters)

  const semesterStats = semesters.map((s) => ({
    id: s.id,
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

  const cgpaPercent = Math.min(100, Math.max(0, (cgpa / 10) * 100))

  return (
    <section className="spotlight-card">
      <div className="spotlight-card__top">
        <span className="spotlight-card__eyebrow">Performance Summary</span>
        <span className="standing-chip">{getStandingLabel(cgpa)}</span>
      </div>

      <div className="spotlight-card__score-row">
        <span className="spotlight-card__score">{formatGpa(cgpa)}</span>
        <span className="spotlight-card__scale">/ 10.00</span>
      </div>

      <div className="spotlight-progress" aria-label="CGPA progress">
        <div
          className="spotlight-progress__fill"
          style={{ width: `${cgpaPercent}%` }}
        />
      </div>

      <div className="mini-metrics">
        <div className="mini-metric">
          <span className="mini-metric__val">{totalCredits}</span>
          <span className="mini-metric__lbl">Credits</span>
        </div>
        <div className="mini-metric">
          <span className="mini-metric__val">{courseCount}</span>
          <span className="mini-metric__lbl">Courses</span>
        </div>
        <div className="mini-metric">
          <span className="mini-metric__val">
            {bestSemester ? formatGpa(bestSemester.sgpa) : '—'}
          </span>
          <span className="mini-metric__lbl">Best SGPA</span>
        </div>
      </div>

      {semesterStats.length > 0 && (
        <div className="sgpa-chart">
          <h3>Semester Trend</h3>
          <div className="sgpa-bars">
            {semesterStats.map((s) => (
              <div key={s.id} className="sgpa-bar">
                <div className="sgpa-bar__info">
                  <span>{s.name}</span>
                  <strong>{formatGpa(s.sgpa)}</strong>
                </div>
                <div className="sgpa-bar__track">
                  <div
                    className="sgpa-bar__fill"
                    style={{ width: `${(s.sgpa / 10) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
