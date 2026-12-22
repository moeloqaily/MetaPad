import { useEffect, useState } from 'react'
import { logoutAdmin, verifyAdminSession } from '../services/ordersApi'

const TOKEN_KEY = 'matepad_admin_token'

export function useAdminAuth(isAdminRoute) {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) || '')
  const [checkingAuth, setCheckingAuth] = useState(
    () => isAdminRoute && Boolean(sessionStorage.getItem(TOKEN_KEY))
  )

  useEffect(() => {
    if (!isAdminRoute || !token) {
      setCheckingAuth(false)
      return
    }
    let active = true
    setCheckingAuth(true)
    verifyAdminSession(token)
      .then(({ res }) => {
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

  const loginSuccess = (newToken) => {
    sessionStorage.setItem(TOKEN_KEY, newToken)
    setToken(newToken)
  }

  const logout = () => {
    if (token) {
      logoutAdmin(token).catch(() => {})
    }
    sessionStorage.removeItem(TOKEN_KEY)
    setToken('')
  }

  return {
    token,
    checkingAuth,
    loginSuccess,
    logout,
  }
}
