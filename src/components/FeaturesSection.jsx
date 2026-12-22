import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { CAMPUS_COMPARE, FACULTY_TRACKS } from '../data/product'

export default function FeaturesSection() {
  const [activeId, setActiveId] = useState(FACULTY_TRACKS[0].id)
  const active =
    FACULTY_TRACKS.find((track) => track.id === activeId) || FACULTY_TRACKS[0]

  return (
    <>
      <section id="faculties" className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker">مصمم لاستخدامك</span>
              <h2>كيف يخدمك الجهاز في تخصصك؟</h2>
            </div>
            <p>
              اختر مجالك الدراسي أو المهني لتشاهد أبرز المزايا التي تجعل
              MatePad Pro 13.2" بديلاً عملياً للحاسوب المحمول الثقيل.
            </p>
          </div>

          <div className="segmented-tabs" role="tablist" aria-label="التخصصات">
            {FACULTY_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                role="tab"
                aria-selected={active.id === track.id}
                className={`segmented-tab ${active.id === track.id ? 'active' : ''}`}
                onClick={() => setActiveId(track.id)}
              >
                {track.label}
              </button>
            ))}
          </div>

          <article className="feature-showcase-card">
            <div className="feature-copy">
              <div>
                <span className="accent-tag">{active.tag}</span>
                <h3>{active.headline}</h3>
                <p>{active.description}</p>
              </div>
              <ul className="feature-list">
                {active.highlights.map((item) => (
                  <li key={item}>
                    <span className="check-circle" aria-hidden="true">
                      <Check size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="feature-media">
              <img src={active.image} alt={active.alt} loading="lazy" decoding="async" />
            </div>
          </article>
        </div>
      </section>

      <section id="compare" className="section section-subtle">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker">مقارنة عملية</span>
              <h2>قبل وبعد الانتقال إلى MatePad Pro 13.2"</h2>
            </div>
          </div>

          <div className="compare-grid">
            <div className="compare-card compare-old">
              <div className="compare-card-head">
                <span className="compare-badge old">التجربة التقليدية</span>
                <h3>حقيبة ثقيلة وأدوات متفرقة</h3>
              </div>
              <ul>
                {CAMPUS_COMPARE.oldWay.map((item) => (
                  <li key={item}>
                    <span className="compare-icon old" aria-hidden="true">
                      <X size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="compare-card compare-new">
              <div className="compare-card-head">
                <span className="compare-badge new">الحل المتكامل</span>
                <h3>مع HUAWEI MatePad Pro 13.2"</h3>
              </div>
              <ul>
                {CAMPUS_COMPARE.newWay.map((item) => (
                  <li key={item}>
                    <span className="compare-icon new" aria-hidden="true">
                      <Check size={14} />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
