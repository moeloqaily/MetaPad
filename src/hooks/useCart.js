import { useEffect, useState } from 'react'
import { M_PENCIL_PRICE } from '../data/product'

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

export function useCart() {
  const [cart, setCart] = useState(loadCart)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage quota errors
    }
  }, [cart])

  const addItem = ({ color, storage, includePencil, paymentMethod = 'كاش', monthlyEstimate = 0 }) => {
    const unitPrice = storage.price + (includePencil ? M_PENCIL_PRICE : 0)
    const skuKey = `${color.id}-${storage.id}-${includePencil}`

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
          storageId: storage.id,
          colorName: color.name,
          storageLabel: storage.label,
          includePencil,
          paymentMethod,
          monthlyEstimate,
          unitPrice,
          quantity: 1,
          total: unitPrice,
        },
      ]
    })
  }

  const updateQty = (id, nextQty) => {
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

  const removeItem = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id))
  }

  const clearCart = () => setCart([])

  const cartCount = cart.reduce((sum, item) => sum + (item.quantity || 1), 0)

  return {
    cart,
    cartCount,
    addItem,
    updateQty,
    removeItem,
    clearCart,
  }
}
