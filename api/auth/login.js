import { createToken, setCors, verifyCredentials } from '../_lib/store.js'

function parseJsonBody(raw) {
  if (!raw) return {}
  if (typeof raw === 'object') return raw
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export default function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = parseJsonBody(req.body)
  if (body === null) {
    return res.status(400).json({ error: 'تعذر قراءة بيانات تسجيل الدخول.' })
  }

  const username = String(body.username || '').trim()
  const password = String(body.password || '')

  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' })
  }

  const token = createToken(username)
  return res.status(200).json({ token, username })
}
