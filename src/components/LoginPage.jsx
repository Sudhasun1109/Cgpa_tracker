import { useState } from 'react'

export default function LoginPage({ theme, onToggleTheme, onAuthSuccess, onGuest }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint =
        mode === 'login' ? '/api/auth/login' : '/api/auth/register'
      const body =
        mode === 'login' ? { email, password } : { name, email, password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed')
      }

      onAuthSuccess(data)
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'Cannot reach backend server. You can continue in Guest mode.'
          : err.message,
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-split">
      <section className="auth-showcase">
        <div className="auth-showcase__brand">
          <div className="auth-showcase__logo" aria-hidden="true">♔</div>
          <div>
            <strong>CGPA Royale</strong>
          </div>
        </div>

        <div className="auth-showcase__hero">
          <h2>Your Imperial Academic Studio.</h2>
          <p>
            Track semester SGPAs, manage course credits, and celebrate your
            cumulative excellence with PostgreSQL cloud sync.
          </p>

          <div className="auth-features">
            <div className="auth-feature">Golden CGPA ring &amp; jewel-toned analytics</div>
            <div className="auth-feature">PostgreSQL persistence with offline fallback</div>
            <div className="auth-feature">Royal Amethyst &amp; Midnight Velvet themes</div>
          </div>
        </div>

        <div className="auth-showcase__foot">
          Crafted for academic excellence · Data stays yours
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel__theme">
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
          >
            <span>{theme === 'light' ? '🌙' : '☀️'}</span>
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>
        </div>

        <div className="auth-card">
          <div className="auth-card__header">
            <h2>{mode === 'login' ? 'Sign in' : 'Create account'}</h2>
            <p>
              {mode === 'login'
                ? 'Access your semesters and grade analytics.'
                : 'Get started with your academic tracker.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
              onClick={() => {
                setMode('login')
                setError('')
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}`}
              onClick={() => {
                setMode('register')
                setError('')
              }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <label className="field">
                <span>Full Name</span>
                <input
                  type="text"
                  value={name}
                  placeholder="John Doe"
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>
            )}

            <label className="field">
              <span>Email Address</span>
              <input
                type="email"
                value={email}
                placeholder="student@college.edu"
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </label>

            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                placeholder="Minimum 6 characters"
                minLength={6}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              className="btn btn--primary auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
            </button>
          </form>

          <div className="auth-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="btn btn--ghost auth-guest"
            onClick={onGuest}
          >
            Continue as Guest (Local Mode)
          </button>
        </div>
      </section>
    </div>
  )
}
