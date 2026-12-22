import { Check, PackageCheck } from 'lucide-react'
import { BOX_CONTENTS, SPECS } from '../data/product'

export default function SpecsSection() {
  return (
    <section id="specs" className="section section-subtle">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">التفاصيل التقنية</span>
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
            <div className="box-list-head">
              <span className="box-icon" aria-hidden="true">
                <PackageCheck size={18} />
              </span>
              <h3>محتويات العلبة الأساسية</h3>
            </div>
            <ul>
              {BOX_CONTENTS.map((item) => (
                <li key={item}>
                  <span className="check-circle" aria-hidden="true">
                    <Check size={13} />
                  </span>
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
