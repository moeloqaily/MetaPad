import { useCallback, useEffect, useMemo, useState } from 'react'
import { Download, Eye, LogOut, MessageCircle, RefreshCw, Search, Trash2, X } from 'lucide-react'
import { apiUrl } from '../config/api'
import { formatEGP } from '../data/product'

const STATUS_META = {
  pending: { label: 'قيد المراجعة', className: 'status-pending' },
  confirmed: { label: 'مؤكد', className: 'status-confirmed' },
  shipped: { label: 'قيد الشحن', className: 'status-shipped' },
  delivered: { label: 'تم التسليم', className: 'status-delivered' },
  cancelled: { label: 'ملغي', className: 'status-cancelled' },
}

const FILTER_TABS = [
  { id: 'all', label: 'الكل' },
  { id: 'pending', label: 'قيد المراجعة' },
  { id: 'confirmed', label: 'مؤكد' },
  { id: 'shipped', label: 'قيد الشحن' },
  { id: 'delivered', label: 'تم التسليم' },
  { id: 'cancelled', label: 'ملغي' },
]

function formatDate(iso) {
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

function customerWhatsAppUrl(order) {
  const digits = String(order.phone || '').replace(/\D/g, '')
  const intl = digits.startsWith('0') ? `20${digits.slice(1)}` : digits
  const msg = `أهلاً ${order.customerName}، بخصوص طلبك رقم ${order.id} من متجر MatePad Aura بقيمة ${formatEGP(order.total)} (${order.paymentMethod || 'كاش'}).`
  return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`
}

export default function DashboardView({ token, onLogout, onBackToStore }) {
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingCount: 0,
    deliveredCount: 0,
  })
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(true)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  )

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true)
      try {
        const res = await fetch(apiUrl('/api/orders'), { headers: authHeaders })
        if (res.status === 401) {
          onLogout()
          return
        }
        if (!res.ok) throw new Error('API Error')
        const data = await res.json()
        setOrders(data.orders || [])
        if (data.stats) setStats(data.stats)
        setOnline(true)
      } catch {
        setOnline(false)
      } finally {
        if (!silent) setLoading(false)
      }
    },
    [authHeaders, onLogout]
  )

  useEffect(() => {
    fetchOrders()
    const timer = setInterval(() => fetchOrders(true), 5000)
    return () => clearInterval(timer)
  }, [fetchOrders])

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await fetch(apiUrl('/api/orders/' + encodeURIComponent(orderId)), {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.status === 401) {
        onLogout()
        return
      }
      if (!res.ok) return
      const data = await res.json()
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)))
      if (data.stats) setStats(data.stats)
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(data.order)
      }
    } catch {
      setOnline(false)
    }
  }

  const handleDelete = async (orderId) => {
    if (!window.confirm(`هل أنت متأكد من حذف الطلب ${orderId}؟`)) return
    try {
      const res = await fetch(apiUrl('/api/orders/' + encodeURIComponent(orderId)), {
        method: 'DELETE',
        headers: authHeaders,
      })
      if (res.status === 401) {
        onLogout()
        return
      }
      if (!res.ok) return
      const data = await res.json()
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
      if (data.stats) setStats(data.stats)
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null)
      }
    } catch {
      setOnline(false)
    }
  }

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase()
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false
      if (!q) return true
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.phone.includes(q) ||
        order.city.toLowerCase().includes(q)
      )
    })
  }, [orders, query, statusFilter])

  const handleExportCsv = () => {
    const headers = ['رقم الطلب', 'العميل', 'الهاتف', 'المحافظة', 'طريقة الدفع', 'الإجمالي', 'الحالة', 'التاريخ']
    const rows = filteredOrders.map((o) => [
      o.id,
      o.customerName,
      o.phone,
      o.city,
      o.paymentMethod || 'كاش',
      o.total,
      (STATUS_META[o.status] || STATUS_META.pending).label,
      o.createdAt,
    ])
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'matepad-orders.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <>
      <header className="navbar">
        <div className="container nav-inner">
          <div className="brand">
            <span className="brand-tag">ADMIN</span>
            <span>لوحة إدارة الطلبات</span>
          </div>
          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onBackToStore}
            >
              عرض المتجر
            </button>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={onLogout}
            >
              <LogOut size={15} />
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      <section className="dash-section">
        <div className="container">
          <div className="dash-header">
            <div>
              <span className="section-kicker">MatePad Aura</span>
              <h1>الطلبات الواردة</h1>
            </div>

            <div className="dash-header-actions">
              <span className={`server-pill ${online ? 'online' : 'offline'}`}>
                <span className="dot" />
                {online ? 'الخادم متصل (تحديث تلقائي)' : 'الخادم غير متصل — شغّل npm run server'}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportCsv}
                disabled={filteredOrders.length === 0}
              >
                <Download size={15} />
                تصدير CSV
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => fetchOrders()}
              >
                <RefreshCw size={15} />
                تحديث
              </button>
            </div>
          </div>

          <div className="dash-kpis">
            <div className="kpi-cell">
              <span>إجمالي الطلبات</span>
              <strong>{stats.totalOrders}</strong>
            </div>
            <div className="kpi-cell">
              <span>قيد المراجعة</span>
              <strong>{stats.pendingCount}</strong>
            </div>
            <div className="kpi-cell">
              <span>تم التسليم</span>
              <strong>{stats.deliveredCount}</strong>
            </div>
            <div className="kpi-cell">
              <span>إجمالي الإيرادات (دون الملغي)</span>
              <strong>{formatEGP(stats.totalRevenue)}</strong>
            </div>
          </div>

          <div className="dash-toolbar">
            <div className="filter-tabs" role="tablist">
              {FILTER_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  className={`tab-btn ${statusFilter === tab.id ? 'active' : ''}`}
                  onClick={() => setStatusFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="search-box">
              <Search size={16} />
              <input
                type="search"
                placeholder="ابحث برقم الطلب أو الاسم أو الهاتف..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>رقم الطلب</th>
                  <th>العميل</th>
                  <th>المحافظة</th>
                  <th>النسخة</th>
                  <th>الدفع</th>
                  <th>الإجمالي</th>
                  <th>الحالة</th>
                  <th>التاريخ</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={9} className="table-empty">
                      جاري تحميل الطلبات...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="table-empty">
                      {online
                        ? 'لا توجد طلبات مطابقة للبحث أو الفلتر.'
                        : 'تعذر الوصول إلى خادم الطلبات. شغّل الأمر npm run server في طرفية ثانية.'}
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const firstItem = order.items[0]
                    const meta = STATUS_META[order.status] || STATUS_META.pending
                    return (
                      <tr key={order.id}>
                        <td>
                          <strong className="order-id">{order.id}</strong>
                        </td>
                        <td>
                          <div className="cell-primary">{order.customerName}</div>
                          <div className="cell-secondary" dir="ltr" style={{ textAlign: 'right' }}>
                            {order.phone}
                          </div>
                        </td>
                        <td>{order.city}</td>
                        <td>
                          {firstItem ? (
                            <div>
                              <div className="cell-primary">{firstItem.colorName}</div>
                              <div className="cell-secondary">
                                {firstItem.storageLabel}
                                {firstItem.quantity > 1 ? ` ×${firstItem.quantity}` : ''}
                                {firstItem.includePencil ? ' + قلم' : ''}
                                {order.items.length > 1 ? ` (+${order.items.length - 1})` : ''}
                              </div>
                            </div>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td>
                          <span className="payment-badge">{order.paymentMethod || 'كاش'}</span>
                        </td>
                        <td>
                          <strong>{formatEGP(order.total)}</strong>
                        </td>
                        <td>
                          <select
                            className={`status-select ${meta.className}`}
                            value={order.status}
                            onChange={(e) => handleStatusChange(order.id, e.target.value)}
                            aria-label={`تغيير حالة الطلب ${order.id}`}
                          >
                            {Object.entries(STATUS_META).map(([key, info]) => (
                              <option key={key} value={key}>
                                {info.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="cell-secondary">{formatDate(order.createdAt)}</td>
                        <td>
                          <div className="row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => setSelectedOrder(order)}
                              aria-label="عرض تفاصيل الطلب"
                            >
                              <Eye size={15} />
                            </button>
                            <button
                              type="button"
                              className="icon-btn danger"
                              onClick={() => handleDelete(order.id)}
                              aria-label="حذف الطلب"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {selectedOrder && (
          <div
            className="drawer-backdrop"
            role="dialog"
            aria-modal="true"
            onClick={() => setSelectedOrder(null)}
          >
            <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
              <div className="drawer-header">
                <div>
                  <span className="section-kicker" style={{ marginBottom: 0 }}>
                    تفاصيل الطلب
                  </span>
                  <h3>{selectedOrder.id}</h3>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setSelectedOrder(null)}
                  aria-label="إغلاق التفاصيل"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="detail-group">
                <div className="detail-row">
                  <span>العميل</span>
                  <strong>{selectedOrder.customerName}</strong>
                </div>
                <div className="detail-row">
                  <span>طريقة الدفع</span>
                  <strong>{selectedOrder.paymentMethod || 'كاش'}</strong>
                </div>
                <div className="detail-row">
                  <span>الهاتف</span>
                  <strong dir="ltr">{selectedOrder.phone}</strong>
                </div>
                <div className="detail-row">
                  <span>المحافظة</span>
                  <strong>{selectedOrder.city}</strong>
                </div>
                {selectedOrder.address && (
                  <div className="detail-row">
                    <span>العنوان</span>
                    <strong>{selectedOrder.address}</strong>
                  </div>
                )}
                {selectedOrder.notes && (
                  <div className="detail-row">
                    <span>ملاحظات</span>
                    <strong>{selectedOrder.notes}</strong>
                  </div>
                )}
              </div>

              <div className="detail-group">
                <h4 style={{ marginBottom: '0.65rem' }}>المنتجات المطلوبة</h4>
                {selectedOrder.items.map((item, i) => (
                  <div className="cart-item" key={`${selectedOrder.id}-${i}`}>
                    <div>
                      <strong>
                        HUAWEI MatePad Pro 13.2" {item.quantity > 1 ? `(×${item.quantity})` : ''}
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
                  <strong style={{ fontSize: '1.3rem' }}>{formatEGP(selectedOrder.total)}</strong>
                </div>
              </div>

              <div className="detail-group" style={{ marginTop: 'auto', display: 'grid', gap: '0.8rem' }}>
                <a
                  href={customerWhatsAppUrl(selectedOrder)}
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
                    style={{ display: 'block', fontSize: '0.88rem', fontWeight: 600, marginBottom: '0.45rem' }}
                  >
                    تحديث حالة الطلب
                  </label>
                  <select
                    id="modal-status"
                    className="status-select-full"
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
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
        )}
      </section>
    </>
  )
}
