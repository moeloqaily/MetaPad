import { useCallback, useEffect, useRef, useState } from 'react'
import { listOrders, removeOrder, updateOrder } from '../services/ordersApi'
import { STATUS_META } from '../components/admin/constants'

const EMPTY_STATS = {
  totalOrders: 0,
  totalRevenue: 0,
  pendingCount: 0,
  confirmedCount: 0,
  shippedCount: 0,
  deliveredCount: 0,
  cancelledCount: 0,
}

export function useAdminOrders(token, onLogout) {
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState(EMPTY_STATS)
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(true)
  const [updatingId, setUpdatingId] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')
  const mutatingRef = useRef(false)

  const showSuccess = (msg) => {
    setActionError('')
    setActionSuccess(msg)
    setTimeout(() => {
      setActionSuccess((curr) => (curr === msg ? '' : curr))
    }, 3000)
  }

  const fetchOrders = useCallback(
    async (silent = false) => {
      if (silent && mutatingRef.current) return
      if (!silent) setLoading(true)
      try {
        const { res, data } = await listOrders(token)
        if (res.status === 401) {
          onLogout()
          return
        }
        if (!res.ok) throw new Error('API Error')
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
    [token, onLogout]
  )

  useEffect(() => {
    fetchOrders()
    const timer = setInterval(() => fetchOrders(true), 8000)
    return () => clearInterval(timer)
  }, [fetchOrders])

  const patchOrder = async (orderId, payload) => {
    mutatingRef.current = true
    setUpdatingId(orderId)
    setActionError('')
    try {
      const { res, data } = await updateOrder(token, orderId, payload)
      if (res.status === 401) {
        onLogout()
        return null
      }
      if (!res.ok) {
        setActionError(data.error || 'تعذر تحديث بيانات الطلب. حاول مرة أخرى.')
        return null
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)))
      if (data.stats) setStats(data.stats)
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

  const deleteOrder = async (orderId) => {
    if (!window.confirm(`هل أنت متأكد من حذف الطلب ${orderId}؟`)) return false
    mutatingRef.current = true
    setUpdatingId(orderId)
    setActionError('')
    try {
      const { res, data } = await removeOrder(token, orderId)
      if (res.status === 401) {
        onLogout()
        return false
      }
      if (!res.ok) {
        setActionError(data.error || 'تعذر حذف الطلب.')
        return false
      }
      setOrders((prev) => prev.filter((o) => o.id !== orderId))
      if (data.stats) setStats(data.stats)
      showSuccess(`تم حذف الطلب ${orderId}.`)
      return true
    } catch {
      setOnline(false)
      setActionError('تعذر الاتصال بالخادم لحذف الطلب.')
      return false
    } finally {
      setUpdatingId('')
      mutatingRef.current = false
    }
  }

  return {
    orders,
    stats,
    loading,
    online,
    updatingId,
    actionError,
    actionSuccess,
    fetchOrders,
    patchOrder,
    deleteOrder,
  }
}
