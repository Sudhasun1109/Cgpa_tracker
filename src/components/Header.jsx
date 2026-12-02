export default function Header({
  activeTab,
  onTabChange,
  semesterCount,
  studentName,
  authUser,
  theme,
  onToggleTheme,
  onLogout,
}) {
  const displayName = studentName?.trim() || authUser?.name || authUser?.email

  return (
    <header className="cmdbar">
      <div className="cmdbar__brand">
        <div className="cmdbar__logo" aria-hidden="true">♔</div>
        <div className="cmdbar__title">
          <h1>CGPA Royale</h1>
          <p>{displayName ? `Signed in: ${displayName}` : 'Imperial Academic Studio'}</p>
        </div>
      </div>

      <nav className="cmdbar__nav" aria-label="Workspace sections">
        <button
          type="button"
          className={`nav-tab ${activeTab === 'semesters' ? 'nav-tab--active' : ''}`}
          onClick={() => onTabChange('semesters')}
        >
          <span>Semesters</span>
          <span className="nav-tab__count">{semesterCount}</span>
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'analytics' ? 'nav-tab--active' : ''}`}
          onClick={() => onTabChange('analytics')}
        >
          <span>Analytics</span>
        </button>
        <button
          type="button"
          className={`nav-tab ${activeTab === 'profile' ? 'nav-tab--active' : ''}`}
          onClick={() => onTabChange('profile')}
        >
          <span>Profile</span>
        </button>
      </nav>

      <div className="cmdbar__actions">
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
