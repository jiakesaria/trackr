import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../utils/api'

const STATUS_COLORS = { open: '#34c759', in_progress: '#ff9f0a', closed: '#8e8e93' }
const PRIORITY_COLORS = { low: '#34c759', medium: '#ff9f0a', high: '#ff453a', critical: '#ff2d55' }

export default function IssueDetail() {
  const { projectId, issueId } = useParams()
  const [issue, setIssue] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentBody, setCommentBody] = useState('')
  const [logHours, setLogHours] = useState('')
  const [logNote, setLogNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loggingTime, setLoggingTime] = useState(false)
  const [activeTab, setActiveTab] = useState('comments')
  const [editing, setEditing] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    Promise.all([
      api.get(`/projects/${projectId}/issues/${issueId}`),
      api.get('/users'),
    ]).then(([iss, u]) => {
      setIssue(iss)
      setUsers(u)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [projectId, issueId])

  function startEdit() {
    setEditForm({
      title: issue.title,
      description: issue.description || '',
      status: issue.status,
      priority: issue.priority,
      assignee_id: issue.assignee?.id || '',
    })
    setEditing(true)
  }

  async function saveIssue(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const body = { ...editForm }
      if (!body.assignee_id) body.assignee_id = null
      const updated = await api.patch(`/projects/${projectId}/issues/${issueId}`, { issue: body })
      setIssue(prev => ({ ...prev, ...updated }))
      setEditing(false)
    } catch (err) { alert(err.message) }
    finally { setSaving(false) }
  }

  async function updateField(field, value) {
    const updated = await api.patch(`/projects/${projectId}/issues/${issueId}`, { issue: { [field]: value } })
    setIssue(prev => ({ ...prev, ...updated }))
  }

  async function submitComment(e) {
    e.preventDefault()
    if (!commentBody.trim()) return
    setSubmitting(true)
    try {
      const comment = await api.post(`/projects/${projectId}/issues/${issueId}/comments`, { comment: { body: commentBody } })
      setIssue(prev => ({ ...prev, comments: [...(prev.comments || []), comment] }))
      setCommentBody('')
    } catch (err) { alert(err.message) }
    finally { setSubmitting(false) }
  }

  async function submitTimeLog(e) {
    e.preventDefault()
    if (!logHours) return
    setLoggingTime(true)
    try {
      const tl = await api.post(`/projects/${projectId}/issues/${issueId}/time_logs`, { time_log: { hours: logHours, note: logNote } })
      setIssue(prev => ({ ...prev, time_logs: [...(prev.time_logs || []), tl] }))
      setLogHours('')
      setLogNote('')
    } catch (err) { alert(err.message) }
    finally { setLoggingTime(false) }
  }

  if (loading) return <div style={styles.empty}>Loading…</div>
  if (!issue) return <div style={styles.empty}>Issue not found.</div>

  const totalHours = (issue.time_logs || []).reduce((s, t) => s + parseFloat(t.hours), 0)
  const assigneeName = u => u ? (u.first_name ? `${u.first_name} ${u.last_name}`.trim() : u.email) : 'Unassigned'

  return (
    <div style={styles.page}>
      <div style={styles.breadcrumb}>
        <Link to="/" style={styles.breadLink}>Projects</Link>
        <span style={styles.breadSep}>/</span>
        <Link to={`/projects/${projectId}`} style={styles.breadLink}>Project</Link>
        <span style={styles.breadSep}>/</span>
        <span style={styles.breadCurrent}>#{issue.id}</span>
      </div>

      <div style={styles.layout}>
        {/* Main column */}
        <div style={styles.main}>

          {editing ? (
            <form onSubmit={saveIssue} style={styles.editCard}>
              <input
                style={styles.editTitleInput}
                value={editForm.title}
                onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Issue title"
                required
                autoFocus
              />
              <textarea
                style={{ ...styles.input, resize: 'none', height: 90 }}
                value={editForm.description}
                onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Description (optional)"
              />
              <div style={styles.editRow}>
                <select style={styles.select} value={editForm.status} onChange={e => setEditForm(f => ({ ...f, status: e.target.value }))}>
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="closed">Closed</option>
                </select>
                <select style={styles.select} value={editForm.priority} onChange={e => setEditForm(f => ({ ...f, priority: e.target.value }))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
                <select style={styles.select} value={editForm.assignee_id} onChange={e => setEditForm(f => ({ ...f, assignee_id: e.target.value }))}>
                  <option value="">Unassigned</option>
                  {users.map(u => (
                    <option key={u.id} value={u.id}>{u.first_name ? `${u.first_name} ${u.last_name}`.trim() : u.email}</option>
                  ))}
                </select>
              </div>
              <div style={styles.editActions}>
                <button type="button" style={styles.ghostBtn} onClick={() => setEditing(false)}>Cancel</button>
                <button type="submit" style={styles.primaryBtn} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
              </div>
            </form>
          ) : (
            <div style={styles.issueHeader}>
              <div style={styles.issueHeaderTop}>
                <h1 style={styles.heading}>{issue.title}</h1>
                <button style={styles.ghostBtn} onClick={startEdit}>Edit issue</button>
              </div>
              <div style={styles.badges}>
                <span style={{ ...styles.statusBadge, background: STATUS_COLORS[issue.status] + '20', color: STATUS_COLORS[issue.status] }}>
                  {issue.status.replace('_', ' ')}
                </span>
                <span style={{ ...styles.priorityBadge, background: PRIORITY_COLORS[issue.priority] + '20', color: PRIORITY_COLORS[issue.priority] }}>
                  {issue.priority}
                </span>
              </div>
              {issue.description && <p style={styles.desc}>{issue.description}</p>}
            </div>
          )}

          {/* Tabs */}
          <div style={styles.tabs}>
            {['comments', 'time_logs'].map(tab => (
              <button
                key={tab}
                style={{ ...styles.tab, ...(activeTab === tab ? styles.tabActive : {}) }}
                onClick={() => setActiveTab(tab)}
              >
                {tab === 'comments'
                  ? `Comments (${(issue.comments || []).length})`
                  : `Time Logs (${totalHours.toFixed(1)}h)`}
              </button>
            ))}
          </div>

          {/* Comments tab */}
          {activeTab === 'comments' && (
            <div>
              <div style={styles.commentList}>
                {(issue.comments || []).length === 0 && <p style={styles.emptyText}>No comments yet.</p>}
                {(issue.comments || []).map(c => (
                  <div key={c.id} style={styles.comment}>
                    <div style={styles.avatar}>{(c.user?.first_name || c.user?.email || '?').charAt(0).toUpperCase()}</div>
                    <div style={styles.commentBody}>
                      <div style={styles.commentMeta}>
                        <span style={styles.commentAuthor}>{c.user?.first_name || c.user?.email}</span>
                        <span style={styles.commentDate}>{new Date(c.created_at).toLocaleString()}</span>
                      </div>
                      <p style={styles.commentText}>{c.body}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={submitComment} style={styles.commentForm}>
                <textarea
                  style={{ ...styles.input, resize: 'none', height: 90 }}
                  placeholder="Add a comment…"
                  value={commentBody}
                  onChange={e => setCommentBody(e.target.value)}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button style={styles.primaryBtn} type="submit" disabled={submitting || !commentBody.trim()}>
                    {submitting ? 'Posting…' : 'Post comment'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Time logs tab */}
          {activeTab === 'time_logs' && (
            <div>
              <div style={styles.logList}>
                {(issue.time_logs || []).length === 0 && <p style={styles.emptyText}>No time logged yet.</p>}
                {(issue.time_logs || []).map(t => (
                  <div key={t.id} style={styles.logRow}>
                    <span style={styles.logHours}>{parseFloat(t.hours).toFixed(1)}h</span>
                    <div>
                      <p style={styles.logNote}>{t.note || 'No note'}</p>
                      <p style={styles.logMeta}>{t.user?.first_name || t.user?.email} · {new Date(t.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={submitTimeLog}>
                <div style={styles.logFormRow}>
                  <input
                    style={{ ...styles.input, width: 100 }}
                    type="number" min="0.1" step="0.1"
                    placeholder="Hours"
                    value={logHours}
                    onChange={e => setLogHours(e.target.value)}
                    required
                  />
                  <input
                    style={styles.input}
                    placeholder="Note (optional)"
                    value={logNote}
                    onChange={e => setLogNote(e.target.value)}
                  />
                  <button style={styles.primaryBtn} type="submit" disabled={loggingTime || !logHours}>
                    {loggingTime ? 'Logging…' : 'Log time'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.sideCard}>
            <h3 style={styles.sideTitle}>Details</h3>
            <div style={styles.sideRow}>
              <span style={styles.sideLabel}>Status</span>
              <select
                style={styles.sideSelect}
                value={issue.status}
                onChange={e => updateField('status', e.target.value)}
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div style={styles.sideRow}>
              <span style={styles.sideLabel}>Priority</span>
              <select
                style={styles.sideSelect}
                value={issue.priority}
                onChange={e => updateField('priority', e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div style={styles.sideRow}>
              <span style={styles.sideLabel}>Assignee</span>
              <select
                style={styles.sideSelect}
                value={issue.assignee?.id || ''}
                onChange={e => updateField('assignee_id', e.target.value || null)}
              >
                <option value="">Unassigned</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.first_name ? `${u.first_name} ${u.last_name}`.trim() : u.email}</option>
                ))}
              </select>
            </div>
            <div style={styles.sideRow}>
              <span style={styles.sideLabel}>Time logged</span>
              <span style={styles.sideValue}>{totalHours.toFixed(1)}h</span>
            </div>
            <div style={styles.sideRow}>
              <span style={styles.sideLabel}>Created</span>
              <span style={styles.sideValue}>{new Date(issue.created_at).toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  page: { maxWidth: 1100, margin: '0 auto', padding: '40px 32px' },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 28, fontSize: 14 },
  breadLink: { color: '#0071e3', textDecoration: 'none' },
  breadSep: { color: '#d2d2d7' },
  breadCurrent: { color: '#6e6e73' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 280px', gap: 32, alignItems: 'start' },
  main: {},
  issueHeader: { marginBottom: 24 },
  issueHeaderTop: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 10 },
  heading: { fontSize: 26, fontWeight: 700, color: '#1d1d1f', margin: 0, letterSpacing: '-0.4px', lineHeight: 1.2 },
  badges: { display: 'flex', gap: 8, marginBottom: 14 },
  statusBadge: { fontSize: 13, fontWeight: 500, borderRadius: 50, padding: '4px 12px', textTransform: 'capitalize' },
  priorityBadge: { fontSize: 13, fontWeight: 500, borderRadius: 50, padding: '4px 12px', textTransform: 'capitalize' },
  desc: { fontSize: 15, color: '#3d3d3f', lineHeight: 1.6, margin: 0 },
  editCard: { background: 'white', borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: 12 },
  editTitleInput: { fontSize: 20, fontWeight: 700, color: '#1d1d1f', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontFamily: 'inherit', outline: 'none', background: '#fafafa' },
  editRow: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  editActions: { display: 'flex', gap: 10, justifyContent: 'flex-end' },
  tabs: { display: 'flex', gap: 4, borderBottom: '1px solid #f0f0f0', marginBottom: 24 },
  tab: { background: 'none', border: 'none', borderBottom: '2px solid transparent', padding: '10px 16px', fontSize: 14, color: '#6e6e73', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', marginBottom: -1 },
  tabActive: { color: '#0071e3', borderBottomColor: '#0071e3', fontWeight: 600 },
  commentList: { display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 },
  comment: { display: 'flex', gap: 12 },
  avatar: { width: 34, height: 34, borderRadius: '50%', background: '#f0f7ff', color: '#0071e3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 },
  commentBody: { flex: 1, background: 'white', borderRadius: 12, padding: '12px 16px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  commentMeta: { display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 },
  commentAuthor: { fontSize: 13, fontWeight: 600, color: '#1d1d1f' },
  commentDate: { fontSize: 12, color: '#8e8e93' },
  commentText: { fontSize: 14, color: '#3d3d3f', margin: 0, lineHeight: 1.5 },
  commentForm: { display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: '12px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontSize: 14, fontFamily: 'inherit', outline: 'none', color: '#1d1d1f', background: '#fafafa', boxSizing: 'border-box', width: '100%' },
  primaryBtn: { background: '#0071e3', color: 'white', border: 'none', borderRadius: 50, padding: '10px 22px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  ghostBtn: { background: 'none', border: '1.5px solid #d2d2d7', borderRadius: 50, padding: '8px 18px', fontSize: 13, color: '#1d1d1f', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', flexShrink: 0 },
  logList: { display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 },
  logRow: { background: 'white', borderRadius: 12, padding: '14px 18px', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'center', gap: 16 },
  logHours: { fontSize: 20, fontWeight: 700, color: '#0071e3', minWidth: 44 },
  logNote: { fontSize: 14, color: '#1d1d1f', margin: 0 },
  logMeta: { fontSize: 12, color: '#8e8e93', margin: '3px 0 0' },
  logFormRow: { display: 'flex', gap: 10, alignItems: 'center' },
  select: { padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontSize: 14, fontFamily: 'inherit', background: '#fafafa', color: '#1d1d1f', outline: 'none', cursor: 'pointer' },
  emptyText: { color: '#8e8e93', fontSize: 14, padding: '16px 0' },
  sidebar: {},
  sideCard: { background: 'white', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
  sideTitle: { fontSize: 11, fontWeight: 600, color: '#8e8e93', margin: '0 0 18px', textTransform: 'uppercase', letterSpacing: '0.8px' },
  sideRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 8 },
  sideLabel: { fontSize: 13, color: '#6e6e73', flexShrink: 0 },
  sideValue: { fontSize: 13, color: '#1d1d1f', fontWeight: 500 },
  sideSelect: { fontSize: 12, color: '#1d1d1f', background: '#f5f5f7', border: 'none', borderRadius: 8, padding: '5px 10px', fontFamily: 'inherit', outline: 'none', cursor: 'pointer', maxWidth: 140 },
  empty: { padding: 80, textAlign: 'center', color: '#6e6e73' },
}
