import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { FAQS } from '../data/product'

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="section section-subtle">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">الدعم والمعلومات</span>
            <h2>الأسئلة الشائعة قبل الطلب</h2>
          </div>
        </div>

        <div className="faq-list">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div className={`faq-item ${isOpen ? 'open' : ''}`} key={faq.q}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <span className="faq-icon" aria-hidden="true">
                    {isOpen ? <Minus size={16} /> : <Plus size={16} />}
                  </span>
                </button>
                {isOpen && <div className="faq-answer">{faq.a}</div>}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
