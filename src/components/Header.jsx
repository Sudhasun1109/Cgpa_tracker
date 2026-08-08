export default function Header({ cgpa, totalCredits, semesterCount }) {
  return (
    <header className="header">
      <div className="header__brand">
        <div className="header__logo">CG</div>
        <div>
          <h1>CGPA Tracker</h1>
          <p>Maintain and track your academic performance</p>
        </div>
      </div>
      <div className="header__stats">
        <div className="stat-pill">
          <span className="stat-pill__label">Overall CGPA</span>
          <span className="stat-pill__value">{cgpa}</span>
        </div>
        <div className="stat-pill stat-pill--muted">
          <span className="stat-pill__label">Credits</span>
          <span className="stat-pill__value">{totalCredits}</span>
        </div>
        <div className="stat-pill stat-pill--muted">
          <span className="stat-pill__label">Semesters</span>
          <span className="stat-pill__value">{semesterCount}</span>
        </div>
      </div>
    </header>
  )
}
