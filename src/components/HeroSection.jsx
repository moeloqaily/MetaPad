import { ArrowLeft, BatteryCharging, Monitor, ShieldCheck, Truck, CreditCard, MessageCircle } from 'lucide-react'
import { STORAGE_OPTIONS, formatEGP } from '../data/product'

const HERO_HIGHLIGHTS = [
  { icon: Monitor, label: 'شاشة 13.2" OLED PaperMatte', content: <>شاشة <bdi dir="ltr">13.2&quot; OLED PaperMatte</bdi></> },
  { icon: BatteryCharging, label: 'بطارية 10,100 mAh • 100W', content: <>بطارية <bdi dir="ltr">10,100 mAh</bdi> • شحن <bdi dir="ltr">100W</bdi></> },
]

const TRUST_BENEFITS = [
  {
    icon: ShieldCheck,
    title: 'ضمان رسمي سنتين',
    desc: 'جهاز أصلي مع بطاقة الضمان الرسمي ضد عيوب الصناعة.',
  },
  {
    icon: Truck,
    title: 'توصيل مجاني لجميع المحافظات',
    desc: 'شحن سريع وآمن حتى باب البيت في جميع أنحاء مصر.',
  },
  {
    icon: CreditCard,
    title: 'كاش أو تقسيط مرن',
    desc: 'احسب قسطك الشهري التقديري على 12 أو 24 شهراً بوضوح.',
  },
  {
    icon: MessageCircle,
    title: 'دعم مباشر قبل وبعد الشراء',
    desc: 'فريق المبيعات جاهز للرد على استفساراتك عبر واتساب.',
  },
]

export default function HeroSection() {
  const startingPrice = STORAGE_OPTIONS[0].price
  const monthly = Math.round(startingPrice / 24)

  return (
    <>
      <section id="top" className="hero">
        <div className="container hero-grid">
          <div className="hero-content">
            <span className="eyebrow-pill">
              HUAWEI • إصدار PaperMatte الرسمي
            </span>

            <h1>
              أداء اللابتوب بمرونة التابلت، بتجربة شاشة تشبه الورق.
            </h1>

            <p className="hero-lead">
              <strong>HUAWEI MatePad Pro 13.2"</strong> يجمع بين شاشة OLED
              مضادة للوهج، ولوحة مفاتيح مغناطيسية مرفقة داخل العلبة، وبطارية
              تصمد طوال يومك الدراسي أو العملي بوزن 580 جم فقط.
            </p>

            <div className="hero-specs">
              {HERO_HIGHLIGHTS.map((item) => {
                const Icon = item.icon
                return (
                  <span className="hero-spec-chip" key={item.label}>
                    <Icon size={15} />
                    <span>{item.content}</span>
                  </span>
                )
              })}
            </div>

            <div className="hero-price-row">
              <div>
                <span className="price-caption">يبدأ من</span>
                <strong className="hero-price">{formatEGP(startingPrice)}</strong>
              </div>
              <span className="price-divider" aria-hidden="true" />
              <div>
                <span className="price-caption">أو تقسيط تقديري</span>
                <strong className="hero-installment">{formatEGP(monthly)} / شهر</strong>
              </div>
            </div>

            <div className="hero-cta">
              <a href="#configure" className="btn btn-primary">
                اختر نسختك الآن
                <ArrowLeft size={17} />
              </a>
              <a href="#specs" className="btn btn-secondary">
                استعرض المواصفات
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-media-card">
              <img
                src="/images/hero-display.webp"
                alt="شاشة HUAWEI MatePad Pro 13.2 OLED PaperMatte"
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
              <div className="hero-media-meta">
                <div>
                  <strong dir="ltr" style={{ textAlign: 'right' }}>13.2&quot; Flexible OLED</strong>
                  <span><bdi dir="ltr">2880 × 1920</bdi> • <bdi dir="ltr">144Hz</bdi> • سطوع 1000 شمعة</span>
                </div>
                <span className="meta-tag">5.5 مم</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip" aria-label="مميزات الشراء">
        <div className="container trust-strip-grid">
          {TRUST_BENEFITS.map((item) => {
            const Icon = item.icon
            return (
              <div className="trust-benefit-card" key={item.title}>
                <span className="trust-benefit-icon" aria-hidden="true">
                  <Icon size={19} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
