import { setCors } from '../_lib/store.js'

export default function handler(req, res) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(204).end()
  return res.status(200).json({ ok: true })
}
