export default function Header({
  cgpa,
  totalCredits,
  semesterCount,
  studentName,
  authUser,
  theme,
  onToggleTheme,
  onLogout,
}) {
  const displayName = studentName?.trim() || authUser?.name || authUser?.email

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <div className="topbar__logo">CG</div>
        <div className="topbar__title-group">
          <h1>CGPA Studio</h1>
          <p>
            {displayName
              ? `Academic record for ${displayName}`
              : 'Track semesters, credits, and cumulative performance'}
          </p>
        </div>
      </div>

      <div className="topbar__actions">
        <div className="topbar__pills">
          <div className="stat-pill stat-pill--accent">
            <span className="stat-pill__label">CGPA</span>
            <span className="stat-pill__value">{cgpa}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-pill__label">Credits</span>
            <span className="stat-pill__value">{totalCredits}</span>
          </div>
          <div className="stat-pill">
            <span className="stat-pill__label">Semesters</span>
            <span className="stat-pill__value">{semesterCount}</span>
          </div>
        </div>

        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label="Toggle color theme"
        >
          <span>{theme === 'light' ? '🌙' : '☀️'}</span>
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>

        <button type="button" className="btn btn--ghost" onClick={onLogout}>
          {authUser?.guest ? 'Sign In' : 'Sign Out'}
        </button>
      </div>
    </header>
  )
}
