import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DATA_FILE = path.join(__dirname, 'orders.json')
const PORT = Number(process.env.PORT) || 4000

const ADMIN_USER = process.env.ADMIN_USER || '3qaily'
const ADMIN_PASS_PLAIN = process.env.ADMIN_PASS || '3qaily'
const PASS_SALT = crypto.randomBytes(16).toString('hex')
const ADMIN_PASS_HASH = crypto.scryptSync(ADMIN_PASS_PLAIN, PASS_SALT, 64)

// Authoritative server-side catalog pricing (never trust client totals)
const STORAGE_PRICES = {
  '256': { label: '256 جيجابايت', price: 54999 },
  '512': { label: '512 جيجابايت', price: 61999 },
}
const M_PENCIL_PRICE = 5499
const VALID_COLORS = new Set(['ذهبي بريميوم', 'أسود أوبسيديان'])
const VALID_PAYMENT_METHODS = ['كاش', 'تقسيط 12 شهر', 'تقسيط 24 شهر']
const VALID_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
const EGYPT_PHONE_RE = /^01[0125]\d{8}$/

const sessions = new Map() // token -> expiry timestamp
const SESSION_TTL_MS = 24 * 60 * 60 * 1000
const loginAttempts = new Map() // ip -> { count, resetAt }

function isRateLimited(ip) {
  const now = Date.now()
  const entry = loginAttempts.get(ip)
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 60_000 })
    return false
  }
  entry.count += 1
  return entry.count > 8
}

function verifyCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return false
  if (username !== ADMIN_USER) return false
  const derived = crypto.scryptSync(password, PASS_SALT, 64)
  return crypto.timingSafeEqual(derived, ADMIN_PASS_HASH)
}

function getBearerToken(req) {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) return null
  return header.slice(7).trim()
}

function isAuthenticated(req) {
  const token = getBearerToken(req)
  if (!token) return false
  const exp = sessions.get(token)
  if (!exp) return false
  if (Date.now() > exp) {
    sessions.delete(token)
    return false
  }
  return true
}

function normalizePhone(raw) {
  return String(raw || '').replace(/[\s\-()]/g, '').replace(/^\+?20/, '0')
}

function priceItemAuthoritatively(item) {
  const storageId = String(item.storageId || '').trim()
  let storageEntry = STORAGE_PRICES[storageId]
  if (!storageEntry) {
    const label = String(item.storageLabel || '')
    storageEntry = label.includes('512') ? STORAGE_PRICES['512'] : STORAGE_PRICES['256']
  }

  const colorName = VALID_COLORS.has(String(item.colorName || '').trim())
    ? String(item.colorName).trim()
    : 'ذهبي بريميوم'

  const includePencil = Boolean(item.includePencil)
  const quantity = Math.min(10, Math.max(1, Math.floor(Number(item.quantity) || 1)))
  const unitPrice = storageEntry.price + (includePencil ? M_PENCIL_PRICE : 0)

  return {
    colorName,
    storageLabel: storageEntry.label,
    includePencil,
    quantity,
    unitPrice,
    total: unitPrice * quantity,
  }
}

function readOrders() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      fs.writeFileSync(DATA_FILE, '[]', 'utf8')
      return []
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeOrders(orders) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(orders, null, 2), 'utf8')
}

function computeStats(orders) {
  return orders.reduce(
    (acc, order) => {
      acc.totalOrders += 1
      if (order.status !== 'cancelled') {
        acc.totalRevenue += Number(order.total) || 0
      }
      if (order.status === 'pending') acc.pendingCount += 1
      if (order.status === 'confirmed') acc.confirmedCount += 1
      if (order.status === 'shipped') acc.shippedCount += 1
      if (order.status === 'delivered') acc.deliveredCount += 1
      if (order.status === 'cancelled') acc.cancelledCount += 1
      return acc
    },
    {
      totalOrders: 0,
      totalRevenue: 0,
      pendingCount: 0,
      confirmedCount: 0,
      shippedCount: 0,
      deliveredCount: 0,
      cancelledCount: 0,
    }
  )
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
  })
  res.end(JSON.stringify(data))
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
      if (body.length > 1_000_000) {
        reject(new Error('Payload too large'))
        req.destroy()
      }
    })
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {})
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function nextOrderId(orders) {
  const maxNum = orders.reduce((max, order) => {
    const num = Number(String(order.id).replace(/\D/g, ''))
    return Number.isFinite(num) && num > max ? num : max
  }, 1000)
  return `ORD-${maxNum + 1}`
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`)
  const pathname = url.pathname

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    })
    return res.end()
  }

  if (pathname === '/api/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true })
  }

  // Auth endpoints
  if (pathname === '/api/auth/login' && req.method === 'POST') {
    const ip = req.socket.remoteAddress || 'unknown'
    if (isRateLimited(ip)) {
      return sendJson(res, 429, {
        error: 'محاولات كثيرة جداً. انتظر دقيقة ثم حاول مرة أخرى.',
      })
    }

    try {
      const payload = await parseBody(req)
      const username = String(payload.username || '').trim()
      const password = String(payload.password || '')

      if (!verifyCredentials(username, password)) {
        return sendJson(res, 401, {
          error: 'اسم المستخدم أو كلمة المرور غير صحيحة.',
        })
      }

      loginAttempts.delete(ip)
      const token = crypto.randomBytes(32).toString('hex')
      sessions.set(token, Date.now() + SESSION_TTL_MS)
      return sendJson(res, 200, { token, username })
    } catch {
      return sendJson(res, 400, { error: 'تعذر معالجة طلب تسجيل الدخول.' })
    }
  }

  if (pathname === '/api/auth/logout' && req.method === 'POST') {
    const token = getBearerToken(req)
    if (token) sessions.delete(token)
    return sendJson(res, 200, { ok: true })
  }

  if (pathname === '/api/auth/me' && req.method === 'GET') {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'غير مصرح.' })
    }
    return sendJson(res, 200, { ok: true, username: ADMIN_USER })
  }

  // Public storefront order creation
  if (pathname === '/api/orders' && req.method === 'POST') {
    try {
      const payload = await parseBody(req)
      const customerName = String(payload.customerName || '').trim()
      const phone = normalizePhone(payload.phone)
      const city = String(payload.city || 'القاهرة').trim().slice(0, 60)
      const address = String(payload.address || '').trim().slice(0, 240)
      const notes = String(payload.notes || '').trim().slice(0, 300)
      const paymentMethod = VALID_PAYMENT_METHODS.includes(String(payload.paymentMethod || '').trim())
        ? String(payload.paymentMethod).trim()
        : 'كاش'
      const rawItems = Array.isArray(payload.items) ? payload.items : []

      if (customerName.length < 3) {
        return sendJson(res, 400, { error: 'يرجى إدخال الاسم الكامل (3 أحرف على الأقل).' })
      }
      if (!EGYPT_PHONE_RE.test(phone)) {
        return sendJson(res, 400, {
          error: 'يرجى إدخال رقم هاتف مصري صحيح مكون من 11 رقماً (يبدأ بـ 010 أو 011 أو 012 أو 015).',
        })
      }
      if (rawItems.length === 0) {
        return sendJson(res, 400, { error: 'يرجى إضافة منتج واحد على الأقل إلى السلة.' })
      }

      const items = rawItems.slice(0, 20).map(priceItemAuthoritatively)
      const total = items.reduce((sum, item) => sum + item.total, 0)

      const orders = readOrders()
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
      return sendJson(res, 201, { order: newOrder })
    } catch {
      return sendJson(res, 400, { error: 'تعذر قراءة بيانات الطلب.' })
    }
  }

  // Protected admin order endpoints
  if (pathname === '/api/orders' && req.method === 'GET') {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'يجب تسجيل الدخول أولاً.' })
    }
    const orders = readOrders().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    return sendJson(res, 200, { orders, stats: computeStats(orders) })
  }

  const queryOrderId =
    pathname === '/api/orders' ? String(url.searchParams.get('id') || '').trim() : ''
  const orderIdMatch = pathname.match(/^\/api\/orders\/([^/]+)$/)
  if (orderIdMatch || (queryOrderId && (req.method === 'PATCH' || req.method === 'DELETE'))) {
    if (!isAuthenticated(req)) {
      return sendJson(res, 401, { error: 'يجب تسجيل الدخول أولاً.' })
    }
    const orderId = orderIdMatch
      ? decodeURIComponent(orderIdMatch[1])
      : decodeURIComponent(queryOrderId)

    if (req.method === 'PATCH') {
      try {
        const payload = await parseBody(req)
        const orders = readOrders()
        const index = orders.findIndex((o) => o.id === orderId)
        if (index === -1) {
          return sendJson(res, 404, { error: 'الطلب غير موجود.' })
        }

        const updated = { ...orders[index] }
        let hasChange = false

        if (payload.status !== undefined) {
          if (!VALID_STATUSES.includes(payload.status)) {
            return sendJson(res, 400, { error: 'حالة الطلب غير صالحة.' })
          }
          updated.status = payload.status
          hasChange = true
        }

        if (payload.adminNote !== undefined) {
          updated.adminNote = String(payload.adminNote || '').trim().slice(0, 500)
          hasChange = true
        }

        if (!hasChange) {
          return sendJson(res, 400, { error: 'لا توجد بيانات للتحديث.' })
        }

        orders[index] = updated
        writeOrders(orders)
        return sendJson(res, 200, {
          order: updated,
          stats: computeStats(orders),
        })
      } catch {
        return sendJson(res, 400, { error: 'تعذر تحديث بيانات الطلب.' })
      }
    }

    if (req.method === 'DELETE') {
      const orders = readOrders()
      const filtered = orders.filter((o) => o.id !== orderId)
      if (filtered.length === orders.length) {
        return sendJson(res, 404, { error: 'الطلب غير موجود.' })
      }
      writeOrders(filtered)
      return sendJson(res, 200, { deletedId: orderId, stats: computeStats(filtered) })
    }
  }

  return sendJson(res, 404, { error: 'المسار غير موجود.' })
})

server.listen(PORT, () => {
  console.log(`Orders API server running at http://localhost:${PORT}`)
})
