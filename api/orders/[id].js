import {
  VALID_STATUSES,
  computeStats,
  readOrders,
  setCors,
  verifyRequestAuth,
  writeOrders,
} from '../_lib/store.js'

export default function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(204).end()

  if (!verifyRequestAuth(req)) {
    return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' })
  }

  const orderId = decodeURIComponent(String(req.query?.id || ''))
  if (!orderId) {
    return res.status(400).json({ error: 'رقم الطلب مطلوب.' })
  }

  if (req.method === 'PATCH') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const orders = [...readOrders()]
    const index = orders.findIndex((o) => o.id === orderId)
    if (index === -1) {
      return res.status(404).json({ error: 'الطلب غير موجود.' })
    }

    const updated = { ...orders[index] }
    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return res.status(400).json({ error: 'حالة الطلب غير صالحة.' })
      }
      updated.status = body.status
    }
    if (body.adminNote !== undefined) {
      updated.adminNote = String(body.adminNote || '').trim().slice(0, 500)
    }

    orders[index] = updated
    writeOrders(orders)
    return res.status(200).json({ order: orders[index], stats: computeStats(orders) })
  }

  if (req.method === 'DELETE') {
    const orders = [...readOrders()]
    const filtered = orders.filter((o) => o.id !== orderId)
    if (filtered.length === orders.length) {
      return res.status(404).json({ error: 'الطلب غير موجود.' })
    }
    writeOrders(filtered)
    return res.status(200).json({ deletedId: orderId, stats: computeStats(filtered) })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
