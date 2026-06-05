import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../utils/api'

export default function ProjectsList() {
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [showForm, setShowForm] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    api.get('/projects')
      .then(data => { setProjects(data); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  async function createProject(e) {
    e.preventDefault()
    setCreating(true)
    try {
      const p = await api.post('/projects', { project: form })
      setProjects(prev => [p, ...prev])
      setForm({ name: '', description: '' })
      setShowForm(false)
    } catch (err) { alert(err.message) }
    finally { setCreating(false) }
  }

  if (loading) return <div style={styles.empty}>Loading…</div>

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.heading}>Projects</h1>
          <p style={styles.sub}>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
        </div>
        <button style={styles.primaryBtn} onClick={() => setShowForm(v => !v)}>
          {showForm ? 'Cancel' : '+ New Project'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={createProject} style={styles.createForm}>
          <input style={styles.input} placeholder="Project name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} required autoFocus />
          <textarea style={{...styles.input, resize: 'none', height: 80}} placeholder="Description (optional)" value={form.description} onChange={e => setForm(f => ({...f, description: e.target.value}))} />
          <div style={styles.formActions}>
            <button style={styles.primaryBtn} type="submit" disabled={creating}>{creating ? 'Creating…' : 'Create project'}</button>
          </div>
        </form>
      )}

      {projects.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={styles.emptyText}>No projects yet. Create your first project above.</p>
        </div>
      ) : (
        <div style={styles.grid}>
          {projects.map(p => (
            <div key={p.id} style={styles.card} onClick={() => navigate(`/projects/${p.id}`)}>
              <div style={styles.cardTop}>
                <span style={styles.cardIcon}>{p.name.charAt(0).toUpperCase()}</span>
              </div>
              <h2 style={styles.cardTitle}>{p.name}</h2>
              {p.description && <p style={styles.cardDesc}>{p.description}</p>}
              <div style={styles.cardMeta}>
                <span style={styles.metaChip}>{p.issues_count ?? 0} issues</span>
                <span style={styles.ownerChip}>{p.owner?.first_name || p.owner?.email || 'you'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '48px 32px' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 40 },
  heading: { fontSize: 34, fontWeight: 700, color: '#1d1d1f', margin: 0, letterSpacing: '-0.8px' },
  sub: { fontSize: 14, color: '#6e6e73', margin: '4px 0 0' },
  primaryBtn: { background: '#0071e3', color: 'white', border: 'none', borderRadius: 50, padding: '10px 22px', fontSize: 14, fontWeight: 600, cursor: 'pointer', transition: 'background 0.2s', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  createForm: { background: 'white', borderRadius: 16, padding: 28, marginBottom: 36, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: '12px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontSize: 15, fontFamily: 'inherit', outline: 'none', color: '#1d1d1f', background: '#fafafa', boxSizing: 'border-box', width: '100%' },
  formActions: { display: 'flex', justifyContent: 'flex-end' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  card: { background: 'white', borderRadius: 16, padding: 28, cursor: 'pointer', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', transition: 'transform 0.2s, box-shadow 0.2s', ':hover': { transform: 'translateY(-2px)' } },
  cardTop: { marginBottom: 16 },
  cardIcon: { display: 'inline-flex', width: 44, height: 44, background: '#f0f7ff', borderRadius: 12, alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: '#0071e3' },
  cardTitle: { fontSize: 18, fontWeight: 600, color: '#1d1d1f', margin: '0 0 8px', letterSpacing: '-0.3px' },
  cardDesc: { fontSize: 14, color: '#6e6e73', margin: '0 0 16px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
  cardMeta: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  metaChip: { fontSize: 12, color: '#6e6e73', background: '#f5f5f7', borderRadius: 50, padding: '3px 10px' },
  ownerChip: { fontSize: 12, color: '#0071e3', background: '#f0f7ff', borderRadius: 50, padding: '3px 10px' },
  emptyState: { textAlign: 'center', padding: '80px 0' },
  emptyText: { color: '#6e6e73', fontSize: 16 },
  empty: { padding: 80, textAlign: 'center', color: '#6e6e73' },
}
