import { useEffect, useState } from 'react'
import { CheckCircle2, MessageCircle, Minus, Plus, Trash2, X } from 'lucide-react'
import { apiUrl } from '../config/api'
import { formatEGP } from '../data/product'

const WHATSAPP_NUMBER = '201062037805'
const EGYPT_PHONE_RE = /^01[0125]\d{8}$/

function normalizePhone(raw) {
  return String(raw || '').replace(/[\s\-()]/g, '').replace(/^\+?20/, '0')
}

function buildWhatsAppUrl(order) {
  const itemsText = order.items
    .map((item, idx) => {
      const qty = item.quantity || 1
      return `${idx + 1}) HUAWEI MatePad Pro 13.2" (${qty}×) - ${item.colorName} - ${item.storageLabel}${item.includePencil ? ' + قلم M-Pencil' : ''} (${formatEGP(item.total)})`
    })
    .join('\n')

  const message = [
    `طلب جديد من متجر MatePad Aura`,
    `رقم الطلب: ${order.id}`,
    `الاسم: ${order.customerName}`,
    `الهاتف: ${order.phone}`,
    `المحافظة: ${order.city}`,
    order.address ? `العنوان: ${order.address}` : '',
    `طريقة الدفع: ${order.paymentMethod || 'كاش'}`,
    `المنتجات:\n${itemsText}`,
    `الإجمالي: ${formatEGP(order.total)}`,
    order.notes ? `ملاحظات: ${order.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n')

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export default function OrderDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [city, setCity] = useState('القاهرة')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('كاش')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [createdOrder, setCreatedOrder] = useState(null)

  // Sync paymentMethod dropdown with the latest selected plan when drawer opens
  useEffect(() => {
    if (isOpen && items.length > 0 && items[0]?.paymentMethod) {
      setPaymentMethod(items[0].paymentMethod)
    }
  }, [isOpen, items])

  // Allow closing drawer with Escape key for keyboard accessibility
  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, submitting, onClose])

  if (!isOpen) return null

  const total = items.reduce((sum, item) => sum + item.total, 0)
  const monthlyPreview =
    paymentMethod === 'تقسيط 12 شهر'
      ? Math.round(total / 12)
      : paymentMethod === 'تقسيط 24 شهر'
        ? Math.round(total / 24)
        : 0

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (items.length === 0) return

    const cleanName = name.trim()
    const cleanPhone = normalizePhone(phone)

    if (cleanName.length < 3) {
      setError('يرجى إدخال الاسم الكامل (3 أحرف على الأقل).')
      return
    }
    if (!EGYPT_PHONE_RE.test(cleanPhone)) {
      setError('يرجى إدخال رقم هاتف مصري صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015).')
      return
    }

    setSubmitting(true)
    setError('')

    try {
      const res = await fetch(apiUrl('/api/orders'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: cleanName,
          phone: cleanPhone,
          city,
          address: address.trim(),
          notes: notes.trim(),
          paymentMethod,
          items,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'تعذر إرسال الطلب.')
      }

      setCreatedOrder(data.order)
      onClearCart()
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'تعذر الاتصال بخادم الطلبات. تأكد من تشغيل npm run server.'
          : err.message
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleResetAndClose = () => {
    if (submitting) return
    setCreatedOrder(null)
    setError('')
    setName('')
    setPhone('')
    setAddress('')
    setNotes('')
    onClose()
  }

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="سلة الطلب"
      onClick={handleResetAndClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <h3>سلة الطلب</h3>
          <button
            type="button"
            className="icon-btn"
            onClick={handleResetAndClose}
            aria-label="إغلاق السلة"
            disabled={submitting}
          >
            <X size={17} />
          </button>
        </div>

        {createdOrder ? (
          <div className="success-box">
            <CheckCircle2 size={36} color="#16a34a" style={{ marginInline: 'auto' }} />
            <h4>تم تسجيل طلبك بنجاح</h4>
            <p className="success-order-id">
              رقم الطلب: {createdOrder.id}
            </p>
            <p className="success-desc">
              طريقة الدفع: <strong>{createdOrder.paymentMethod || 'كاش'}</strong>
              <br />
              سيتواصل معك فريق المبيعات على {createdOrder.phone} لتأكيد التوصيل إلى{' '}
              {createdOrder.city}.
            </p>

            <a
              href={buildWhatsAppUrl(createdOrder)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-whatsapp"
              style={{ width: '100%' }}
            >
              <MessageCircle size={18} />
              إرسال نسخة من الطلب عبر واتساب
            </a>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%' }}
              onClick={handleResetAndClose}
            >
              العودة إلى الصفحة
            </button>
          </div>
        ) : (
          <>
            {items.length === 0 ? (
              <div style={{ textAlign: 'center', marginTop: '2.5rem', display: 'grid', gap: '1rem' }}>
                <p style={{ color: '#52555e' }}>
                  السلة فارغة حالياً. اختر اللون والسعة لإضافة الجهاز.
                </p>
                <a
                  href="#configure"
                  className="btn btn-primary btn-sm"
                  onClick={handleResetAndClose}
                  style={{ marginInline: 'auto' }}
                >
                  تصفّح النسخ المتاحة
                </a>
              </div>
            ) : (
              <div>
                {items.map((item) => {
                  const qty = item.quantity || 1
                  return (
                    <div className="cart-item" key={item.id}>
                      <div style={{ flex: 1 }}>
                        <strong dir="ltr" style={{ textAlign: 'right' }}>HUAWEI MatePad Pro 13.2&quot;</strong>
                        <p>
                          {item.colorName} • {item.storageLabel}
                          {item.includePencil ? ' + قلم M-Pencil' : ''}
                        </p>
                        <div className="qty-row">
                          <div className="qty-stepper">
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, qty - 1)}
                              aria-label="تقليل الكمية"
                            >
                              <Minus size={13} />
                            </button>
                            <span>{qty}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.id, qty + 1)}
                              aria-label="زيادة الكمية"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <strong style={{ fontSize: '0.95rem' }}>
                            {formatEGP(item.total)}
                          </strong>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => onRemoveItem(item.id)}
                        aria-label="حذف المنتج"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}

            {items.length > 0 && (
              <form className="order-form" onSubmit={handleSubmit}>
                <div>
                  <div className="total-line">
                    <span>الإجمالي الكلي</span>
                    <strong style={{ fontSize: '1.35rem' }}>{formatEGP(total)}</strong>
                  </div>
                  {monthlyPreview > 0 && (
                    <div style={{ fontSize: '0.83rem', color: '#52555e' }}>
                      حوالي {formatEGP(monthlyPreview)} شهرياً ({paymentMethod})
                    </div>
                  )}
                </div>

                {error && <div className="form-error">{error}</div>}

                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  aria-label="طريقة الدفع"
                >
                  <option value="كاش">كاش (دفعة واحدة)</option>
                  <option value="تقسيط 12 شهر">تقسيط 12 شهر</option>
                  <option value="تقسيط 24 شهر">تقسيط 24 شهر</option>
                </select>

                <input
                  type="text"
                  autoComplete="name"
                  aria-label="الاسم الكامل"
                  placeholder="الاسم الكامل"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <input
                  type="tel"
                  autoComplete="tel"
                  aria-label="رقم الهاتف"
                  placeholder="رقم الهاتف (010xxxxxxxx)"
                  dir="rtl"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <select value={city} onChange={(e) => setCity(e.target.value)} aria-label="المحافظة">
                  <option value="القاهرة">القاهرة</option>
                  <option value="الجيزة">الجيزة</option>
                  <option value="الإسكندرية">الإسكندرية</option>
                  <option value="الشرقية">الشرقية</option>
                  <option value="الدقهلية">الدقهلية</option>
                  <option value="الإسماعيلية">الإسماعيلية</option>
                  <option value="محافظة أخرى">محافظة أخرى</option>
                </select>
                <input
                  type="text"
                  autoComplete="street-address"
                  aria-label="العنوان بالتفصيل"
                  placeholder="العنوان بالتفصيل (اختياري)"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <input
                  type="text"
                  aria-label="ملاحظات التوصيل"
                  placeholder="ملاحظات التوصيل (اختياري)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={submitting}
                >
                  {submitting ? 'جاري تسجيل الطلب...' : 'تأكيد الطلب'}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  )
}
