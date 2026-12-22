import { Check, Copy, MessageCircle, Printer, X } from 'lucide-react'
import { formatEGP } from '../../data/product'
import { printShippingInvoice } from '../../utils/printInvoice'
import { STATUS_META, customerWhatsAppUrl } from './constants'

export default function OrderDetailDrawer({
  order,
  noteDraft,
  savingNote,
  noteSaved,
  copiedPhone,
  updatingId,
  onClose,
  onCopyPhone,
  onNoteChange,
  onSaveNote,
  onPatchOrder,
}) {
  if (!order) return null

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <span className="section-kicker" style={{ marginBottom: 0 }}>
              تفاصيل الطلب
            </span>
            <h3>{order.id}</h3>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="إغلاق التفاصيل"
          >
            <X size={17} />
          </button>
        </div>

        <div className="detail-group">
          <div className="detail-row">
            <span>العميل</span>
            <strong>{order.customerName}</strong>
          </div>
          <div className="detail-row">
            <span>طريقة الدفع</span>
            <strong>{order.paymentMethod || 'كاش'}</strong>
          </div>
          <div className="detail-row">
            <span>الهاتف</span>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <strong dir="ltr">{order.phone}</strong>
              <button
                type="button"
                className="copy-mini-btn"
                onClick={() => onCopyPhone(order.phone)}
                aria-label="نسخ رقم الهاتف"
              >
                {copiedPhone ? <Check size={13} /> : <Copy size={13} />}
              </button>
            </div>
          </div>
          <div className="detail-row">
            <span>المحافظة</span>
            <strong>{order.city}</strong>
          </div>
          {order.address && (
            <div className="detail-row">
              <span>العنوان</span>
              <strong>{order.address}</strong>
            </div>
          )}
          {order.notes && (
            <div className="detail-row">
              <span>ملاحظات العميل</span>
              <strong>{order.notes}</strong>
            </div>
          )}
        </div>

        <div className="detail-group">
          <h4 style={{ marginBottom: '0.65rem' }}>المنتجات المطلوبة</h4>
          {order.items.map((item, i) => (
            <div className="cart-item" key={`${order.id}-${i}`}>
              <div>
                <strong dir="ltr" style={{ textAlign: 'right' }}>
                  HUAWEI MatePad Pro 13.2&quot; {item.quantity > 1 ? `(×${item.quantity})` : ''}
                </strong>
                <p>
                  {item.colorName} • {item.storageLabel}
                  {item.includePencil ? ' + قلم M-Pencil' : ''}
                </p>
              </div>
              <strong>{formatEGP(item.total)}</strong>
            </div>
          ))}
          <div className="total-line" style={{ marginTop: '1rem' }}>
            <span>الإجمالي</span>
            <strong style={{ fontSize: '1.3rem' }}>{formatEGP(order.total)}</strong>
          </div>
        </div>

        <div className="detail-group">
          <label
            htmlFor="admin-note"
            style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.45rem' }}
          >
            ملاحظة داخلية للإدارة
          </label>
          <textarea
            id="admin-note"
            className="admin-textarea"
            rows={3}
            placeholder="مثال: تم الاتصال بالعميل وتأكيد موعد التسليم..."
            value={noteDraft}
            onChange={(e) => onNoteChange(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ marginTop: '0.6rem' }}
            onClick={onSaveNote}
            disabled={savingNote}
          >
            {savingNote ? 'جاري الحفظ...' : noteSaved ? 'تم حفظ الملاحظة ✓' : 'حفظ الملاحظة'}
          </button>
        </div>

        <div className="detail-group" style={{ marginTop: 'auto', display: 'grid', gap: '0.8rem' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => printShippingInvoice(order)}
          >
            <Printer size={17} />
            طباعة فاتورة / بوليصة شحن
          </button>

          <a
            href={customerWhatsAppUrl(order)}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
            style={{ width: '100%' }}
          >
            <MessageCircle size={17} />
            مراسلة العميل على واتساب
          </a>

          <div>
            <label
              htmlFor="modal-status"
              style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.45rem' }}
            >
              تحديث حالة الطلب
            </label>
            <select
              id="modal-status"
              className="status-select-full"
              value={order.status}
              disabled={updatingId === order.id}
              onChange={(e) => onPatchOrder(order.id, { status: e.target.value })}
            >
              {Object.entries(STATUS_META).map(([key, info]) => (
                <option key={key} value={key}>
                  {info.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  )
}
