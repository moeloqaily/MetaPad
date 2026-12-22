import { Star } from 'lucide-react'
import { STUDENT_REVIEWS } from '../data/product'

export default function ReviewsSection() {
  return (
    <section id="reviews" className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="section-kicker">تجارب الاستخدام</span>
            <h2>انطباعات طلاب الجامعات</h2>
          </div>
          <p>
            ملخص استخدامات الجهاز عبر التخصصات الدراسية المختلفة بين المذاكرة،
            كتابة التقارير، والرسم الرقمي.
          </p>
        </div>

        <div className="reviews-grid">
          {STUDENT_REVIEWS.map((review) => (
            <article className="review-card" key={review.id}>
              <div className="review-top">
                <span className="review-faculty">{review.faculty}</span>
                <div className="review-stars" aria-label={`تقييم ${review.rating} من 5`}>
                  {Array.from({ length: review.rating }).map((_, idx) => (
                    <Star key={idx} size={14} fill="currentColor" color="currentColor" />
                  ))}
                </div>
              </div>

              <p className="review-quote">"{review.quote}"</p>

              <div className="review-footer">
                <span className="review-avatar" aria-hidden="true">
                  {review.code}
                </span>
                <div>
                  <strong>{review.role}</strong>
                  <span>{review.model}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
