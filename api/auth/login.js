import { createToken, setCors, verifyCredentials } from '../_lib/store.js'

export default function handler(req, res) {
  setCors(res)
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const username = String(body.username || '').trim()
  const password = String(body.password || '')

  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة.' })
  }

  const token = createToken(username)
  return res.status(200).json({ token, username })
}
