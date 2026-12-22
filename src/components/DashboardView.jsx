import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart3,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  LogOut,
  MessageCircle,
  Package,
  Printer,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react'
import { apiUrl } from '../config/api'
import { M_PENCIL_PRICE, STORAGE_OPTIONS, formatEGP } from '../data/product'

const STATUS_META = {
  pending: { label: 'قيد المراجعة', className: 'status-pending', bar: '#d97706' },
  confirmed: { label: 'مؤكد', className: 'status-confirmed', bar: '#2563eb' },
  shipped: { label: 'قيد الشحن', className: 'status-shipped', bar: '#14b8a6' },
  delivered: { label: 'تم التسليم', className: 'status-delivered', bar: '#16a34a' },
  cancelled: { label: 'ملغي', className: 'status-cancelled', bar: '#dc2626' },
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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function printShippingInvoice(order) {
  const win = window.open('', '_blank', 'width=820,height=920')
  if (!win) {
    window.alert('يرجى السماح بفتح النوافذ المنبثقة (Pop-ups) لطباعة الفاتورة.')
    return
  }

  const statusLabel = (STATUS_META[order.status] || STATUS_META.pending).label
  const itemsRows = (order.items || [])
    .map((item) => {
      const qty = Number(item.quantity) || 1
      const unitPrice = Number(item.unitPrice) || Math.round((Number(item.total) || 0) / qty)
      return `
        <tr>
          <td>
            <strong dir="ltr">HUAWEI MatePad Pro 13.2&quot;</strong><br />
            <span class="muted">${escapeHtml(item.colorName)} • ${escapeHtml(item.storageLabel)}${item.includePencil ? ' + قلم M-Pencil' : ''}</span>
          </td>
          <td class="center">${qty}</td>
          <td class="num">${escapeHtml(formatEGP(unitPrice))}</td>
          <td class="num"><strong>${escapeHtml(formatEGP(item.total))}</strong></td>
        </tr>
      `
    })
    .join('')

  const paymentMethod = escapeHtml(order.paymentMethod || 'كاش')
  const monthlyNote =
    order.paymentMethod === 'تقسيط 12 شهر'
      ? `القسط الشهري التقديري: ${formatEGP(Math.round(order.total / 12))} / شهر (12 شهراً)`
      : order.paymentMethod === 'تقسيط 24 شهر'
        ? `القسط الشهري التقديري: ${formatEGP(Math.round(order.total / 24))} / شهر (24 شهراً)`
        : 'الدفع كاش عند الاستلام أو عبر التحويل المتفق عليه'

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>بوليصة شحن - ${escapeHtml(order.id)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap"
      rel="stylesheet"
    />
    <style>
      @page { size: A4; margin: 12mm; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body {
        font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif;
        color: #17243a;
        background: #ffffff;
        padding: 20px;
        line-height: 1.55;
      }
      .sheet {
        max-width: 720px;
        margin: 0 auto;
        border: 2px solid #17243a;
        border-radius: 10px;
        padding: 22px;
      }
      .header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 16px;
        padding-bottom: 14px;
        border-bottom: 2px solid #17243a;
        margin-bottom: 16px;
      }
      .brand h1 { font-size: 22px; font-weight: 700; }
      .brand p { font-size: 13px; color: #475467; }
      .meta { text-align: left; font-size: 13px; }
      .order-id { font-size: 18px; font-weight: 700; direction: ltr; display: inline-block; }
      .status {
        display: inline-block;
        margin-top: 4px;
        padding: 2px 10px;
        border: 1px solid #17243a;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
      }
      .grid {
        display: grid;
        grid-template-columns: 1.35fr 0.65fr;
        gap: 12px;
        margin-bottom: 16px;
      }
      .box {
        border: 1.5px solid #17243a;
        border-radius: 8px;
        padding: 12px 14px;
      }
      .box-title {
        font-size: 12px;
        font-weight: 700;
        color: #475467;
        margin-bottom: 6px;
        padding-bottom: 4px;
        border-bottom: 1px dashed #cbd5e1;
      }
      .customer-name { font-size: 17px; font-weight: 700; margin-bottom: 4px; }
      .phone { font-size: 18px; font-weight: 700; direction: ltr; display: inline-block; margin: 2px 0; }
      .row { font-size: 13.5px; margin-top: 4px; }
      table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 16px;
        font-size: 13px;
      }
      th, td {
        border: 1px solid #17243a;
        padding: 9px 10px;
        text-align: right;
        vertical-align: middle;
      }
      th { background: #f1f5f9; font-weight: 700; }
      .center { text-align: center; }
      .num { white-space: nowrap; }
      .muted { font-size: 12px; color: #475467; }
      .summary {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        border: 2px solid #17243a;
        border-radius: 8px;
        padding: 12px 16px;
        background: #f8fafc;
      }
      .total-label { font-size: 13px; color: #475467; }
      .total-value { font-size: 22px; font-weight: 700; }
      .footer {
        margin-top: 14px;
        display: flex;
        justify-content: space-between;
        font-size: 11.5px;
        color: #667085;
      }
      .print-actions {
        max-width: 720px;
        margin: 0 auto 14px;
        display: flex;
        justify-content: flex-end;
        gap: 8px;
      }
      .print-btn {
        background: #2563eb;
        color: #fff;
        border: none;
        border-radius: 8px;
        padding: 9px 18px;
        font-family: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
      }
      @media print {
        body { padding: 0; }
        .print-actions { display: none; }
      }
    </style>
  </head>
  <body>
    <div class="print-actions">
      <button type="button" class="print-btn" onclick="window.print()">طباعة البوليصة</button>
    </div>
    <div class="sheet">
      <div class="header">
        <div class="brand">
          <h1>MatePad Aura</h1>
          <p>بوليصة شحن وفاتورة عميل — جاهزة للصق على الطرد</p>
        </div>
        <div class="meta">
          <div class="order-id">${escapeHtml(order.id)}</div>
          <div>${escapeHtml(formatDate(order.createdAt))}</div>
          <span class="status">${escapeHtml(statusLabel)}</span>
        </div>
      </div>

      <div class="grid">
        <div class="box">
          <div class="box-title">بيانات المستلم (عنوان الشحن)</div>
          <div class="customer-name">${escapeHtml(order.customerName)}</div>
          <div><span class="phone">${escapeHtml(order.phone)}</span></div>
          <div class="row"><strong>المحافظة:</strong> ${escapeHtml(order.city)}</div>
          ${order.address ? `<div class="row"><strong>العنوان:</strong> ${escapeHtml(order.address)}</div>` : ''}
          ${order.notes ? `<div class="row"><strong>ملاحظات العميل:</strong> ${escapeHtml(order.notes)}</div>` : ''}
        </div>
        <div class="box">
          <div class="box-title">بيانات المرسل</div>
          <div class="row"><strong>MatePad Aura</strong></div>
          <div class="row">هاتف المتجر: <bdi dir="ltr">01062037805</bdi></div>
          <div class="row">طريقة الدفع: <strong>${paymentMethod}</strong></div>
          <div class="row muted" style="margin-top:8px;">ضمان رسمي لمدة سنتين • يُرجى فحص الطرد عند الاستلام</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>المنتج والمواصفات</th>
            <th class="center">الكمية</th>
            <th>سعر القطعة</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <div class="summary">
        <div>
          <div class="total-label">طريقة الدفع: <strong>${paymentMethod}</strong></div>
          <div class="muted">${escapeHtml(monthlyNote)}</div>
        </div>
        <div style="text-align:left;">
          <div class="total-label">إجمالي الفاتورة</div>
          <div class="total-value">${escapeHtml(formatEGP(order.total))}</div>
        </div>
      </div>

      <div class="footer">
        <span>شكراً لاختيارك MatePad Aura</span>
        <span>توقيع المستلم: ___________________</span>
      </div>
    </div>
    <script>
      window.addEventListener('load', () => {
        setTimeout(() => window.print(), 250)
      })
    </script>
  </body>
</html>`

  win.document.open()
  win.document.write(html)
  win.document.close()
}

export default function DashboardView({ token, onLogout, onBackToStore }) {
  const [section, setSection] = useState('overview') // overview | orders | catalog
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingCount: 0,
    confirmedCount: 0,
    shippedCount: 0,
    deliveredCount: 0,
    cancelledCount: 0,
  })
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(true)
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [noteDraft, setNoteDraft] = useState('')
  const [savingNote, setSavingNote] = useState(false)
  const [noteSaved, setNoteSaved] = useState(false)
  const [copiedPhone, setCopiedPhone] = useState(false)
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')
  const mutatingRef = useRef(false)
  const selectedOrderId = selectedOrder?.id || ''

  const showSuccess = (msg) => {
    setActionError('')
    setActionSuccess(msg)
    setTimeout(() => {
      setActionSuccess((curr) => (curr === msg ? '' : curr))
    }, 3000)
  }

  const authHeaders = useMemo(
    () => ({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    }),
    [token]
  )

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (silent && mutatingRef.current) return
      if (!silent) setLoading(true)
      try {
        const res = await fetch(apiUrl('/api/orders'), { headers: authHeaders })
        if (res.status === 401) {
          onLogout()
          return
        }
        if (!res.ok) throw new Error('API Error')
        const data = await res.json()
        if (silent && mutatingRef.current) return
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
    const timer = setInterval(() => fetchOrders(true), 8000)
    return () => clearInterval(timer)
  }, [fetchOrders])

  useEffect(() => {
    if (selectedOrderId) {
      const target = orders.find((o) => o.id === selectedOrderId)
      setNoteDraft(target?.adminNote || '')
      setNoteSaved(false)
      setCopiedPhone(false)
    }
    // Reset draft only when switching to a different order, not on status updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOrderId])

  const patchOrder = async (orderId, payload) => {
    mutatingRef.current = true
    setUpdatingId(orderId)
    setActionError('')
    try {
      const res = await fetch(apiUrl('/api/orders?id=' + encodeURIComponent(orderId)), {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({ id: orderId, ...payload }),
      })
      if (res.status === 401) {
        onLogout()
        return null
      }
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(data.error || 'تعذر تحديث بيانات الطلب. حاول مرة أخرى.')
        return null
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)))
      if (data.stats) setStats(data.stats)
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(data.order)
      }
      if (payload.status !== undefined) {
        const nextLabel = (STATUS_META[payload.status] || STATUS_META.pending).label
        showSuccess(`تم تحديث حالة الطلب ${orderId} إلى "${nextLabel}".`)
      }
      return data.order
    } catch {
      setOnline(false)
      setActionError('تعذر الاتصال بالخادم لتحديث الطلب.')
      return null
    } finally {
      setUpdatingId('')
      mutatingRef.current = false
    }
  }

  const handleSaveNote = async () => {
    if (!selectedOrder) return
    setSavingNote(true)
    setNoteSaved(false)
    const updated = await patchOrder(selectedOrder.id, { adminNote: noteDraft })
    setSavingNote(false)
    if (updated) setNoteSaved(true)
  }

  const handleDelete = async (orderId) => {
    if (!window.confirm(`هل أنت متأكد من حذف الطلب ${orderId}؟`)) return
    mutatingRef.current = true
    setUpdatingId(orderId)
    setActionError('')
    try {
      const res = await fetch(apiUrl('/api/orders?id=' + encodeURIComponent(orderId)), {
        method: 'DELETE',
        headers: authHeaders,
      })
      if (res.status === 401) {
        onLogout()
        return
      }
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setActionError(data.error || 'تعذر حذف الطلب.')
        return
      }
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
      if (data.stats) setStats(data.stats)
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(null)
      }
      showSuccess(`تم حذف الطلب ${orderId}.`)
    } catch {
      setOnline(false)
      setActionError('تعذر الاتصال بالخادم لحذف الطلب.')
    } finally {
      setUpdatingId('')
      mutatingRef.current = false
    }
  }

  const handleCopyPhone = (phone) => {
    navigator.clipboard?.writeText(phone).catch(() => {})
    setCopiedPhone(true)
    setTimeout(() => setCopiedPhone(false), 1800)
  }

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'cancelled'),
    [orders]
  )

  const avgOrderValue = activeOrders.length
    ? Math.round(stats.totalRevenue / activeOrders.length)
    : 0

  const analytics = useMemo(() => {
    const cityCounts = {}
    const paymentCounts = { كاش: 0, 'تقسيط 12 شهر': 0, 'تقسيط 24 شهر': 0 }
    const variantCounts = { '256 جيجابايت': 0, '512 جيجابايت': 0, pencil: 0 }

    for (const o of activeOrders) {
      cityCounts[o.city] = (cityCounts[o.city] || 0) + 1
      const pm = o.paymentMethod || 'كاش'
      paymentCounts[pm] = (paymentCounts[pm] || 0) + 1
      for (const item of o.items || []) {
        const q = item.quantity || 1
        if (String(item.storageLabel).includes('512')) {
          variantCounts['512 جيجابايت'] += q
        } else {
          variantCounts['256 جيجابايت'] += q
        }
        if (item.includePencil) variantCounts.pencil += q
      }
    }

    const topCities = Object.entries(cityCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)

    return { topCities, paymentCounts, variantCounts }
  }, [activeOrders])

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
    const headers = [
      'رقم الطلب',
      'العميل',
      'الهاتف',
      'المحافظة',
      'طريقة الدفع',
      'الإجمالي',
      'الحالة',
      'ملاحظة الإدارة',
      'التاريخ',
    ]
    const rows = filteredOrders.map((o) => [
      o.id,
      o.customerName,
      o.phone,
      o.city,
      o.paymentMethod || 'كاش',
      o.total,
      (STATUS_META[o.status] || STATUS_META.pending).label,
      o.adminNote || '',
      o.createdAt,
    ])
    const csv =
      '\uFEFF' +
      [headers, ...rows]
        .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
        .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'matepad-orders.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="brand-tag">ADMIN</span>
          <div>
            <strong>MatePad Aura</strong>
            <small>لوحة الإدارة</small>
          </div>
        </div>

        <nav className="admin-nav" aria-label="أقسام لوحة التحكم">
          <button
            type="button"
            className={`admin-nav-btn ${section === 'overview' ? 'active' : ''}`}
            onClick={() => setSection('overview')}
          >
            <BarChart3 size={18} />
            <span>نظرة عامة</span>
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${section === 'orders' ? 'active' : ''}`}
            onClick={() => setSection('orders')}
          >
            <ShoppingBag size={18} />
            <span>الطلبات</span>
            {stats.pendingCount > 0 && (
              <span className="nav-count">{stats.pendingCount}</span>
            )}
          </button>
          <button
            type="button"
            className={`admin-nav-btn ${section === 'catalog' ? 'active' : ''}`}
            onClick={() => setSection('catalog')}
          >
            <Package size={18} />
            <span>النسخ والأسعار</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <span className={`server-pill ${online ? 'online' : 'offline'}`} style={{ width: '100%', justifyContent: 'center' }}>
            <span className="dot" />
            {online ? 'الخادم متصل' : 'الخادم غير متصل'}
          </span>
          <button
            type="button"
            className="admin-nav-btn subtle"
            onClick={onBackToStore}
          >
            <ExternalLink size={16} />
            <span>عرض المتجر</span>
          </button>
          <button
            type="button"
            className="admin-nav-btn subtle"
            onClick={onLogout}
          >
            <LogOut size={16} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <div className="admin-topbar">
          <div>
            <span className="section-kicker" style={{ marginBottom: 0 }}>
              {section === 'overview'
                ? 'ملخص الأداء'
                : section === 'orders'
                  ? 'إدارة الطلبات الواردة'
                  : 'كتالوج المنتجات'}
            </span>
            <h1>
              {section === 'overview'
                ? 'نظرة عامة على المتجر'
                : section === 'orders'
                  ? 'الطلبات'
                  : 'النسخ والأسعار'}
            </h1>
          </div>

          <div className="dash-header-actions">
            {section === 'orders' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleExportCsv}
                disabled={filteredOrders.length === 0}
              >
                <Download size={15} />
                تصدير CSV
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => fetchOrders()}
            >
              <RefreshCw size={15} />
              تحديث
            </button>
          </div>
        </div>

        {actionError && (
          <div className="form-error" role="alert">
            {actionError}
          </div>
        )}
        {actionSuccess && (
          <div className="form-success" role="status">
            {actionSuccess}
          </div>
        )}

        <div className="admin-kpis">
          <div className="admin-kpi">
            <span>إجمالي الطلبات</span>
            <strong>{stats.totalOrders}</strong>
            <small>{activeOrders.length} طلب نشط</small>
          </div>
          <div className="admin-kpi accent">
            <span>قيد المراجعة</span>
            <strong>{stats.pendingCount}</strong>
            <small>تحتاج تأكيد اتصال</small>
          </div>
          <div className="admin-kpi">
            <span>متوسط قيمة الطلب</span>
            <strong>{formatEGP(avgOrderValue)}</strong>
            <small>{stats.deliveredCount} تم تسليمها</small>
          </div>
          <div className="admin-kpi dark">
            <span>إجمالي الإيرادات</span>
            <strong>{formatEGP(stats.totalRevenue)}</strong>
            <small>باستثناء الطلبات الملغية</small>
          </div>
        </div>

        {section === 'overview' && (
          <div className="overview-grid">
            <div className="panel-card">
              <div className="panel-card-head">
                <h3>توزيع حالات الطلبات</h3>
                <span>{stats.totalOrders} طلب</span>
              </div>
              <div className="bars-list">
                {Object.entries(STATUS_META).map(([key, info]) => {
                  const count = stats[`${key}Count`] || 0
                  const pct = stats.totalOrders
                    ? Math.round((count / stats.totalOrders) * 100)
                    : 0
                  return (
                    <div className="bar-item" key={key}>
                      <div className="bar-label">
                        <span>{info.label}</span>
                        <strong>{count} ({pct}%)</strong>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${pct}%`, background: info.bar }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-card-head">
                <h3>أكثر المحافظات طلباً</h3>
                <span>{analytics.topCities.length} محافظات</span>
              </div>
              {analytics.topCities.length === 0 ? (
                <p className="empty-inline">لا توجد بيانات طلبات بعد لعرضها.</p>
              ) : (
                <div className="bars-list">
                  {analytics.topCities.map(([city, count]) => {
                    const pct = activeOrders.length
                      ? Math.round((count / activeOrders.length) * 100)
                      : 0
                    return (
                      <div className="bar-item" key={city}>
                        <div className="bar-label">
                          <span>{city}</span>
                          <strong>{count} طلب</strong>
                        </div>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${pct}%`, background: '#1d4ed8' }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="panel-card">
              <div className="panel-card-head">
                <h3>طرق الدفع</h3>
                <span>نشط</span>
              </div>
              <div className="mini-stats">
                {Object.entries(analytics.paymentCounts).map(([label, count]) => (
                  <div className="mini-stat-row" key={label}>
                    <span>{label}</span>
                    <strong>{count}</strong>
                  </div>
                ))}
              </div>
            </div>

            <div className="panel-card">
              <div className="panel-card-head">
                <h3>أحدث الطلبات</h3>
                <button
                  type="button"
                  className="text-link-btn"
                  onClick={() => setSection('orders')}
                >
                  عرض الكل
                </button>
              </div>
              {orders.length === 0 ? (
                <p className="empty-inline">لا توجد طلبات واردة حالياً.</p>
              ) : (
                <div className="recent-list">
                  {orders.slice(0, 5).map((order) => {
                    const meta = STATUS_META[order.status] || STATUS_META.pending
                    return (
                      <button
                        type="button"
                        key={order.id}
                        className="recent-row"
                        onClick={() => setSelectedOrder(order)}
                      >
                        <div>
                          <strong>{order.customerName}</strong>
                          <small>{order.id} • {order.city}</small>
                        </div>
                        <div style={{ textAlign: 'left' }}>
                          <strong>{formatEGP(order.total)}</strong>
                          <span className={`tiny-status ${meta.className}`}>
                            {meta.label}
                          </span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {section === 'orders' && (
          <>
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
                          : 'تعذر الوصول إلى خادم الطلبات.'}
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
                            {order.adminNote && (
                              <div className="cell-secondary" style={{ color: '#1d4ed8' }}>
                                يوجد ملاحظة
                              </div>
                            )}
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
                              disabled={updatingId === order.id}
                              onChange={(e) => patchOrder(order.id, { status: e.target.value })}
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
                                className="icon-btn"
                                onClick={() => printShippingInvoice(order)}
                                title="طباعة بوليصة الشحن والفاتورة"
                                aria-label="طباعة بوليصة الشحن والفاتورة"
                              >
                                <Printer size={15} />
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
          </>
        )}

        {section === 'catalog' && (
          <div className="catalog-grid">
            {STORAGE_OPTIONS.map((opt) => (
              <div className="panel-card" key={opt.id}>
                <div className="panel-card-head">
                  <h3>HUAWEI MatePad Pro 13.2"</h3>
                  <span className="payment-badge">{opt.label}</span>
                </div>
                <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  {opt.ram} • {opt.note}
                </p>
                <div className="mini-stat-row">
                  <span>السعر المعتمد بالسيرفر</span>
                  <strong>{formatEGP(opt.price)}</strong>
                </div>
                <div className="mini-stat-row">
                  <span>القطع المطلوبة (نشط)</span>
                  <strong>{analytics.variantCounts[opt.label] || 0}</strong>
                </div>
              </div>
            ))}

            <div className="panel-card">
              <div className="panel-card-head">
                <h3>قلم HUAWEI M-Pencil</h3>
                <span className="payment-badge">إضافة</span>
              </div>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                الجيل الثالث بتقنية NearLink للرسم وتدوين المحاضرات.
              </p>
              <div className="mini-stat-row">
                <span>السعر المعتمد بالسيرفر</span>
                <strong>{formatEGP(M_PENCIL_PRICE)}</strong>
              </div>
              <div className="mini-stat-row">
                <span>القطع المطلوبة (نشط)</span>
                <strong>{analytics.variantCounts.pencil || 0}</strong>
              </div>
            </div>
          </div>
        )}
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
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <strong dir="ltr">{selectedOrder.phone}</strong>
                  <button
                    type="button"
                    className="copy-mini-btn"
                    onClick={() => handleCopyPhone(selectedOrder.phone)}
                    aria-label="نسخ رقم الهاتف"
                  >
                    {copiedPhone ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>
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
                  <span>ملاحظات العميل</span>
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
                onChange={(e) => {
                  setNoteDraft(e.target.value)
                  setNoteSaved(false)
                }}
              />
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: '0.6rem' }}
                onClick={handleSaveNote}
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
                onClick={() => printShippingInvoice(selectedOrder)}
              >
                <Printer size={17} />
                طباعة فاتورة / بوليصة شحن
              </button>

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
                  style={{ display: 'block', fontSize: '0.88rem', fontWeight: 700, marginBottom: '0.45rem' }}
                >
                  تحديث حالة الطلب
                </label>
                <select
                  id="modal-status"
                  className="status-select-full"
                  value={selectedOrder.status}
                  disabled={updatingId === selectedOrder.id}
                  onChange={(e) => patchOrder(selectedOrder.id, { status: e.target.value })}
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
    </div>
  )
}
