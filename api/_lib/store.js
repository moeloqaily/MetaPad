import crypto from 'node:crypto'
import fs from 'node:fs'
import {
  EGYPT_PHONE_RE,
  M_PENCIL_PRICE,
  STORAGE_PRICES,
  VALID_COLORS,
  VALID_PAYMENT_METHODS,
  VALID_STATUSES,
  computeStats,
  nextOrderId,
  normalizePhone,
  priceItemAuthoritatively,
} from '../../shared/catalog.js'

export {
  EGYPT_PHONE_RE,
  M_PENCIL_PRICE,
  STORAGE_PRICES,
  VALID_COLORS,
  VALID_PAYMENT_METHODS,
  VALID_STATUSES,
  computeStats,
  nextOrderId,
  normalizePhone,
  priceItemAuthoritatively,
}

const TMP_FILE = '/tmp/matepad_orders.json'

const DEFAULT_CRED = '3qaily'
const ADMIN_USER = process.env.ADMIN_USER || DEFAULT_CRED
const ADMIN_PASS = process.env.ADMIN_PASS || DEFAULT_CRED
const USING_DEFAULT_CREDS = !process.env.ADMIN_USER || !process.env.ADMIN_PASS || !process.env.TOKEN_SECRET

if (USING_DEFAULT_CREDS && process.env.VERCEL_ENV === 'production') {
  console.warn(
    '[SECURITY] Default admin credentials or TOKEN_SECRET are active in production. Set ADMIN_USER, ADMIN_PASS, and TOKEN_SECRET in Vercel Environment Variables.'
  )
}

const TOKEN_SECRET =
  process.env.TOKEN_SECRET ||
  crypto.createHash('sha256').update(`${ADMIN_USER}:${ADMIN_PASS}:matepad-aura`).digest('hex')

const SESSION_TTL_MS = 24 * 60 * 60 * 1000
const SEED_ORDERS = []

const ALLOWED_ORIGINS = new Set(
  [
    'https://metapad-eight.vercel.app',
    'http://localhost:5173',
    'http://localhost:4173',
    'http://localhost:4000',
    ...(process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.split(',') : []),
  ]
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean)
)

export function isUsingDefaultCredentials() {
  return USING_DEFAULT_CREDS
}

export function setCors(res, req) {
  const origin = String(req?.headers?.origin || '').trim().replace(/\/+$/, '')
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin)
    res.setHeader('Vary', 'Origin')
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization')
}

export function parseJsonBody(raw) {
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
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
