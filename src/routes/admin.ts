import { Hono } from 'hono'
import type { Bindings } from '../index'
import { validateSession } from './auth'

export const adminRoutes = new Hono<{ Bindings: Bindings }>()

// Middleware: admin only
async function requireAdmin(c: any): Promise<any | null> {
  const token = c.req.header('Authorization')?.replace('Bearer ', '')
  const user = await validateSession(token || '', c.env.DB)
  if (!user || user.role !== 'admin') return null
  return user
}

// ===== RESTAURANTS =====

// GET /api/admin/restaurants - All restaurants (including inactive)
adminRoutes.get('/restaurants', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const restaurants = await c.env.DB.prepare(
      'SELECT * FROM restaurants ORDER BY created_at DESC'
    ).all()
    return c.json({ restaurants: restaurants.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// POST /api/admin/restaurants - Add restaurant
adminRoutes.post('/restaurants', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const body = await c.req.json()
    const { name, description, whatsapp_number, account_number, account_name, bank_name, image_url } = body

    if (!name || !whatsapp_number) return c.json({ error: 'Name and WhatsApp number required' }, 400)

    const result = await c.env.DB.prepare(
      'INSERT INTO restaurants (name, description, whatsapp_number, account_number, account_name, bank_name, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)'
    ).bind(name, description || '', whatsapp_number, account_number || '', account_name || '', bank_name || '', image_url || null).run()

    return c.json({ success: true, id: result.meta.last_row_id }, 201)
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// PUT /api/admin/restaurants/:id - Update restaurant
adminRoutes.put('/restaurants/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { name, description, whatsapp_number, account_number, account_name, bank_name, image_url, is_active } = body

    await c.env.DB.prepare(
      'UPDATE restaurants SET name=?, description=?, whatsapp_number=?, account_number=?, account_name=?, bank_name=?, image_url=?, is_active=? WHERE id=?'
    ).bind(name, description, whatsapp_number, account_number, account_name, bank_name, image_url || null, is_active ?? 1, id).run()

    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// DELETE /api/admin/restaurants/:id - Delete restaurant
adminRoutes.delete('/restaurants/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM restaurants WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// ===== MENU ITEMS =====

// GET /api/admin/menu/:restaurantId - All menu items for restaurant
adminRoutes.get('/menu/:restaurantId', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const restaurantId = c.req.param('restaurantId')
    const items = await c.env.DB.prepare(
      'SELECT * FROM menu_items WHERE restaurant_id = ? ORDER BY category, name'
    ).bind(restaurantId).all()
    return c.json({ items: items.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// POST /api/admin/menu - Add menu item
adminRoutes.post('/menu', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const body = await c.req.json()
    const { restaurant_id, name, description, price, category, image_url } = body

    if (!restaurant_id || !name || !price) return c.json({ error: 'Restaurant, name and price required' }, 400)

    const result = await c.env.DB.prepare(
      'INSERT INTO menu_items (restaurant_id, name, description, price, category, image_url) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(restaurant_id, name, description || '', price, category || 'Main', image_url || null).run()

    return c.json({ success: true, id: result.meta.last_row_id }, 201)
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// PUT /api/admin/menu/:id - Update menu item
adminRoutes.put('/menu/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    const body = await c.req.json()
    const { name, description, price, category, image_url, is_available } = body

    await c.env.DB.prepare(
      'UPDATE menu_items SET name=?, description=?, price=?, category=?, image_url=?, is_available=? WHERE id=?'
    ).bind(name, description, price, category, image_url || null, is_available ?? 1, id).run()

    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// DELETE /api/admin/menu/:id - Delete menu item
adminRoutes.delete('/menu/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM menu_items WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// ===== ORDERS =====

// GET /api/admin/orders - All orders
adminRoutes.get('/orders', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const status = c.req.query('status')
    let query = `SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone, r.name as restaurant_name
                 FROM orders o JOIN users u ON o.user_id = u.id JOIN restaurants r ON o.restaurant_id = r.id`
    if (status) query += ` WHERE o.status = '${status}'`
    query += ' ORDER BY o.created_at DESC'

    const orders = await c.env.DB.prepare(query).all()
    return c.json({ orders: orders.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// GET /api/admin/orders/:id - Order details
adminRoutes.get('/orders/:id', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    const order = await c.env.DB.prepare(
      `SELECT o.*, u.name as user_name, u.email, u.phone, r.name as restaurant_name, r.whatsapp_number
       FROM orders o JOIN users u ON o.user_id = u.id JOIN restaurants r ON o.restaurant_id = r.id
       WHERE o.id = ?`
    ).bind(id).first()

    const items = await c.env.DB.prepare('SELECT * FROM order_items WHERE order_id = ?').bind(id).all()

    return c.json({ order, items: items.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// PUT /api/admin/orders/:id/status - Update order status
adminRoutes.put('/orders/:id/status', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    const { status } = await c.req.json()
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled']
    if (!validStatuses.includes(status)) return c.json({ error: 'Invalid status' }, 400)

    await c.env.DB.prepare(
      'UPDATE orders SET status = ?, updated_at = datetime("now") WHERE id = ?'
    ).bind(status, id).run()

    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// ===== USERS =====

// GET /api/admin/users - All users
adminRoutes.get('/users', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const users = await c.env.DB.prepare(
      'SELECT id, name, email, phone, matric_number, role, hostel, is_blocked, created_at FROM users ORDER BY created_at DESC'
    ).all()
    return c.json({ users: users.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// PUT /api/admin/users/:id/block - Block/unblock user
adminRoutes.put('/users/:id/block', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const id = c.req.param('id')
    const { is_blocked } = await c.req.json()
    await c.env.DB.prepare('UPDATE users SET is_blocked = ? WHERE id = ?').bind(is_blocked ? 1 : 0, id).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// GET /api/admin/stats - Dashboard statistics
adminRoutes.get('/stats', async (c) => {
  const admin = await requireAdmin(c)
  if (!admin) return c.json({ error: 'Admin access required' }, 403)
  try {
    const totalOrders = await c.env.DB.prepare('SELECT COUNT(*) as count FROM orders').first() as any
    const pendingOrders = await c.env.DB.prepare("SELECT COUNT(*) as count FROM orders WHERE status = 'pending'").first() as any
    const totalRevenue = await c.env.DB.prepare("SELECT SUM(total_amount) as total FROM orders WHERE status != 'cancelled'").first() as any
    const totalUsers = await c.env.DB.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'student'").first() as any
    const totalRestaurants = await c.env.DB.prepare('SELECT COUNT(*) as count FROM restaurants').first() as any
    const recentOrders = await c.env.DB.prepare(
      `SELECT o.id, o.total_amount, o.status, o.created_at, u.name as user_name, r.name as restaurant_name
       FROM orders o JOIN users u ON o.user_id = u.id JOIN restaurants r ON o.restaurant_id = r.id
       ORDER BY o.created_at DESC LIMIT 5`
    ).all()

    return c.json({
      stats: {
        total_orders: totalOrders?.count || 0,
        pending_orders: pendingOrders?.count || 0,
        total_revenue: totalRevenue?.total || 0,
        total_users: totalUsers?.count || 0,
        total_restaurants: totalRestaurants?.count || 0,
      },
      recent_orders: recentOrders.results
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})
