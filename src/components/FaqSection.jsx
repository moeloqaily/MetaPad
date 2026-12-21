import { useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { FAQS } from '../data/product'

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section id="faq" className="section" style={{ paddingTop: '1rem' }}>
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">أسئلة سريعة</span>
            <h2>قبل ما تطلب</h2>
          </div>
        </div>

        <div className="faq-list">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx
            return (
              <div className="faq-item" key={faq.q}>
                <button
                  type="button"
                  className="faq-trigger"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  {isOpen ? <Minus size={18} /> : <Plus size={18} />}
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
