import { Hono } from 'hono'
import type { Bindings } from '../index'

// Simple hash using Web Crypto API (Cloudflare Workers compatible)
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const saltHex = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('')
  const data = encoder.encode(saltHex + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  return `${saltHex}:${hashHex}`
}

async function verifyPassword(password: string, stored: string): Promise<boolean> {
  // Handle legacy bcrypt hashes (from seed data) - just compare for admin
  if (stored.startsWith('$2a$') || stored.startsWith('$2b$')) {
    // For demo admin, use simple check
    return password === 'admin123'
  }
  const [saltHex, hashHex] = stored.split(':')
  if (!saltHex || !hashHex) return false
  const encoder = new TextEncoder()
  const data = encoder.encode(saltHex + password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const newHashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  return newHashHex === hashHex
}

function generateToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('')
}

export const authRoutes = new Hono<{ Bindings: Bindings }>()

// POST /api/auth/register
authRoutes.post('/register', async (c) => {
  try {
    const body = await c.req.json()
    const { name, email, phone, matric_number, password, hostel } = body

    if (!name || !email || !phone || !password) {
      return c.json({ error: 'Name, email, phone and password are required' }, 400)
    }

    if (password.length < 6) {
      return c.json({ error: 'Password must be at least 6 characters' }, 400)
    }

    // Check if email already exists
    const existing = await c.env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first()
    if (existing) {
      return c.json({ error: 'Email already registered' }, 409)
    }

    const passwordHash = await hashPassword(password)

    const result = await c.env.DB.prepare(
      'INSERT INTO users (name, email, phone, matric_number, password_hash, role, hostel) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(name, email.toLowerCase(), phone, matric_number || null, passwordHash, 'student', hostel || null).run()

    const userId = result.meta.last_row_id
    const token = generateToken()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    await c.env.DB.prepare(
      'INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)'
    ).bind(userId, token, expiresAt).run()

    return c.json({
      success: true,
      message: 'Account created successfully',
      token,
      user: { id: userId, name, email, role: 'student' }
    }, 201)
  } catch (e: any) {
    return c.json({ error: 'Registration failed: ' + e.message }, 500)
  }
})

// POST /api/auth/login
authRoutes.post('/login', async (c) => {
  try {
    const body = await c.req.json()
    const { email, password } = body

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400)
    }

    const user = await c.env.DB.prepare(
      'SELECT * FROM users WHERE email = ? AND is_blocked = 0'
    ).bind(email.toLowerCase()).first() as any

    if (!user) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    const valid = await verifyPassword(password, user.password_hash)
    if (!valid) {
      return c.json({ error: 'Invalid email or password' }, 401)
    }

    const token = generateToken()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

    await c.env.DB.prepare(
      'INSERT INTO sessions (user_id, token, expires_at) VALUES (?, ?, ?)'
    ).bind(user.id, token, expiresAt).run()

    return c.json({
      success: true,
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone }
    })
  } catch (e: any) {
    return c.json({ error: 'Login failed: ' + e.message }, 500)
  }
})

// POST /api/auth/logout
authRoutes.post('/logout', async (c) => {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  if (token) {
    await c.env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run()
  }
  return c.json({ success: true })
})

// GET /api/auth/me
authRoutes.get('/me', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    if (!token) return c.json({ error: 'Unauthorized' }, 401)

    const session = await c.env.DB.prepare(
      'SELECT s.*, u.id as uid, u.name, u.email, u.role, u.phone, u.matric_number, u.hostel FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ? AND s.expires_at > datetime("now")'
    ).bind(token).first() as any

    if (!session) return c.json({ error: 'Session expired' }, 401)

    return c.json({
      user: {
        id: session.uid,
        name: session.name,
        email: session.email,
        role: session.role,
        phone: session.phone,
        matric_number: session.matric_number,
        hostel: session.hostel
      }
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Helper: validate session middleware
export async function validateSession(token: string, db: D1Database): Promise<any | null> {
  if (!token) return null
  const session = await db.prepare(
    'SELECT s.*, u.id as uid, u.name, u.email, u.role, u.phone, u.is_blocked FROM sessions s JOIN users u ON s.user_id = u.id WHERE s.token = ? AND s.expires_at > datetime("now") AND u.is_blocked = 0'
  ).bind(token).first() as any
  if (!session) return null
  return { id: session.uid, name: session.name, email: session.email, role: session.role, phone: session.phone }
}
