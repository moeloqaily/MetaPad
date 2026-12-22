import { formatEGP } from '../../data/product'
import { STATUS_META } from './constants'

export default function OverviewTab({
  stats,
  orders,
  activeOrdersCount,
  analytics,
  onSelectOrder,
  onViewAllOrders,
}) {
  return (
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
              const pct = activeOrdersCount
                ? Math.round((count / activeOrdersCount) * 100)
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
                      style={{ width: `${pct}%`, background: '#2563eb' }}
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
            onClick={onViewAllOrders}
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
                  onClick={() => onSelectOrder(order)}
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
  )
}
