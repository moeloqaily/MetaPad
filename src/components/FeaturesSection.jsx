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
              <span className="section-kicker">اختار كليتك</span>
              <h2>كل تخصص وله طريقته في الاستخدام</h2>
            </div>
            <p>
              اختار مجالك وشوف إزاي MatePad Pro 13.2" هيختصر عليك وقت المذاكرة
              والمشاريع.
            </p>
          </div>

          <div className="faculty-tabs" role="tablist">
            {FACULTY_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                className={`faculty-tab ${active.id === track.id ? 'active' : ''}`}
                onClick={() => setActiveId(track.id)}
              >
                {track.label}
              </button>
            ))}
          </div>

          <article className="faculty-card">
            <div className="faculty-copy">
              <div>
                <span className="faculty-pill">{active.tag}</span>
                <h3>{active.headline}</h3>
                <p>{active.description}</p>
              </div>
              <ul className="faculty-list">
                {active.highlights.map((item) => (
                  <li key={item}>
                    <Check size={17} color="#1d4ed8" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="faculty-media">
              <img src={active.image} alt={active.alt} />
            </div>
          </article>
        </div>
      </section>

      <section id="compare" className="section section-dark">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="section-kicker">الفرق واضح من أول يوم</span>
              <h2>شنطة الجامعة: قبل وبعد</h2>
            </div>
          </div>

          <div className="compare-grid">
            <div className="compare-card old">
              <h3>الطريقة القديمة</h3>
              <ul>
                {CAMPUS_COMPARE.oldWay.map((item) => (
                  <li key={item}>
                    <X size={18} color="#f87171" style={{ flexShrink: 0, marginTop: '3px' }} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="compare-card new">
              <h3>مع MatePad Pro 13.2"</h3>
              <ul>
                {CAMPUS_COMPARE.newWay.map((item) => (
                  <li key={item}>
                    <Check size={18} style={{ flexShrink: 0, marginTop: '3px' }} />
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
