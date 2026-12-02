import { calculateCgpa, calculateSemesterGpa, formatGpa } from '../utils/grades'

function getStandingLabel(cgpa) {
  if (cgpa >= 9) return 'Royal Laureate'
  if (cgpa >= 8) return 'First Class Honors'
  if (cgpa >= 7) return 'First Class'
  if (cgpa >= 6) return 'Second Class'
  if (cgpa > 0) return 'In Progress'
  return 'No Grades Yet'
}

export function KpiStrip({ semesters }) {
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

  const radius = 26
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(1, Math.max(0, cgpa / 10))
  const dashOffset = circumference * (1 - progress)

  return (
    <section className="kpi-strip" aria-label="Key academic metrics">
      <div className="kpi-card kpi-card--hero">
        <div>
          <span className="kpi-hero__eyebrow">Cumulative CGPA</span>
          <div className="kpi-hero__value">{formatGpa(cgpa)}</div>
          <span className="kpi-hero__badge">{getStandingLabel(cgpa)}</span>
        </div>
        <svg className="kpi-ring" viewBox="0 0 64 64" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.22)"
            strokeWidth="6"
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            stroke="#fbbf24"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 32 32)"
          />
        </svg>
      </div>

      <div className="kpi-card kpi-card--sapphire">
        <span className="kpi-card__label">Total Credits</span>
        <span className="kpi-card__val">{totalCredits}</span>
        <span className="kpi-card__hint">Across {semesters.length} semesters</span>
      </div>

      <div className="kpi-card kpi-card--emerald">
        <span className="kpi-card__label">Courses Tracked</span>
        <span className="kpi-card__val">{courseCount}</span>
        <span className="kpi-card__hint">Graded subjects</span>
      </div>

      <div className="kpi-card kpi-card--magenta">
        <span className="kpi-card__label">Best Semester</span>
        <span className="kpi-card__val">
          {bestSemester ? formatGpa(bestSemester.sgpa) : '—'}
        </span>
        <span className="kpi-card__hint">
          {bestSemester ? bestSemester.name : 'Add courses to compare'}
        </span>
      </div>
    </section>
  )
}

export default function Dashboard({ semesters, onGoToSemesters }) {
  const semesterStats = semesters.map((s) => ({
    id: s.id,
    name: s.name,
    ...calculateSemesterGpa(s.courses),
    courseCount: s.courses.length,
  }))

  if (!semesterStats.length) {
    return (
      <section className="card">
        <div className="empty-state empty-state--large">
          <h3>No analytics data yet</h3>
          <p>Add semesters and courses to unlock SGPA trend charts.</p>
          <button
            type="button"
            className="btn btn--primary"
            style={{ marginTop: '1rem' }}
            onClick={onGoToSemesters}
          >
            Go to Semesters
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="analytics-grid">
      <div className="card">
        <div className="card__header">
          <h2>Semester-wise SGPA Trend</h2>
          <p>Performance progression across all recorded terms.</p>
        </div>
        <div className="sgpa-bars">
          {semesterStats.map((s) => (
            <div key={s.id} className="sgpa-bar">
              <div className="sgpa-bar__info">
                <span>{s.name}</span>
                <strong>{formatGpa(s.sgpa)} / 10.00</strong>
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

      <div className="card">
        <div className="card__header">
          <h2>Semester Breakdown</h2>
          <p>Credits and subject counts per semester.</p>
        </div>
        <div className="overview-summary-list">
          {semesterStats.map((s) => (
            <div key={s.id} className="overview-sem-row">
              <div>
                <div className="overview-sem-row__name">{s.name}</div>
                <div className="overview-sem-row__meta">
                  {s.courseCount} courses · {s.totalCredits} credits
                </div>
              </div>
              <span className="badge">SGPA {formatGpa(s.sgpa)}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
