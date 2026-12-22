import { useState } from 'react'
import { Menu, ShoppingBag, Tablet, X } from 'lucide-react'

const NAV_LINKS = [
  { href: '#faculties', label: 'الاستخدامات' },
  { href: '#configure', label: 'اختر نسختك' },
  { href: '#specs', label: 'المواصفات' },
  { href: '#reviews', label: 'آراء الطلاب' },
  { href: '#faq', label: 'الأسئلة الشائعة' },
]

export default function Navbar({ cartCount, onOpenCart }) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <a href="#top" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <Tablet size={18} />
          </span>
          <span className="brand-text">
            <strong>MatePad Aura</strong>
            <small dir="ltr">HUAWEI MatePad Pro 13.2&quot;</small>
          </span>
        </a>

        <nav className="nav-links" aria-label="التنقل الرئيسي">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="cart-btn"
            onClick={onOpenCart}
            aria-label="فتح السلة"
          >
            <ShoppingBag size={18} />
            <span className="cart-btn-label">السلة</span>
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>

          <a href="#configure" className="btn btn-primary btn-sm nav-cta-desktop">
            اطلب الآن
          </a>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav">
          <div className="container mobile-nav-inner">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <a
              href="#configure"
              className="btn btn-primary"
              onClick={() => setMenuOpen(false)}
            >
              اطلب نسختك الآن
            </a>
          </div>
        </div>
      )}
    </header>
  )
}
