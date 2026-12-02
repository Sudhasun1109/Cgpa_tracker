export default function StudentProfile({ profile, onChange }) {
  const fields = [
    { key: 'name', label: 'Full Name', placeholder: 'John Doe' },
    { key: 'rollNumber', label: 'Roll Number', placeholder: 'CS2024001' },
    { key: 'branch', label: 'Branch / Major', placeholder: 'Computer Science' },
    { key: 'college', label: 'Institution / College', placeholder: 'ABC Engineering College' },
  ]

  return (
    <section className="card">
      <div className="card__header">
        <h2>Student Profile</h2>
        <p>Your academic identity, synced automatically.</p>
      </div>
      <div className="profile-grid">
        {fields.map(({ key, label, placeholder }) => (
          <label key={key} className="field">
            <span>{label}</span>
            <input
              type="text"
              value={profile[key]}
              placeholder={placeholder}
              onChange={(e) => onChange({ [key]: e.target.value })}
            />
          </label>
        ))}
      </div>
    </section>
  )
}
