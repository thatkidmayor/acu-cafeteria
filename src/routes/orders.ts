import { Hono } from 'hono'
import type { Bindings } from '../index'
import { validateSession } from './auth'

export const orderRoutes = new Hono<{ Bindings: Bindings }>()

// POST /api/orders - Create new order
orderRoutes.post('/', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    const user = await validateSession(token || '', c.env.DB)
    if (!user) return c.json({ error: 'Please login to place an order' }, 401)

    const body = await c.req.json()
    const { restaurant_id, items, delivery_location, notes } = body

    if (!restaurant_id || !items || !Array.isArray(items) || items.length === 0) {
      return c.json({ error: 'Restaurant and items are required' }, 400)
    }

    // Calculate total
    let totalAmount = 0
    const enrichedItems: any[] = []

    for (const item of items) {
      const menuItem = await c.env.DB.prepare(
        'SELECT id, name, price, is_available FROM menu_items WHERE id = ? AND restaurant_id = ?'
      ).bind(item.menu_item_id, restaurant_id).first() as any

      if (!menuItem) return c.json({ error: `Menu item ${item.menu_item_id} not found` }, 400)
      if (!menuItem.is_available) return c.json({ error: `${menuItem.name} is currently unavailable` }, 400)

      const subtotal = menuItem.price * item.quantity
      totalAmount += subtotal
      enrichedItems.push({
        menu_item_id: menuItem.id,
        menu_item_name: menuItem.name,
        quantity: item.quantity,
        unit_price: menuItem.price,
        subtotal
      })
    }

    // Create order
    const orderResult = await c.env.DB.prepare(
      'INSERT INTO orders (user_id, restaurant_id, total_amount, status, delivery_location, notes) VALUES (?, ?, ?, "pending", ?, ?)'
    ).bind(user.id, restaurant_id, totalAmount, delivery_location || '', notes || '').run()

    const orderId = orderResult.meta.last_row_id

    // Insert order items
    for (const item of enrichedItems) {
      await c.env.DB.prepare(
        'INSERT INTO order_items (order_id, menu_item_id, menu_item_name, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(orderId, item.menu_item_id, item.menu_item_name, item.quantity, item.unit_price, item.subtotal).run()
    }

    // Get restaurant whatsapp
    const restaurant = await c.env.DB.prepare('SELECT * FROM restaurants WHERE id = ?').bind(restaurant_id).first() as any

    return c.json({
      success: true,
      order_id: orderId,
      total_amount: totalAmount,
      restaurant_whatsapp: restaurant?.whatsapp_number,
      account_number: restaurant?.account_number,
      account_name: restaurant?.account_name,
      bank_name: restaurant?.bank_name,
      message: 'Order placed successfully'
    }, 201)
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// GET /api/orders - Get user's orders
orderRoutes.get('/', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    const user = await validateSession(token || '', c.env.DB)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const orders = await c.env.DB.prepare(
      `SELECT o.*, r.name as restaurant_name, r.image_url as restaurant_image
       FROM orders o
       JOIN restaurants r ON o.restaurant_id = r.id
       WHERE o.user_id = ?
       ORDER BY o.created_at DESC`
    ).bind(user.id).all()

    return c.json({ orders: orders.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// GET /api/orders/:id - Get specific order with items
orderRoutes.get('/:id', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    const user = await validateSession(token || '', c.env.DB)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const orderId = c.req.param('id')
    const order = await c.env.DB.prepare(
      `SELECT o.*, r.name as restaurant_name, r.whatsapp_number, r.account_number, r.account_name, r.bank_name, r.image_url as restaurant_image
       FROM orders o JOIN restaurants r ON o.restaurant_id = r.id
       WHERE o.id = ? AND (o.user_id = ? OR ? = 'admin')`
    ).bind(orderId, user.id, user.role).first() as any

    if (!order) return c.json({ error: 'Order not found' }, 404)

    const items = await c.env.DB.prepare(
      'SELECT oi.*, mi.image_url FROM order_items oi LEFT JOIN menu_items mi ON oi.menu_item_id = mi.id WHERE oi.order_id = ?'
    ).bind(orderId).all()

    return c.json({ order, items: items.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// PUT /api/orders/:id/receipt - Upload payment receipt URL
orderRoutes.put('/:id/receipt', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    const user = await validateSession(token || '', c.env.DB)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const orderId = c.req.param('id')
    const { receipt_url } = await c.req.json()

    if (!receipt_url) return c.json({ error: 'Receipt URL required' }, 400)

    await c.env.DB.prepare(
      'UPDATE orders SET receipt_image_url = ?, updated_at = datetime("now") WHERE id = ? AND user_id = ?'
    ).bind(receipt_url, orderId, user.id).run()

    return c.json({ success: true, message: 'Receipt uploaded successfully' })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})
