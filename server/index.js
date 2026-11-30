import 'dotenv/config'
import crypto from 'node:crypto'
import express from 'express'
import cors from 'cors'
import { initDb, pool } from './db.js'

const app = express()
const PORT = Number(process.env.PORT) || 5000
const AUTH_SECRET = process.env.AUTH_SECRET || 'cgpa-studio-dev-secret'

app.use(cors())
app.use(express.json())

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':')
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, 'hex')
  return keyBuf.length === derived.length && crypto.timingSafeEqual(derived, keyBuf)
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url')
  const sig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(body)
    .digest('base64url')
  return `${body}.${sig}`
}

function verifyToken(token) {
  if (!token) return null
  const [body, sig] = token.split('.')
  if (!body || !sig) return null
  const expected = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(body)
    .digest('base64url')
  if (sig !== expected) return null
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))
  } catch {
    return null
  }
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')
    const name = String(req.body.name || '').trim()

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email is required' })
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ error: 'Password must be at least 6 characters' })
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [
      email,
    ])
    if (existing.rowCount) {
      return res.status(409).json({ error: 'Email is already registered' })
    }

    const id = crypto.randomUUID()
    const passwordHash = hashPassword(password)
    await pool.query(
      'INSERT INTO users (id, email, name, password_hash) VALUES ($1, $2, $3, $4)',
      [id, email, name, passwordHash],
    )

    const user = { id, email, name }
    const token = signToken(user)
    res.status(201).json({ token, user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase()
    const password = String(req.body.password || '')

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const result = await pool.query(
      'SELECT id, email, name, password_hash FROM users WHERE email = $1',
      [email],
    )
    if (!result.rowCount) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const row = result.rows[0]
    if (!verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const user = { id: row.id, email: row.email, name: row.name }
    const token = signToken(user)
    res.json({ token, user })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : ''
  const user = verifyToken(token)
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  res.json({ user })
})

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ ok: true, database: 'postgresql' })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

app.get('/api/state', async (_req, res) => {
  try {
    const [profileResult, semestersResult, coursesResult] = await Promise.all([
      pool.query(
        'SELECT name, roll_number AS "rollNumber", branch, college FROM student_profile WHERE id = 1',
      ),
      pool.query('SELECT id, name FROM semesters ORDER BY created_at ASC'),
      pool.query(
        'SELECT id, semester_id AS "semesterId", name, code, credits, grade FROM courses ORDER BY created_at ASC',
      ),
    ])

    const coursesBySemester = new Map()
    for (const course of coursesResult.rows) {
      const list = coursesBySemester.get(course.semesterId) || []
      list.push({
        id: course.id,
        name: course.name,
        code: course.code,
        credits: course.credits,
        grade: course.grade,
      })
      coursesBySemester.set(course.semesterId, list)
    }

    const semesters = semestersResult.rows.map((s) => ({
      id: s.id,
      name: s.name,
      courses: coursesBySemester.get(s.id) || [],
    }))

    const profile = profileResult.rows[0] || {
      name: '',
      rollNumber: '',
      branch: '',
      college: '',
    }

    res.json({ profile, semesters })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.put('/api/profile', async (req, res) => {
  try {
    const { name = '', rollNumber = '', branch = '', college = '' } = req.body
    const result = await pool.query(
      `INSERT INTO student_profile (id, name, roll_number, branch, college, updated_at)
       VALUES (1, $1, $2, $3, $4, NOW())
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         roll_number = EXCLUDED.roll_number,
         branch = EXCLUDED.branch,
         college = EXCLUDED.college,
         updated_at = NOW()
       RETURNING name, roll_number AS "rollNumber", branch, college`,
      [name, rollNumber, branch, college],
    )
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/semesters', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim()
    if (!name) return res.status(400).json({ error: 'Semester name is required' })

    const id = req.body.id || crypto.randomUUID()
    const result = await pool.query(
      'INSERT INTO semesters (id, name) VALUES ($1, $2) RETURNING id, name',
      [id, name],
    )
    res.status(201).json({ ...result.rows[0], courses: [] })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.patch('/api/semesters/:id', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim()
    if (!name) return res.status(400).json({ error: 'Semester name is required' })

    const result = await pool.query(
      'UPDATE semesters SET name = $1 WHERE id = $2 RETURNING id, name',
      [name, req.params.id],
    )
    if (!result.rowCount) {
      return res.status(404).json({ error: 'Semester not found' })
    }
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/semesters/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM semesters WHERE id = $1', [req.params.id])
    res.status(204).end()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/semesters/:id/courses', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim()
    const code = String(req.body.code || '').trim()
    const credits = Number(req.body.credits)
    const grade = String(req.body.grade || 'A')

    if (!name || !Number.isFinite(credits) || credits < 1 || credits > 10) {
      return res.status(400).json({ error: 'Valid course name and credits (1-10) are required' })
    }

    const id = req.body.id || crypto.randomUUID()
    const result = await pool.query(
      `INSERT INTO courses (id, semester_id, name, code, credits, grade)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, name, code, credits, grade`,
      [id, req.params.id, name, code, credits, grade],
    )
    res.status(201).json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.patch('/api/courses/:id', async (req, res) => {
  try {
    const existing = await pool.query(
      'SELECT id, name, code, credits, grade FROM courses WHERE id = $1',
      [req.params.id],
    )
    if (!existing.rowCount) {
      return res.status(404).json({ error: 'Course not found' })
    }

    const current = existing.rows[0]
    const name =
      req.body.name !== undefined ? String(req.body.name).trim() : current.name
    const code =
      req.body.code !== undefined ? String(req.body.code).trim() : current.code
    const credits =
      req.body.credits !== undefined ? Number(req.body.credits) : current.credits
    const grade =
      req.body.grade !== undefined ? String(req.body.grade) : current.grade

    const result = await pool.query(
      `UPDATE courses
       SET name = $1, code = $2, credits = $3, grade = $4
       WHERE id = $5
       RETURNING id, name, code, credits, grade`,
      [name, code, credits, grade, req.params.id],
    )
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/courses/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM courses WHERE id = $1', [req.params.id])
    res.status(204).end()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/reset', async (_req, res) => {
  try {
    await pool.query('DELETE FROM semesters')
    await pool.query(
      `UPDATE student_profile
       SET name = '', roll_number = '', branch = '', college = '', updated_at = NOW()
       WHERE id = 1`,
    )
    res.status(204).end()
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CGPA Tracker API listening on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('Failed to initialize PostgreSQL database:', err.message)
    process.exit(1)
  })
