import {
  EGYPT_PHONE_RE,
  VALID_PAYMENT_METHODS,
  VALID_STATUSES,
  computeStats,
  nextOrderId,
  normalizePhone,
  priceItemAuthoritatively,
  readOrders,
  setCors,
  verifyRequestAuth,
  writeOrders,
} from '../_lib/store.js'

function parseJsonBody(raw) {
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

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
    const body = parseJsonBody(req.body)
    if (body === null) {
      return res.status(400).json({ error: 'تعذر قراءة بيانات الطلب.' })
    }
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

  // Handle PATCH & DELETE in the same function instance so Vercel /tmp & memory stay consistent
  if (req.method === 'PATCH') {
    if (!verifyRequestAuth(req)) {
      return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' })
    }
    const body = parseJsonBody(req.body)
    if (body === null) {
      return res.status(400).json({ error: 'تعذر قراءة بيانات التحديث.' })
    }
    const orderId = decodeURIComponent(String(req.query?.id || body.id || '')).trim()
    if (!orderId) {
      return res.status(400).json({ error: 'رقم الطلب مطلوب.' })
    }

    const orders = [...readOrders()]
    const index = orders.findIndex((o) => o.id === orderId)
    if (index === -1) {
      return res.status(404).json({ error: 'الطلب غير موجود.' })
    }

    const updated = { ...orders[index] }
    let hasChange = false

    if (body.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return res.status(400).json({ error: 'حالة الطلب غير صالحة.' })
      }
      updated.status = body.status
      hasChange = true
    }

    if (body.adminNote !== undefined) {
      updated.adminNote = String(body.adminNote || '').trim().slice(0, 500)
      hasChange = true
    }

    if (!hasChange) {
      return res.status(400).json({ error: 'لا توجد بيانات للتحديث.' })
    }

    orders[index] = updated
    writeOrders(orders)
    return res.status(200).json({ order: updated, stats: computeStats(orders) })
  }

  if (req.method === 'DELETE') {
    if (!verifyRequestAuth(req)) {
      return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً.' })
    }
    const orderId = decodeURIComponent(String(req.query?.id || '')).trim()
    if (!orderId) {
      return res.status(400).json({ error: 'رقم الطلب مطلوب.' })
    }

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
