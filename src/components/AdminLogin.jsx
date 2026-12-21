import { useState } from 'react'
import { Lock } from 'lucide-react'
import { apiUrl } from '../config/api'

export default function AdminLogin({ onLoginSuccess, onBackToStore }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password) return

    setLoading(true)
    setError('')

    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'بيانات الدخول غير صحيحة.')
      }
      onLoginSuccess(data.token)
    } catch (err) {
      setError(
        err.message === 'Failed to fetch'
          ? 'تعذر الاتصال بخادم الطلبات. تأكد من تشغيل npm run server.'
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-icon">
          <Lock size={20} />
        </div>
        <h1>تسجيل الدخول</h1>
        <p className="login-sub">لوحة إدارة طلبات MatePad Aura</p>

        <form className="login-form" onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div className="field">
            <label htmlFor="admin-user">اسم المستخدم</label>
            <input
              id="admin-user"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="أدخل اسم المستخدم"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="admin-pass">كلمة المرور</label>
            <input
              id="admin-pass"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '0.82rem' }}
            disabled={loading}
          >
            {loading ? 'جاري التحقق...' : 'دخول إلى اللوحة'}
          </button>
        </form>

        <button
          type="button"
          className="back-link"
          onClick={onBackToStore}
        >
          العودة إلى المتجر
        </button>
      </div>
    </div>
  )
}
