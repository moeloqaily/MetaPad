import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  BarChart3,
  Download,
  ExternalLink,
  LogOut,
  Package,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react'
import { apiUrl } from '../config/api'
import { formatEGP } from '../data/product'
import { exportOrdersCsv } from '../utils/printInvoice'
import { STATUS_META } from './admin/constants'
import OverviewTab from './admin/OverviewTab'
import OrdersTab from './admin/OrdersTab'
import CatalogTab from './admin/CatalogTab'
import OrderDetailDrawer from './admin/OrderDetailDrawer'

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
          <button type="button" className="admin-nav-btn subtle" onClick={onBackToStore}>
            <ExternalLink size={16} />
            <span>عرض المتجر</span>
          </button>
          <button type="button" className="admin-nav-btn subtle" onClick={onLogout}>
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
                onClick={() => exportOrdersCsv(filteredOrders)}
                disabled={filteredOrders.length === 0}
              >
                <Download size={15} />
                تصدير CSV
              </button>
            )}
            <button type="button" className="btn btn-primary btn-sm" onClick={() => fetchOrders()}>
              <RefreshCw size={15} />
              تحديث
            </button>
          </div>
        </div>

        {actionError && <div className="form-error" role="alert">{actionError}</div>}
        {actionSuccess && <div className="form-success" role="status">{actionSuccess}</div>}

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
          <OverviewTab
            stats={stats}
            orders={orders}
            activeOrdersCount={activeOrders.length}
            analytics={analytics}
            onSelectOrder={setSelectedOrder}
            onViewAllOrders={() => setSection('orders')}
          />
        )}

        {section === 'orders' && (
          <OrdersTab
            loading={loading}
            online={online}
            orders={filteredOrders}
            query={query}
            onQueryChange={setQuery}
            statusFilter={statusFilter}
            onStatusFilterChange={setStatusFilter}
            updatingId={updatingId}
            onPatchOrder={patchOrder}
            onSelectOrder={setSelectedOrder}
            onDeleteOrder={handleDelete}
          />
        )}

        {section === 'catalog' && <CatalogTab variantCounts={analytics.variantCounts} />}
      </div>

      <OrderDetailDrawer
        order={selectedOrder}
        noteDraft={noteDraft}
        savingNote={savingNote}
        noteSaved={noteSaved}
        copiedPhone={copiedPhone}
        updatingId={updatingId}
        onClose={() => setSelectedOrder(null)}
        onCopyPhone={handleCopyPhone}
        onNoteChange={(val) => {
          setNoteDraft(val)
          setNoteSaved(false)
        }}
        onSaveNote={handleSaveNote}
        onPatchOrder={patchOrder}
      />
    </div>
  )
}
