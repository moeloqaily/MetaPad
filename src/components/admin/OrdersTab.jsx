import { Eye, Printer, Search, Trash2 } from 'lucide-react'
import { formatEGP } from '../../data/product'
import { printShippingInvoice } from '../../utils/printInvoice'
import { FILTER_TABS, STATUS_META, formatDate } from './constants'

export default function OrdersTab({
  loading,
  online,
  orders,
  query,
  onQueryChange,
  statusFilter,
  onStatusFilterChange,
  updatingId,
  onPatchOrder,
  onSelectOrder,
  onDeleteOrder,
}) {
  return (
    <>
      <div className="dash-toolbar">
        <div className="filter-tabs" role="tablist">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${statusFilter === tab.id ? 'active' : ''}`}
              onClick={() => onStatusFilterChange(tab.id)}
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
            onChange={(e) => onQueryChange(e.target.value)}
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
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="table-empty">
                  {online
                    ? 'لا توجد طلبات مطابقة للبحث أو الفلتر.'
                    : 'تعذر الوصول إلى خادم الطلبات.'}
                </td>
              </tr>
            ) : (
              orders.map((order) => {
                const firstItem = order.items[0]
                const meta = STATUS_META[order.status] || STATUS_META.pending
                return (
                  <tr key={order.id}>
                    <td>
                      <strong className="order-id">{order.id}</strong>
                      {order.adminNote && (
                        <div className="cell-secondary" style={{ color: '#2563eb' }}>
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
                        onChange={(e) => onPatchOrder(order.id, { status: e.target.value })}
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
                          onClick={() => onSelectOrder(order)}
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
                          onClick={() => onDeleteOrder(order.id)}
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
  )
}
