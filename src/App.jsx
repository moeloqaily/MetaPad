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

const AdminLogin = lazy(() => import('./components/AdminLogin'))
const DashboardView = lazy(() => import('./components/DashboardView'))
import { apiUrl } from './config/api'
import { M_PENCIL_PRICE, PRODUCT_COLORS, STORAGE_OPTIONS } from './data/product'

const ADMIN_PATH = '/panel-3qaily'
const TOKEN_KEY = 'matepad_admin_token'
const CART_KEY = 'matepad_cart_v1'

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState(
    () => window.location.pathname === ADMIN_PATH
  )
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [checkingAuth, setCheckingAuth] = useState(
    () => window.location.pathname === ADMIN_PATH && Boolean(sessionStorage.getItem(TOKEN_KEY))
  )

  const [selectedColor, setSelectedColor] = useState(PRODUCT_COLORS[0])
  const [selectedStorage, setSelectedStorage] = useState(STORAGE_OPTIONS[1])
  const [includePencil, setIncludePencil] = useState(false)
  const [cart, setCart] = useState(loadCart)
  const [isCartOpen, setIsCartOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors
    }
  }, [cart])

  useEffect(() => {
    const onPopState = () => setIsAdminRoute(window.location.pathname === ADMIN_PATH)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    if (!isAdminRoute || !token) {
      setCheckingAuth(false)
      return
    }
    let active = true
    setCheckingAuth(true)
    fetch(apiUrl('/api/auth/me'), {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error('Unauthorized')
      })
      .catch(() => {
        if (!active) return
        sessionStorage.removeItem(TOKEN_KEY)
        setToken('')
      })
      .finally(() => {
        if (active) setCheckingAuth(false)
      })
    return () => {
      active = false
    }
  }, [isAdminRoute, token])

  const handleLoginSuccess = (newToken) => {
    sessionStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
  }

  const handleLogout = () => {
    if (token) {
      fetch(apiUrl('/api/auth/logout'), {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
  }

  const handleBackToStore = () => {
    window.history.pushState({}, '', '/')
    setIsAdminRoute(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleAddToCart = ({ paymentMethod = 'كاش', monthlyEstimate = 0 } = {}) => {
    const unitPrice = selectedStorage.price + (includePencil ? M_PENCIL_PRICE : 0)
    const skuKey = `${selectedColor.id}-${selectedStorage.id}-${includePencil}`

    setCart((prev) => {
      const existing = prev.find((item) => item.id === skuKey)
      if (existing) {
        const nextQty = Math.min(10, (existing.quantity || 1) + 1)
        return prev.map((item) =>
          item.id === skuKey
            ? {
                ...item,
                quantity: nextQty,
                paymentMethod,
                total: nextQty * (item.unitPrice || unitPrice),
              }
            : item
        )
      }
      return [
        ...prev,
        {
          id: skuKey,
          storageId: selectedStorage.id,
          colorName: selectedColor.name,
          storageLabel: selectedStorage.label,
          includePencil,
          paymentMethod,
          monthlyEstimate,
          unitPrice,
          quantity: 1,
          total: unitPrice,
        },
      ]
    })
    setIsCartOpen(true)
  }

  const handleUpdateQty = (id, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== id))
      return
    }
    const clamped = Math.min(10, nextQty)
    setCart((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity: clamped,
              total: clamped * (item.unitPrice || item.total),
            }
          : item
      )
    )
  }

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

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
          <AdminLogin
            onLoginSuccess={handleLoginSuccess}
            onBackToStore={handleBackToStore}
          />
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
        <DashboardView
          token={token}
          onLogout={handleLogout}
          onBackToStore={handleBackToStore}
        />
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
        onUpdateQty={handleUpdateQty}
        onRemoveItem={(id) => setCart((prev) => prev.filter((item) => item.id !== id))}
        onClearCart={() => setCart([])}
      />
    </>
  )
}
