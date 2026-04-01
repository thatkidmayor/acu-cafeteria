import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { authRoutes } from './routes/auth'
import { restaurantRoutes } from './routes/restaurants'
import { menuRoutes } from './routes/menu'
import { orderRoutes } from './routes/orders'
import { adminRoutes } from './routes/admin'
import { uploadRoutes } from './routes/upload'

export type Bindings = {
  DB: D1Database
}

const app = new Hono<{ Bindings: Bindings }>()

// CORS
app.use('/api/*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// API Routes
app.route('/api/auth', authRoutes)
app.route('/api/restaurants', restaurantRoutes)
app.route('/api/menu', menuRoutes)
app.route('/api/orders', orderRoutes)
app.route('/api/admin', adminRoutes)
app.route('/api/upload', uploadRoutes)

export default app
