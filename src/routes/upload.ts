import { Hono } from 'hono'
import type { Bindings } from '../index'
import { validateSession } from './auth'

export const uploadRoutes = new Hono<{ Bindings: Bindings }>()

// POST /api/upload/image - Store base64 image as data URL in DB
// Since we can't use filesystem, images are stored as base64 data URIs
// For large images, clients should use external image hosting (e.g. imgbb, cloudinary)
// This endpoint accepts a URL (from external host) and returns it back
uploadRoutes.post('/receipt', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    const user = await validateSession(token || '', c.env.DB)
    if (!user) return c.json({ error: 'Unauthorized' }, 401)

    const body = await c.req.json()
    const { image_data, order_id } = body

    if (!image_data) return c.json({ error: 'Image data required' }, 400)

    // Store the data URL directly
    if (order_id) {
      await c.env.DB.prepare(
        'UPDATE orders SET receipt_image_url = ?, updated_at = datetime("now") WHERE id = ? AND user_id = ?'
      ).bind(image_data, order_id, user.id).run()
    }

    return c.json({ success: true, url: image_data })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// POST /api/upload/food-image - Admin upload food/restaurant image
uploadRoutes.post('/food-image', async (c) => {
  try {
    const token = c.req.header('Authorization')?.replace('Bearer ', '')
    const user = await validateSession(token || '', c.env.DB)
    if (!user || user.role !== 'admin') return c.json({ error: 'Admin access required' }, 403)

    const body = await c.req.json()
    const { image_data, type, item_id } = body

    if (!image_data) return c.json({ error: 'Image data required' }, 400)

    // Update the record with the image
    if (type === 'restaurant' && item_id) {
      await c.env.DB.prepare('UPDATE restaurants SET image_url = ? WHERE id = ?').bind(image_data, item_id).run()
    } else if (type === 'menu_item' && item_id) {
      await c.env.DB.prepare('UPDATE menu_items SET image_url = ? WHERE id = ?').bind(image_data, item_id).run()
    }

    return c.json({ success: true, url: image_data })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})
