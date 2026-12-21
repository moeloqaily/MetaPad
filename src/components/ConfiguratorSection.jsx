import { useEffect, useState } from 'react'
import { Check, ShieldCheck, Truck } from 'lucide-react'
import {
  M_PENCIL_PRICE,
  PRODUCT_COLORS,
  STORAGE_OPTIONS,
  formatEGP,
} from '../data/product'

const PAYMENT_PLANS = [
  { id: 'cash', label: 'كاش', months: 0 },
  { id: '12m', label: 'تقسيط 12 شهر', months: 12 },
  { id: '24m', label: 'تقسيط 24 شهر', months: 24 },
]

export default function ConfiguratorSection({
  selectedColor,
  onSelectColor,
  selectedStorage,
  onSelectStorage,
  includePencil,
  onTogglePencil,
  onAddToCart,
}) {
  const [activeImage, setActiveImage] = useState(selectedColor.image)
  const [paymentPlan, setPaymentPlan] = useState(PAYMENT_PLANS[0])

  useEffect(() => {
    setActiveImage(selectedColor.image)
  }, [selectedColor])

  const total = selectedStorage.price + (includePencil ? M_PENCIL_PRICE : 0)
  const monthlyEstimate =
    paymentPlan.months > 0 ? Math.round(total / paymentPlan.months) : 0

  return (
    <section id="configure" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">جاهز تطلب؟</span>
            <h2>فصّل نسختك واختار طريقة الدفع</h2>
          </div>
          <p>لوحة المفاتيح الذكية المغناطيسية وشاحن 100 واط مرفقين جوه العلبة.</p>
        </div>

        <div className="config-layout">
          <div className="config-gallery">
            <div className="gallery-main">
              <img src={activeImage} alt={`HUAWEI MatePad Pro 13.2 - ${selectedColor.name}`} />
            </div>
            <div className="gallery-thumbs">
              <button
                type="button"
                className={`thumb-btn ${activeImage === selectedColor.image ? 'active' : ''}`}
                onClick={() => setActiveImage(selectedColor.image)}
                aria-label="عرض خلفية الجهاز"
              >
                <img src={selectedColor.image} alt="خلفية التابلت" />
              </button>
              <button
                type="button"
                className={`thumb-btn ${activeImage === selectedColor.lifestyleImage ? 'active' : ''}`}
                onClick={() => setActiveImage(selectedColor.lifestyleImage)}
                aria-label="عرض الجهاز مع لوحة المفاتيح"
              >
                <img src={selectedColor.lifestyleImage} alt="التابلت مع الكيبورد" />
              </button>
            </div>
          </div>

          <div className="config-panel">
            <div className="config-group">
              <h3>1. اختار اللون</h3>
              <div className="option-list">
                {PRODUCT_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    className={`option-row ${selectedColor.id === color.id ? 'selected' : ''}`}
                    onClick={() => onSelectColor(color)}
                  >
                    <div className="color-label">
                      <span className="swatch-circle" style={{ background: color.swatch }} />
                      <strong>{color.name}</strong>
                    </div>
                    <span className="option-meta">{color.enName}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <h3>2. اختار السعة</h3>
              <div className="option-list">
                {STORAGE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`option-row ${selectedStorage.id === option.id ? 'selected' : ''}`}
                    onClick={() => onSelectStorage(option)}
                  >
                    <div>
                      <strong style={{ display: 'block' }}>{option.label}</strong>
                      <span className="option-meta">{option.ram} • {option.note}</span>
                    </div>
                    <strong>{formatEGP(option.price)}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <h3>3. ضيف القلم لو بتكتب أو بترسم</h3>
              <button
                type="button"
                className={`option-row ${includePencil ? 'selected' : ''}`}
                onClick={onTogglePencil}
              >
                <div>
                  <strong style={{ display: 'block' }}>قلم HUAWEI M-Pencil (الجيل الثالث)</strong>
                  <span className="option-meta">استجابة فورية بتقنية NearLink</span>
                </div>
                <strong style={{ whiteSpace: 'nowrap' }}>
                  {includePencil ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={16} /> مضاف
                    </span>
                  ) : (
                    `+ ${formatEGP(M_PENCIL_PRICE)}`
                  )}
                </strong>
              </button>
            </div>

            <div className="checkout-summary">
              <div className="plan-toggle three" role="group" aria-label="طريقة الدفع">
                {PAYMENT_PLANS.map((plan) => (
                  <button
                    key={plan.id}
                    type="button"
                    className={paymentPlan.id === plan.id ? 'active' : ''}
                    onClick={() => setPaymentPlan(plan)}
                  >
                    {plan.label}
                  </button>
                ))}
              </div>

              {paymentPlan.id === 'cash' ? (
                <>
                  <div className="total-line">
                    <span>الإجمالي (كاش)</span>
                    <strong>{formatEGP(total)}</strong>
                  </div>
                  <div className="installment-note">
                    دفع كامل عند الاستلام أو عبر التحويل البنكي / المحافظ الإلكترونية
                  </div>
                </>
              ) : (
                <>
                  <div className="total-line">
                    <span>القسط الشهري التقديري</span>
                    <strong>{formatEGP(monthlyEstimate)}/شهر</strong>
                  </div>
                  <div className="installment-note">
                    لمدة {paymentPlan.months} شهراً • إجمالي الجهاز {formatEGP(total)}
                  </div>
                </>
              )}

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.9rem' }}
                onClick={() =>
                  onAddToCart({
                    paymentMethod: paymentPlan.label,
                    monthlyEstimate,
                  })
                }
              >
                أضف للسلة وكمل الطلب
              </button>

              <div className="trust-list">
                <div className="trust-item">
                  <Truck size={16} />
                  توصيل مجاني وسريع لجميع محافظات مصر
                </div>
                <div className="trust-item">
                  <ShieldCheck size={16} />
                  ضمان رسمي لمدة سنتين
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
