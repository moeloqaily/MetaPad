import {
  isUsingDefaultCredentials,
  setCors,
  verifyRequestAuth,
} from '../_lib/store.js'

export default function handler(req, res) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const session = verifyRequestAuth(req)
  if (!session) {
    return res.status(401).json({ error: 'غير مصرح.' })
  }

  return res.status(200).json({
    ok: true,
    username: session.u,
    usingDefaultCredentials: isUsingDefaultCredentials(),
  })
}
