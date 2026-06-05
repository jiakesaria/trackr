import { useState } from 'react'

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ email: '', password: '', password_confirmation: '', first_name: '', last_name: '' })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function submit(e) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const path = mode === 'login' ? '/api/v1/users/sign_in' : '/api/v1/users'
      const body = mode === 'login'
        ? { email: form.email, password: form.password }
        : { email: form.email, password: form.password, password_confirmation: form.password_confirmation, first_name: form.first_name, last_name: form.last_name }

      const res = await fetch(path, {
        method: mode === 'login' ? 'POST' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: body }),
      })

      const json = await res.json()
      if (!res.ok) throw new Error(JSON.stringify(json.errors || json))

      localStorage.setItem('access-token', res.headers.get('access-token'))
      localStorage.setItem('client', res.headers.get('client'))
      localStorage.setItem('uid', res.headers.get('uid'))
      localStorage.setItem('token-type', res.headers.get('token-type') || 'Bearer')

      onLogin(json.user || json.data || json)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.card}>
        <div style={styles.logo}>
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#0071e3"/>
            <path d="M8 22L14 10l4 8 3-5 5 9H8z" fill="white" opacity="0.9"/>
          </svg>
          <span style={styles.logoText}>Trackr</span>
        </div>
        <h1 style={styles.title}>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>
        <form onSubmit={submit} style={styles.form}>
          {mode === 'signup' && (
            <div style={styles.row}>
              <input style={styles.input} placeholder="First name" value={form.first_name} onChange={e => update('first_name', e.target.value)} />
              <input style={styles.input} placeholder="Last name" value={form.last_name} onChange={e => update('last_name', e.target.value)} />
            </div>
          )}
          <input style={styles.input} type="email" placeholder="Email" value={form.email} onChange={e => update('email', e.target.value)} required />
          <input style={styles.input} type="password" placeholder="Password" value={form.password} onChange={e => update('password', e.target.value)} required />
          {mode === 'signup' && (
            <input style={styles.input} type="password" placeholder="Confirm password" value={form.password_confirmation} onChange={e => update('password_confirmation', e.target.value)} required />
          )}
          {error && <p style={styles.error}>{error}</p>}
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <p style={styles.toggle}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button style={styles.link} onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  )
}

const styles = {
  overlay: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f7' },
  card: { background: 'white', borderRadius: 18, padding: '48px 44px', width: 400, boxShadow: '0 4px 32px rgba(0,0,0,0.1)' },
  logo: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32 },
  logoText: { fontSize: 20, fontWeight: 600, color: '#1d1d1f', letterSpacing: '-0.3px' },
  title: { fontSize: 28, fontWeight: 700, color: '#1d1d1f', margin: '0 0 28px', letterSpacing: '-0.5px' },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  row: { display: 'flex', gap: 12 },
  input: { width: '100%', padding: '12px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontSize: 15, fontFamily: 'inherit', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box', color: '#1d1d1f', background: '#fafafa' },
  btn: { marginTop: 8, padding: '13px', borderRadius: 50, background: '#0071e3', color: 'white', border: 'none', fontSize: 15, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', fontFamily: 'inherit' },
  error: { color: '#d93025', fontSize: 13, margin: 0 },
  toggle: { textAlign: 'center', marginTop: 20, color: '#6e6e73', fontSize: 14 },
  link: { background: 'none', border: 'none', color: '#0071e3', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit', padding: 0 },
}
