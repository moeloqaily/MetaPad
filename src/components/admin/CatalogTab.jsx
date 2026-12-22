import { M_PENCIL_PRICE, STORAGE_OPTIONS, formatEGP } from '../../data/product'

export default function CatalogTab({ variantCounts }) {
  return (
    <div className="catalog-grid">
      {STORAGE_OPTIONS.map((opt) => (
        <div className="panel-card" key={opt.id}>
          <div className="panel-card-head">
            <h3 dir="ltr" style={{ textAlign: 'right' }}>HUAWEI MatePad Pro 13.2&quot;</h3>
            <span className="payment-badge">{opt.label}</span>
          </div>
          <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
            {opt.ram} • {opt.note}
          </p>
          <div className="mini-stat-row">
            <span>السعر المعتمد بالسيرفر</span>
            <strong>{formatEGP(opt.price)}</strong>
          </div>
          <div className="mini-stat-row">
            <span>القطع المطلوبة (نشط)</span>
            <strong>{variantCounts[opt.label] || 0}</strong>
          </div>
        </div>
      ))}

      <div className="panel-card">
        <div className="panel-card-head">
          <h3>قلم HUAWEI M-Pencil</h3>
          <span className="payment-badge">إضافة</span>
        </div>
        <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
          الجيل الثالث بتقنية NearLink للرسم وتدوين المحاضرات.
        </p>
        <div className="mini-stat-row">
          <span>السعر المعتمد بالسيرفر</span>
          <strong>{formatEGP(M_PENCIL_PRICE)}</strong>
        </div>
        <div className="mini-stat-row">
          <span>القطع المطلوبة (نشط)</span>
          <strong>{variantCounts.pencil || 0}</strong>
        </div>
      </div>
    </div>
  )
}
