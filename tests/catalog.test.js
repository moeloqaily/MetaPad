import test from 'node:test'
import assert from 'node:assert/strict'
import {
  EGYPT_PHONE_RE,
  M_PENCIL_PRICE,
  STORAGE_PRICES,
  computeStats,
  nextOrderId,
  normalizePhone,
  priceItemAuthoritatively,
} from '../shared/catalog.js'

test('normalizePhone strips spaces, dashes, and +20 prefix', () => {
  assert.equal(normalizePhone('+20 106-203-7805'), '01062037805')
  assert.equal(normalizePhone('201123456789'), '01123456789')
  assert.equal(normalizePhone('01234567890'), '01234567890')
})

test('EGYPT_PHONE_RE accepts valid Egyptian mobile numbers and rejects invalid ones', () => {
  assert.equal(EGYPT_PHONE_RE.test('01062037805'), true)
  assert.equal(EGYPT_PHONE_RE.test('01112345678'), true)
  assert.equal(EGYPT_PHONE_RE.test('01212345678'), true)
  assert.equal(EGYPT_PHONE_RE.test('01512345678'), true)
  assert.equal(EGYPT_PHONE_RE.test('01912345678'), false)
  assert.equal(EGYPT_PHONE_RE.test('010123456'), false)
})

test('priceItemAuthoritatively ignores tampered client totals and clamps quantity', () => {
  const priced = priceItemAuthoritatively({
    storageId: '512',
    colorName: 'أسود أوبسيديان',
    includePencil: true,
    quantity: 99,
    unitPrice: 1,
    total: 1,
  })
  const expectedUnit = STORAGE_PRICES['512'].price + M_PENCIL_PRICE
  assert.equal(priced.quantity, 10)
  assert.equal(priced.unitPrice, expectedUnit)
  assert.equal(priced.total, expectedUnit * 10)
  assert.equal(priced.colorName, 'أسود أوبسيديان')
})

test('computeStats excludes cancelled orders from revenue', () => {
  const stats = computeStats([
    { status: 'pending', total: 54999 },
    { status: 'delivered', total: 61999 },
    { status: 'cancelled', total: 99999 },
  ])
  assert.equal(stats.totalOrders, 3)
  assert.equal(stats.totalRevenue, 54999 + 61999)
  assert.equal(stats.pendingCount, 1)
  assert.equal(stats.deliveredCount, 1)
  assert.equal(stats.cancelledCount, 1)
})

test('nextOrderId increments monotonically above existing max', () => {
  assert.equal(nextOrderId([]), 'ORD-1001')
  assert.equal(nextOrderId([{ id: 'ORD-1005' }, { id: 'ORD-1002' }]), 'ORD-1006')
})
