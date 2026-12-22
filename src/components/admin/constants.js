import { formatEGP } from '../../data/product'

export const STATUS_META = {
  pending: { label: 'قيد المراجعة', className: 'status-pending', bar: '#d97706' },
  confirmed: { label: 'مؤكد', className: 'status-confirmed', bar: '#2563eb' },
  shipped: { label: 'قيد الشحن', className: 'status-shipped', bar: '#14b8a6' },
  delivered: { label: 'تم التسليم', className: 'status-delivered', bar: '#16a34a' },
  cancelled: { label: 'ملغي', className: 'status-cancelled', bar: '#dc2626' },
}

export const FILTER_TABS = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'قيد المراجعة' },
  { id: 'confirmed', label: 'مؤكد' },
  { id: 'shipped', label: 'قيد الشحن' },
  { id: 'delivered', label: 'تم التسليم' },
  { id: 'cancelled', label: 'ملغي' },
]

export function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString('ar-EG', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function customerWhatsAppUrl(order) {
  const digits = String(order.phone || '').replace(/\D/g, '')
  const intl = digits.startsWith('0') ? `20${digits.slice(1)}` : digits
  const msg = `أهلاً ${order.customerName}، بخصوص طلبك رقم ${order.id} من متجر MatePad Aura بقيمة ${formatEGP(order.total)} (${order.paymentMethod || 'كاش'}).`
  return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`
}
