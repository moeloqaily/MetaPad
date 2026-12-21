import { ArrowLeft, GraduationCap, Zap } from 'lucide-react'
import { MARQUEE_ITEMS, STORAGE_OPTIONS, formatEGP } from '../data/product'

export default function HeroSection() {
  const startingPrice = STORAGE_OPTIONS[0].price
  const monthly = Math.round(startingPrice / 24)

  return (
    <>
      <section id="top" className="hero">
        <div className="container hero-grid">
          <div>
            <div className="campus-badge">
              <GraduationCap size={16} />
              إصدار الجامعة والمبدعين • PaperMatte
            </div>
            <h1>
              كل محاضراتك ومشاريعك في <mark>شنطة واحدة</mark> خفيفة.
            </h1>
            <p className="hero-lead">
              انسَ اللابتوب التقيل وكشاكيل المحاضرات. شاشة OLED مقاس 13.2" بملمس
              الورق الطبيعي، وكيبورد مغناطيسي جوه العلبة، وبطارية بتكمل معاك
              يومك في الجامعة.
            </p>

            <div className="hero-price-bar">
              <span>
                يبدأ من <strong>{formatEGP(startingPrice)}</strong>
              </span>
              <span>•</span>
              <span>أو تقسيط من {formatEGP(monthly)}/شهر</span>
            </div>

            <div className="hero-cta">
              <a href="#configure" className="btn btn-primary">
                اختار نسختك دلوقتي
                <ArrowLeft size={18} />
              </a>
              <a href="#faculties" className="btn btn-secondary">
                هيفيدني إزاي في كليتي؟
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="float-chip top">
              <Zap size={14} /> شحن 100W بين المحاضرات
            </div>
            <div className="hero-frame">
              <img
                src="/images/hero-display.webp"
                alt="شاشة HUAWEI MatePad Pro 13.2 OLED PaperMatte"
              />
            </div>
            <div className="float-chip bottom">
              وزن 580 جم • نحافة 5.5 مم
            </div>
          </div>
        </div>
      </section>

      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`}>{item}</span>
          ))}
        </div>
      </div>
    </>
  )
}
