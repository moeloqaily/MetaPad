import { Phone, Tablet } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand-col">
            <a href="#top" className="brand">
              <span className="brand-mark" aria-hidden="true">
                <Tablet size={17} />
              </span>
              <span className="brand-text">
                <strong>MatePad Aura</strong>
                <small>متجر متخصص لـ HUAWEI MatePad Pro</small>
              </span>
            </a>
            <p>
              نوفر نسخة PaperMatte الرسمية مع ضمان سنتين وتوصيل مجاني لجميع
              محافظات مصر، وخيارات دفع مرنة كاش أو تقسيط.
            </p>
          </div>

          <div className="footer-col">
            <h4>روابط سريعة</h4>
            <ul>
              <li><a href="#faculties">الاستخدامات حسب التخصص</a></li>
              <li><a href="#configure">النسخ والأسعار</a></li>
              <li><a href="#specs">المواصفات ومحتويات العلبة</a></li>
              <li><a href="#reviews">آراء الطلاب</a></li>
              <li><a href="#faq">الأسئلة الشائعة</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>التواصل والدعم</h4>
            <ul>
              <li>
                <a href="tel:01062037805" className="footer-contact-link">
                  <Phone size={15} />
                  خدمة العملاء: <span dir="ltr">01062037805</span>
                </a>
              </li>
              <li className="footer-note">التوصيل متاح لجميع محافظات مصر</li>
              <li className="footer-note">ضمان رسمي لمدة سنتين</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} MatePad Aura. جميع الحقوق محفوظة.</span>
          <span>HUAWEI MatePad Pro 13.2" PaperMatte Edition</span>
        </div>
      </div>
    </footer>
  )
}
