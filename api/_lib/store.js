import crypto from 'node:crypto'
import fs from 'node:fs'

const TMP_FILE = '/tmp/matepad_orders.json'

const ADMIN_USER = process.env.ADMIN_USER || '3qaily'
const ADMIN_PASS = process.env.ADMIN_PASS || '3qaily'
const TOKEN_SECRET =
  process.env.TOKEN_SECRET ||
  crypto.createHash('sha256').update(`${ADMIN_USER}:${ADMIN_PASS}:matepad-aura`).digest('hex')

const SESSION_TTL_MS = 24 * 60 * 60 * 1000

const STORAGE_PRICES = {
  '256': { label: '256 جيجابايت', price: 54999 },
  '512': { label: '512 جيجابايت', price: 61999 },
}
const M_PENCIL_PRICE = 5499
const VALID_COLORS = new Set(['ذهبي بريميوم', 'أسود أوبسيديان'])
export const VALID_PAYMENT_METHODS = ['كاش', 'تقسيط 12 شهر', 'تقسيط 24 شهر']
export const VALID_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
export const EGYPT_PHONE_RE = /^01[0125]\d{8}$/

const SEED_ORDERS = [
  {
    id: 'ORD-1003',
    customerName: 'سارة عبد الرحمن',
    phone: '01023456789',
    city: 'الإسكندرية',
    address: 'سموحة، شارع فوزي معاذ',
    notes: 'التوصيل بعد الساعة 4 عصراً',
    paymentMethod: 'تقسيط 24 شهر',
    items: [
      {
        colorName: 'ذهبي بريميوم',
        storageLabel: '512 جيجابايت',
        includePencil: true,
        quantity: 1,
        unitPrice: 67498,
        total: 67498,
      },
    ],
    total: 67498,
    status: 'pending',
    createdAt: '2026-12-21T19:40:00.000Z',
  },
  {
    id: 'ORD-1002',
    customerName: 'أحمد محمود علي',
    phone: '01198765432',
    city: 'القاهرة',
    address: 'التجمع الخامس، الحي الثالث',
    notes: '',
    paymentMethod: 'كاش',
    items: [
      {
        colorName: 'أسود أوبسيديان',
        storageLabel: '256 جيجابايت',
        includePencil: false,
        quantity: 1,
        unitPrice: 54999,
        total: 54999,
      },
    ],
    total: 54999,
    status: 'confirmed',
    createdAt: '2026-12-21T14:15:00.000Z',
  },
  {
    id: 'ORD-1001',
    customerName: 'كريم حسن',
    phone: '01234567890',
    city: 'الجيزة',
    address: 'المهندسين، شارع جامعة الدول العربية',
    notes: 'الدفع عند الاستلام',
    paymentMethod: 'كاش',
    items: [
      {
        colorName: 'ذهبي بريميوم',
        storageLabel: '512 جيجابايت',
        includePencil: false,
        quantity: 1,
        unitPrice: 61999,
        total: 61999,
      },
    ],
    total: 61999,
    status: 'delivered',
    createdAt: '2026-12-20T11:20:00.000Z',
  },
]

export function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization')
}

export function verifyCredentials(username, password) {
  if (typeof username !== 'string' || typeof password !== 'string') return false
  const uBuf = Buffer.from(username)
  const expectedU = Buffer.from(ADMIN_USER)
  const pBuf = Buffer.from(password)
  const expectedP = Buffer.from(ADMIN_PASS)
  if (uBuf.length !== expectedU.length || pBuf.length !== expectedP.length) return false
  return (
    crypto.timingSafeEqual(uBuf, expectedU) &&
    crypto.timingSafeEqual(pBuf, expectedP)
  )
}

// Stateless HMAC-SHA256 token so auth survives across Vercel serverless instances
export function createToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ u: username, exp: Date.now() + SESSION_TTL_MS })
  ).toString('base64url')
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url')
  return `${payload}.${sig}`
}

export function verifyRequestAuth(req) {
  const header = req.headers?.authorization || ''
  if (!header.startsWith('Bearer ')) return null
  const token = header.slice(7).trim()
  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [payload, sig] = parts
  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url')

  const sigBuf = Buffer.from(sig)
  const expBuf = Buffer.from(expectedSig)
  if (sigBuf.length !== expBuf.length) return null
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
    if (!parsed.exp || Date.now() > parsed.exp) return null
    return parsed
  } catch {
    return null
  }
}

export function readOrders() {
  try {
    if (fs.existsSync(TMP_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_FILE, 'utf8'))
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // Fallback to global memory store
  }
  if (!Array.isArray(globalThis.__matepadOrders)) {
    globalThis.__matepadOrders = SEED_ORDERS.map((o) => ({ ...o }))
  }
  return globalThis.__matepadOrders
}

export function writeOrders(orders) {
  globalThis.__matepadOrders = orders
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(orders, null, 2), 'utf8')
  } catch {
    // Keep in-memory copy
  }
}

export function normalizePhone(raw) {
  return String(raw || '').replace(/[\s\-()]/g, '').replace(/^\+?20/, '0')
}

export function priceItemAuthoritatively(item) {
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

export function computeStats(orders) {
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

export function nextOrderId(orders) {
  const maxNum = orders.reduce((max, order) => {
    const num = Number(String(order.id).replace(/\D/g, ''))
    return Number.isFinite(num) && num > max ? num : max
  }, 1000)
  return `ORD-${maxNum + 1}`
}
