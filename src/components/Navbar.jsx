import { ShoppingBag } from 'lucide-react'

export default function Navbar({ cartCount, onOpenCart }) {
  return (
    <header className="navbar">
      <div className="container nav-inner">
        <a href="#top" className="brand">
          <span className="brand-tag">CAMPUS</span>
          <span>MatePad Pro 13.2"</span>
        </a>

        <nav className="nav-links" aria-label="التنقل الرئيسي">
          <a href="#faculties">اختر كليتك</a>
          <a href="#compare">قبل وبعد</a>
          <a href="#configure">السعر والتقسيط</a>
          <a href="#specs">المواصفات</a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="cart-btn"
            onClick={onOpenCart}
            aria-label="فتح السلة"
          >
            <ShoppingBag size={17} />
            {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
          </button>
          <a href="#configure" className="btn btn-primary btn-sm">
            احجز نسختك
          </a>
        </div>
      </div>
    </header>
  )
}
