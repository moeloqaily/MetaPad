import { Check } from 'lucide-react'
import { BOX_CONTENTS, SPECS } from '../data/product'

export default function SpecsSection() {
  return (
    <section id="specs" className="section section-alt">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">الأرقام المهمة</span>
            <h2>المواصفات ومحتويات العلبة</h2>
          </div>
        </div>

        <div className="specs-grid">
          <dl className="spec-table">
            {SPECS.map((spec) => (
              <div className="spec-row" key={spec.group}>
                <dt>{spec.group}</dt>
                <dd>{spec.value}</dd>
              </div>
            ))}
          </dl>

          <aside className="box-list">
            <h3>اللي هتلاقيه جوه العلبة</h3>
            <ul>
              {BOX_CONTENTS.map((item) => (
                <li key={item}>
                  <Check size={16} color="#1d4ed8" style={{ flexShrink: 0, marginTop: '4px' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </section>
  )
}
