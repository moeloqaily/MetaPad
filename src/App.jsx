import { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import FeaturesSection from './components/FeaturesSection'
import ConfiguratorSection from './components/ConfiguratorSection'
import SpecsSection from './components/SpecsSection'
import ReviewsSection from './components/ReviewsSection'
import FaqSection from './components/FaqSection'
import FloatingWhatsApp from './components/FloatingWhatsApp'
import OrderDrawer from './components/OrderDrawer'
import Footer from './components/Footer'
import { useCart } from './hooks/useCart'
import { useAdminAuth } from './hooks/useAdminAuth'
import { PRODUCT_COLORS, STORAGE_OPTIONS } from './data/product'

const AdminLogin = lazy(() => import('./components/AdminLogin'))
const DashboardView = lazy(() => import('./components/DashboardView'))

const ADMIN_PATH = '/panel-3qaily'

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.pathname === ADMIN_PATH
  )
  const { token, checkingAuth, loginSuccess, logout } = useAdminAuth(isAdminRoute)
  const { cart, cartCount, addItem, updateQty, removeItem, clearCart } = useCart()

  const [selectedColor, setSelectedColor] = useState(PRODUCT_COLORS[0])
  const [selectedStorage, setSelectedStorage] = useState(STORAGE_OPTIONS[1])
  const [includePencil, setIncludePencil] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)

  useEffect(() => {
    const onPopState = () => setIsAdminRoute(window.location.pathname === ADMIN_PATH)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const handleBackToStore = () => {
    window.history.pushState({}, '', '/')
    setIsAdminRoute(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddToCart = ({ paymentMethod = 'كاش', monthlyEstimate = 0 } = {}) => {
    addItem({
      color: selectedColor,
      storage: selectedStorage,
      includePencil,
      paymentMethod,
      monthlyEstimate,
    })
    setIsCartOpen(true)
  }

  if (isAdminRoute) {
    if (checkingAuth) {
      return (
        <div className="login-page">
          <div className="login-card" style={{ textAlign: 'center' }}>
            <p className="login-sub" style={{ marginBottom: 0 }}>جاري التحقق من الجلسة...</p>
          </div>
        </div>
      )
    }
    if (!token) {
      return (
        <Suspense
          fallback={
            <div className="login-page">
              <div className="login-card">
                <p className="login-sub" style={{ marginBottom: 0 }}>جاري تحميل صفحة الدخول...</p>
              </div>
            </div>
          }
        >
          <AdminLogin onLoginSuccess={loginSuccess} onBackToStore={handleBackToStore} />
        </Suspense>
      )
    }
    return (
      <Suspense
        fallback={
          <div className="login-page">
            <div className="login-card">
              <p className="login-sub" style={{ marginBottom: 0 }}>جاري تحميل لوحة التحكم...</p>
            </div>
          </div>
        }
      >
        <DashboardView token={token} onLogout={logout} onBackToStore={handleBackToStore} />
        <Footer />
      </Suspense>
    )
  }

  return (
    <>
      <Navbar cartCount={cartCount} onOpenCart={() => setIsCartOpen(true)} />
      <main>
        <HeroSection />
        <FeaturesSection />
        <ConfiguratorSection
          selectedColor={selectedColor}
          onSelectColor={setSelectedColor}
          selectedStorage={selectedStorage}
          onSelectStorage={setSelectedStorage}
          includePencil={includePencil}
          onTogglePencil={() => setIncludePencil((prev) => !prev)}
          onAddToCart={handleAddToCart}
        />
        <SpecsSection />
        <ReviewsSection />
        <FaqSection />
      </main>
      <Footer />
      <FloatingWhatsApp />
      <OrderDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={updateQty}
        onRemoveItem={removeItem}
        onClearCart={clearCart}
      />
    </>
  )
}
