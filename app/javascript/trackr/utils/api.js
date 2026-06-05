const BASE = '/api/v1'

function getHeaders() {
  const token = localStorage.getItem('access-token')
  const client = localStorage.getItem('client')
  const uid = localStorage.getItem('uid')
  const tokenType = localStorage.getItem('token-type') || 'Bearer'
  return {
    'Content-Type': 'application/json',
    'access-token': token || '',
    client: client || '',
    uid: uid || '',
    'token-type': tokenType,
  }
}

function saveAuthHeaders(headers) {
  const token = headers.get('access-token')
  if (token) {
    localStorage.setItem('access-token', token)
    if (headers.get('client')) localStorage.setItem('client', headers.get('client'))
    if (headers.get('uid')) localStorage.setItem('uid', headers.get('uid'))
    localStorage.setItem('token-type', headers.get('token-type') || 'Bearer')
    if (headers.get('expiry')) localStorage.setItem('expiry', headers.get('expiry'))
  }
}

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: getHeaders(),
    body: body ? JSON.stringify(body) : undefined,
  })
  saveAuthHeaders(res.headers)
  if (res.status === 204) return null
  const json = await res.json()
  if (!res.ok) throw new Error(JSON.stringify(json.errors || json))
  return json
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, body),
  patch: (path, body) => request('PATCH', path, body),
  delete: (path) => request('DELETE', path),
}

export function isLoggedIn() {
  return !!localStorage.getItem('access-token')
}

export function logout() {
  localStorage.removeItem('access-token')
  localStorage.removeItem('client')
  localStorage.removeItem('uid')
  localStorage.removeItem('token-type')
}
