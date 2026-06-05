import { useNavigate } from 'react-router-dom'
import { logout } from '../utils/api'

export default function Nav({ user, onLogout }) {
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    onLogout()
  }

  return (
    <nav style={styles.nav}>
      <button style={styles.brand} onClick={() => navigate('/')}>
        <svg width="22" height="22" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="7" fill="#0071e3"/>
          <path d="M8 22L14 10l4 8 3-5 5 9H8z" fill="white" opacity="0.9"/>
        </svg>
        <span style={styles.brandText}>Trackr</span>
      </button>
      <div style={styles.right}>
        {user && <span style={styles.userLabel}>{user.first_name || user.email}</span>}
        <button style={styles.logoutBtn} onClick={handleLogout}>Sign out</button>
      </div>
    </nav>
  )
}

const styles = {
  nav: { position: 'sticky', top: 0, background: 'rgba(255,255,255,0.85)', backdropFilter: 'saturate(180%) blur(20px)', borderBottom: '1px solid rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', height: 52, zIndex: 100 },
  brand: { display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  brandText: { fontSize: 17, fontWeight: 600, color: '#1d1d1f', letterSpacing: '-0.3px' },
  right: { display: 'flex', alignItems: 'center', gap: 16 },
  userLabel: { fontSize: 14, color: '#6e6e73' },
  logoutBtn: { background: 'none', border: '1.5px solid #d2d2d7', borderRadius: 50, padding: '5px 14px', fontSize: 13, color: '#1d1d1f', cursor: 'pointer', transition: 'all 0.2s', fontFamily: 'inherit' },
}
