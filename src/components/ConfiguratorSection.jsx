import { useEffect, useState } from 'react'
import { Check, ShieldCheck, ShoppingBag, Truck } from 'lucide-react'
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

  // Preload color images so switching variants feels instant
  useEffect(() => {
    PRODUCT_COLORS.forEach((color) => {
      ;[color.image, color.lifestyleImage].forEach((src) => {
        const img = new Image()
        img.src = src
      })
    })
  }, [])

  const total = selectedStorage.price + (includePencil ? M_PENCIL_PRICE : 0)
  const monthlyEstimate =
    paymentPlan.months > 0 ? Math.round(total / paymentPlan.months) : 0

  return (
    <section id="configure" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">تهيئة الطلب</span>
            <h2>اختر النسخة وطريقة الدفع المناسبة</h2>
          </div>
          <p>
            لوحة المفاتيح الذكية المغناطيسية وشاحن 100 واط مرفقان داخل العلبة
            الأساسية بدون أي تكلفة إضافية.
          </p>
        </div>

        <div className="config-layout">
          <div className="config-gallery">
            <div className="gallery-main">
              <img
                src={activeImage}
                alt={`HUAWEI MatePad Pro 13.2 - ${selectedColor.name}`}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="gallery-thumbs">
              <button
                type="button"
                className={`thumb-btn ${activeImage === selectedColor.image ? 'active' : ''}`}
                onClick={() => setActiveImage(selectedColor.image)}
                aria-label="عرض خلفية الجهاز"
              >
                <img src={selectedColor.image} alt="خلفية التابلت" loading="lazy" decoding="async" />
              </button>
              <button
                type="button"
                className={`thumb-btn ${activeImage === selectedColor.lifestyleImage ? 'active' : ''}`}
                onClick={() => setActiveImage(selectedColor.lifestyleImage)}
                aria-label="عرض الجهاز مع لوحة المفاتيح"
              >
                <img src={selectedColor.lifestyleImage} alt="التابلت مع الكيبورد" loading="lazy" decoding="async" />
              </button>
            </div>
          </div>

          <div className="config-panel">
            <div className="product-header">
              <span className="product-brand">HUAWEI</span>
              <h3 dir="ltr" style={{ textAlign: 'right' }}>MatePad Pro 13.2&quot; PaperMatte Edition</h3>
              <p>شاشة 13.2" OLED • 12GB RAM • لوحة مفاتيح مغناطيسية مرفقة</p>
            </div>

            <div className="config-group">
              <div className="config-label-row">
                <h4>1. اللون</h4>
                <span>{selectedColor.name}</span>
              </div>
              <div className="option-grid-2">
                {PRODUCT_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    className={`option-card ${selectedColor.id === color.id ? 'selected' : ''}`}
                    onClick={() => onSelectColor(color)}
                  >
                    <span className="color-label">
                      <span
                        className="swatch-circle"
                        style={{ background: color.swatch }}
                        aria-hidden="true"
                      />
                      <strong>{color.name}</strong>
                    </span>
                    <span className="option-meta">{color.enName}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <h4>2. السعة التخزينية</h4>
              <div className="option-list">
                {STORAGE_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    className={`option-row ${selectedStorage.id === option.id ? 'selected' : ''}`}
                    onClick={() => onSelectStorage(option)}
                  >
                    <div className="option-copy">
                      <strong>{option.label}</strong>
                      <span className="option-meta">
                        {option.ram} • {option.note}
                      </span>
                    </div>
                    <strong className="option-price">{formatEGP(option.price)}</strong>
                  </button>
                ))}
              </div>
            </div>

            <div className="config-group">
              <h4>3. إضافات اختيارية</h4>
              <button
                type="button"
                className={`option-row ${includePencil ? 'selected' : ''}`}
                onClick={onTogglePencil}
              >
                <div className="option-copy">
                  <strong>قلم HUAWEI M-Pencil (الجيل الثالث)</strong>
                  <span className="option-meta">
                    استجابة فورية بتقنية NearLink للرسم والملاحظات
                  </span>
                </div>
                <strong className="option-price">
                  {includePencil ? (
                    <span className="added-pill">
                      <Check size={14} /> مضاف
                    </span>
                  ) : (
                    `+ ${formatEGP(M_PENCIL_PRICE)}`
                  )}
                </strong>
              </button>
            </div>

            <div className="checkout-summary">
              <div className="plan-toggle" role="group" aria-label="طريقة الدفع">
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
                <div className="summary-price-block">
                  <div className="total-line">
                    <span>الإجمالي (كاش)</span>
                    <strong>{formatEGP(total)}</strong>
                  </div>
                  <p className="installment-note">
                    دفع كامل عند الاستلام أو عبر التحويل البنكي والمحافظ الإلكترونية.
                  </p>
                </div>
              ) : (
                <div className="summary-price-block">
                  <div className="total-line">
                    <span>القسط الشهري التقديري</span>
                    <strong>{formatEGP(monthlyEstimate)} / شهر</strong>
                  </div>
                  <p className="installment-note">
                    لمدة {paymentPlan.months} شهراً • إجمالي الجهاز {formatEGP(total)}
                  </p>
                </div>
              )}

              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() =>
                  onAddToCart({
                    paymentMethod: paymentPlan.label,
                    monthlyEstimate,
                  })
                }
              >
                <ShoppingBag size={17} />
                أضف إلى السلة وأكمل الطلب
              </button>

              <div className="trust-list">
                <div className="trust-item">
                  <Truck size={15} />
                  توصيل مجاني لجميع محافظات مصر
                </div>
                <div className="trust-item">
                  <ShieldCheck size={15} />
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
