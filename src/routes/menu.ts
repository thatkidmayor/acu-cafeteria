import { Hono } from 'hono'
import type { Bindings } from '../index'

export const menuRoutes = new Hono<{ Bindings: Bindings }>()

// GET /api/menu/:restaurantId - Get menu for a restaurant
menuRoutes.get('/:restaurantId', async (c) => {
  try {
    const restaurantId = c.req.param('restaurantId')
    const items = await c.env.DB.prepare(
      'SELECT id, name, description, price, category, image_url, is_available FROM menu_items WHERE restaurant_id = ? ORDER BY category, name'
    ).bind(restaurantId).all()
    return c.json({ items: items.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// GET /api/menu/categories/:restaurantId - Get unique categories
menuRoutes.get('/categories/:restaurantId', async (c) => {
  try {
    const restaurantId = c.req.param('restaurantId')
    const cats = await c.env.DB.prepare(
      'SELECT DISTINCT category FROM menu_items WHERE restaurant_id = ? AND is_available = 1'
    ).bind(restaurantId).all()
    return c.json({ categories: cats.results.map((r: any) => r.category) })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})
