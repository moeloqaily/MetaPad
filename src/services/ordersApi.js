import { apiUrl } from '../config/api'

async function request(path, options = {}) {
  const res = await fetch(apiUrl(path), options)
  const data = await res.json().catch(() => ({}))
  return { res, data }
}

function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }
}

export function loginAdmin(username, password) {
  return request('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  })
}

export function verifyAdminSession(token) {
  return request('/api/auth/me', {
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function logoutAdmin(token) {
  return request('/api/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  })
}

export function createOrder(payload) {
  return request('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export function listOrders(token) {
  return request('/api/orders', {
    headers: authHeaders(token),
  })
}

export function updateOrder(token, orderId, payload) {
  return request(`/api/orders?id=${encodeURIComponent(orderId)}`, {
    method: 'PATCH',
    headers: authHeaders(token),
    body: JSON.stringify({ id: orderId, ...payload }),
  })
}

export function removeOrder(token, orderId) {
  return request(`/api/orders?id=${encodeURIComponent(orderId)}`, {
    method: 'DELETE',
    headers: authHeaders(token),
  })
}
