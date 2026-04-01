import { Hono } from 'hono'
import type { Bindings } from '../index'

export const restaurantRoutes = new Hono<{ Bindings: Bindings }>()

// GET /api/restaurants - List all active restaurants
restaurantRoutes.get('/', async (c) => {
  try {
    const restaurants = await c.env.DB.prepare(
      'SELECT id, name, description, whatsapp_number, account_number, account_name, bank_name, image_url, is_active FROM restaurants WHERE is_active = 1 ORDER BY name ASC'
    ).all()
    return c.json({ restaurants: restaurants.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// GET /api/restaurants/:id - Get single restaurant with menu
restaurantRoutes.get('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const restaurant = await c.env.DB.prepare(
      'SELECT id, name, description, whatsapp_number, account_number, account_name, bank_name, image_url, is_active FROM restaurants WHERE id = ?'
    ).bind(id).first()

    if (!restaurant) return c.json({ error: 'Restaurant not found' }, 404)

    const menuItems = await c.env.DB.prepare(
      'SELECT id, name, description, price, category, image_url, is_available FROM menu_items WHERE restaurant_id = ? ORDER BY category, name'
    ).bind(id).all()

    return c.json({ restaurant, menuItems: menuItems.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})
