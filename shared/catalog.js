// Single source of truth for catalog pricing, validation, and order stats.
// Shared across the Vite frontend, local Node server, and Vercel serverless API.

export const STORAGE_PRICES = {
  '256': { label: '256 جيجابايت', price: 54999 },
  '512': { label: '512 جيجابايت', price: 61999 },
}

export const M_PENCIL_PRICE = 5499
export const VALID_COLORS = new Set(['ذهبي بريميوم', 'أسود أوبسيديان'])
export const VALID_PAYMENT_METHODS = ['كاش', 'تقسيط 12 شهر', 'تقسيط 24 شهر']
export const VALID_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']
export const EGYPT_PHONE_RE = /^01[0125]\d{8}$/

export function normalizePhone(raw) {
  return String(raw || '').replace(/[\s\-()]/g, '').replace(/^\+?20/, '0')
}

export function priceItemAuthoritatively(item) {
  const storageId = String(item?.storageId || '').trim()
  let storageEntry = STORAGE_PRICES[storageId]
  if (!storageEntry) {
    const label = String(item?.storageLabel || '')
    storageEntry = label.includes('512') ? STORAGE_PRICES['512'] : STORAGE_PRICES['256']
  }

  const rawColor = String(item?.colorName || '').trim()
  const colorName = VALID_COLORS.has(rawColor) ? rawColor : 'ذهبي بريميوم'

  const includePencil = Boolean(item?.includePencil)
  const quantity = Math.min(10, Math.max(1, Math.floor(Number(item?.quantity) || 1)))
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

export function computeStats(orders = []) {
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

export function nextOrderId(orders = []) {
  const maxNum = orders.reduce((max, order) => {
    const num = Number(String(order?.id || '').replace(/\D/g, ''))
    return Number.isFinite(num) && num > max ? num : max
  }, 1000)
  return `ORD-${maxNum + 1}`
}
