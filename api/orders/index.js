import {
  EGYPT_PHONE_RE,
  VALID_PAYMENT_METHODS,
  computeStats,
  nextOrderId,
  normalizePhone,
  priceItemAuthoritatively,
  readOrders,
  setCors,
  verifyRequestAuth,
  writeOrders,
} from '../_lib/store.js'

export default function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(204).end()

  if (req.method === 'GET') {
    if (!verifyRequestAuth(req)) {
      return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' })
    }
    const orders = [...readOrders()].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    return res.status(200).json({ orders, stats: computeStats(orders) })
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
    const customerName = String(body.customerName || '').trim()
    const phone = normalizePhone(body.phone)
    const city = String(body.city || 'القاهرة').trim().slice(0, 60)
    const address = String(body.address || '').trim().slice(0, 240)
    const notes = String(body.notes || '').trim().slice(0, 300)
    const paymentMethod = VALID_PAYMENT_METHODS.includes(String(body.paymentMethod || '').trim())
      ? String(body.paymentMethod).trim()
      : 'كاش'
    const rawItems = Array.isArray(body.items) ? body.items : []

    if (customerName.length < 3) {
      return res.status(400).json({ error: 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).' })
    }
    if (!EGYPT_PHONE_RE.test(phone)) {
      return res.status(400).json({
        error: 'يرجى إدخال رقم هاتف مصري صحيح مكون من 11 رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015).',
      })
    }
    if (rawItems.length === 0) {
      return res.status(400).json({ error: 'يرجى إضافة منتج واحد على الأقل إلى السلة.' })
    }

    const items = rawItems.slice(0, 20).map(priceItemAuthoritatively)
    const total = items.reduce((sum, item) => sum + item.total, 0)

    const orders = [...readOrders()]
    const newOrder = {
      id: nextOrderId(orders),
      customerName,
      phone,
      city,
      address,
      notes,
      paymentMethod,
      items,
      total,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }

    orders.unshift(newOrder)
    writeOrders(orders)
    return res.status(201).json({ order: newOrder })
  }

  return res.status(405).json({ error: 'Method not allowed' })
}
