import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { api } from '../utils/api'

const STATUS_COLORS = { open: '#34c759', in_progress: '#ff9f0a', closed: '#8e8e93' }
const PRIORITY_COLORS = { low: '#34c759', medium: '#ff9f0a', high: '#ff453a', critical: '#ff2d55' }

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [issues, setIssues] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showIssueForm, setShowIssueForm] = useState(false)
  const [issueForm, setIssueForm] = useState({ title: '', description: '', priority: 'medium', status: 'open', assignee_id: '' })
  const [creating, setCreating] = useState(false)
  const [filter, setFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [editingProject, setEditingProject] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)
  const [members, setMembers] = useState([])
  const [showAddMember, setShowAddMember] = useState(false)
  const [memberForm, setMemberForm] = useState({ user_id: '', role: 'member' })
  const [addingMember, setAddingMember] = useState(false)
  const [currentUserId, setCurrentUserId] = useState(null)

  useEffect(() => {
    const uid = parseInt(localStorage.getItem('user_id') || '0', 10)
    Promise.all([
      api.get(`/projects/${id}`),
      api.get(`/projects/${id}/issues`),
      api.get('/users'),
      api.get(`/projects/${id}/memberships`),
    ]).then(([proj, iss, u, mems]) => {
      setProject(proj)
      setIssues(iss)
      setUsers(u)
      setMembers(mems)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [id])

  function startEditProject() {
    setEditForm({ name: project.name, description: project.description || '' })
    setEditingProject(true)
  }

  async function saveProject(e) {
    e.preventDefault()
    setSaving(true)
    try {
      const updated = await api.patch(`/projects/${id}`, { project: editForm })
      setProject(prev => ({ ...prev, ...updated }))
      setEditingProject(false)
    } catch (err) { alert(err.message) }
    finally { setSaving(false) }
  }

  async function addMember(e) {
    e.preventDefault()
    setAddingMember(true)
    try {
      const m = await api.post(`/projects/${id}/memberships`, { membership: memberForm })
      setMembers(prev => [...prev, m])
      setMemberForm({ user_id: '', role: 'member' })
      setShowAddMember(false)
    } catch (err) { alert(err.message) }
    finally { setAddingMember(false) }
  }

  async function changeMemberRole(membershipId, role) {
    const m = await api.patch(`/projects/${id}/memberships/${membershipId}`, { membership: { role } })
    setMembers(prev => prev.map(x => x.id === membershipId ? m : x))
  }

  async function removeMember(membershipId) {
    await api.delete(`/projects/${id}/memberships/${membershipId}`)
    setMembers(prev => prev.filter(x => x.id !== membershipId))
  }

  async function createIssue(e) {
    e.preventDefault()
    setCreating(true)
    try {
      const body = { ...issueForm }
      if (!body.assignee_id) delete body.assignee_id
      const issue = await api.post(`/projects/${id}/issues`, { issue: body })
      setIssues(prev => [issue, ...prev])
      setProject(prev => ({ ...prev, issues_count: (prev.issues_count || 0) + 1 }))
      setIssueForm({ title: '', description: '', priority: 'medium', status: 'open', assignee_id: '' })
      setShowIssueForm(false)
    } catch (err) { alert(err.message) }
    finally { setCreating(false) }
  }

  if (loading) return <div style={styles.empty}>Loading…</div>
  if (!project) return <div style={styles.empty}>Project not found.</div>

  const filtered = issues
    .filter(i => filter === 'all' || i.status === filter)
    .filter(i => priorityFilter === 'all' || i.priority === priorityFilter)

  const isOwner = project.owner_id === project.owner?.id
  // derive from the owner object — we know owner.id from the project payload
  const memberUserIds = new Set(members.map(m => m.user.id))
  const addableUsers = users.filter(u => u.id !== project.owner_id && !memberUserIds.has(u.id))
  const userName = u => (u.first_name ? `${u.first_name} ${u.last_name}`.trim() : u.email)

  return (
    <div style={styles.page}>
      <div style={styles.breadcrumb}>
        <Link to="/" style={styles.breadLink}>Projects</Link>
        <span style={styles.breadSep}>/</span>
        <span style={styles.breadCurrent}>{project.name}</span>
      </div>

      {/* Project header */}
      {editingProject ? (
        <form onSubmit={saveProject} style={styles.editCard}>
          <input
            style={styles.editTitle}
            value={editForm.name}
            onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
            placeholder="Project name"
            required
            autoFocus
          />
          <textarea
            style={{ ...styles.input, resize: 'none', height: 72 }}
            value={editForm.description}
            onChange={e => setEditForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Description (optional)"
          />
          <div style={styles.editActions}>
            <button type="button" style={styles.ghostBtn} onClick={() => setEditingProject(false)}>Cancel</button>
            <button type="submit" style={styles.primaryBtn} disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</button>
          </div>
        </form>
      ) : (
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>{project.name}</h1>
            {project.description && <p style={styles.desc}>{project.description}</p>}
            <p style={styles.owner}>Owned by {project.owner?.first_name || project.owner?.email}</p>
          </div>
          <div style={styles.headerActions}>
            <button style={styles.ghostBtn} onClick={startEditProject}>Edit project</button>
            <button style={styles.primaryBtn} onClick={() => setShowIssueForm(v => !v)}>
              {showIssueForm ? 'Cancel' : '+ New Issue'}
            </button>
          </div>
        </div>
      )}

      {/* New issue form */}
      {showIssueForm && (
        <form onSubmit={createIssue} style={styles.createForm}>
          <input
            style={styles.input}
            placeholder="Issue title"
            value={issueForm.title}
            onChange={e => setIssueForm(f => ({ ...f, title: e.target.value }))}
            required
            autoFocus
          />
          <textarea
            style={{ ...styles.input, resize: 'none', height: 72 }}
            placeholder="Description (optional)"
            value={issueForm.description}
            onChange={e => setIssueForm(f => ({ ...f, description: e.target.value }))}
          />
          <div style={styles.formRow}>
            <select style={styles.select} value={issueForm.priority} onChange={e => setIssueForm(f => ({ ...f, priority: e.target.value }))}>
              <option value="low">Low priority</option>
              <option value="medium">Medium priority</option>
              <option value="high">High priority</option>
              <option value="critical">Critical</option>
            </select>
            <select style={styles.select} value={issueForm.status} onChange={e => setIssueForm(f => ({ ...f, status: e.target.value }))}>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="closed">Closed</option>
            </select>
            <select style={styles.select} value={issueForm.assignee_id} onChange={e => setIssueForm(f => ({ ...f, assignee_id: e.target.value }))}>
              <option value="">Unassigned</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.first_name ? `${u.first_name} ${u.last_name}`.trim() : u.email}</option>
              ))}
            </select>
            <button style={styles.primaryBtn} type="submit" disabled={creating}>{creating ? 'Creating…' : 'Create issue'}</button>
          </div>
        </form>
      )}

      {/* Members section */}
      <div style={styles.membersCard}>
        <div style={styles.membersHeader}>
          <div>
            <h2 style={styles.membersTitle}>Members</h2>
            <p style={styles.membersSub}>
              {members.length + 1} {members.length + 1 === 1 ? 'person' : 'people'} · owner + {members.length} {members.length === 1 ? 'member' : 'members'}
            </p>
          </div>
          <button style={styles.ghostBtn} onClick={() => setShowAddMember(v => !v)}>
            {showAddMember ? 'Cancel' : '+ Add member'}
          </button>
        </div>

        {/* Add member form */}
        {showAddMember && (
          <form onSubmit={addMember} style={styles.addMemberForm}>
            <select
              style={{ ...styles.select, flex: 1 }}
              value={memberForm.user_id}
              onChange={e => setMemberForm(f => ({ ...f, user_id: e.target.value }))}
              required
            >
              <option value="">Select a user…</option>
              {addableUsers.map(u => (
                <option key={u.id} value={u.id}>{userName(u)} — {u.email}</option>
              ))}
            </select>
            <select
              style={styles.select}
              value={memberForm.role}
              onChange={e => setMemberForm(f => ({ ...f, role: e.target.value }))}
            >
              <option value="member">Member</option>
              <option value="viewer">Viewer</option>
            </select>
            <button style={styles.primaryBtn} type="submit" disabled={addingMember || !memberForm.user_id}>
              {addingMember ? 'Adding…' : 'Add'}
            </button>
          </form>
        )}

        {/* Owner row */}
        <div style={styles.memberRow}>
          <div style={styles.memberAvatar}>
            {(project.owner?.first_name || project.owner?.email || '?').charAt(0).toUpperCase()}
          </div>
          <div style={styles.memberInfo}>
            <span style={styles.memberName}>{userName(project.owner)}</span>
            <span style={styles.memberEmail}>{project.owner?.email}</span>
          </div>
          <span style={{ ...styles.roleBadge, ...styles.roleBadgeOwner }}>owner</span>
        </div>

        {/* Member rows */}
        {members.map(m => (
          <div key={m.id} style={styles.memberRow}>
            <div style={styles.memberAvatar}>
              {(m.user.first_name || m.user.email || '?').charAt(0).toUpperCase()}
            </div>
            <div style={styles.memberInfo}>
              <span style={styles.memberName}>{userName(m.user)}</span>
              <span style={styles.memberEmail}>{m.user.email}</span>
            </div>
            <div style={styles.memberActions}>
              <select
                style={styles.roleSelect}
                value={m.role}
                onChange={e => changeMemberRole(m.id, e.target.value)}
              >
                <option value="member">Member</option>
                <option value="viewer">Viewer</option>
              </select>
              <button
                style={styles.removeBtn}
                onClick={() => removeMember(m.id)}
                title="Remove from project"
              >
                ✕
              </button>
            </div>
          </div>
        ))}

        {members.length === 0 && !showAddMember && (
          <p style={styles.membersEmpty}>No members yet. Add people to collaborate.</p>
        )}
      </div>

      {/* Filter toolbar */}
      <div style={styles.toolbar}>
        <div style={styles.filterRow}>
          <div style={styles.filters}>
            {['all', 'open', 'in_progress', 'closed'].map(s => (
              <button
                key={s}
                style={{ ...styles.filterBtn, ...(filter === s ? styles.filterActive : {}) }}
                onClick={() => setFilter(s)}
              >
                {s === 'all' ? 'All' : s === 'in_progress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
                {' '}<span style={styles.filterCount}>{s === 'all' ? issues.length : issues.filter(i => i.status === s).length}</span>
              </button>
            ))}
          </div>
          <div style={styles.filters}>
            {['all', 'low', 'medium', 'high', 'critical'].map(p => (
              <button
                key={p}
                style={{
                  ...styles.filterBtn,
                  ...(priorityFilter === p ? styles.filterActive : {}),
                  ...(p !== 'all' && priorityFilter === p ? { background: PRIORITY_COLORS[p] + '15', borderColor: PRIORITY_COLORS[p], color: PRIORITY_COLORS[p] } : {}),
                }}
                onClick={() => setPriorityFilter(p)}
              >
                {p === 'all' ? 'Any priority' : p.charAt(0).toUpperCase() + p.slice(1)}
                {' '}<span style={styles.filterCount}>{p === 'all' ? issues.length : issues.filter(i => i.priority === p).length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Issue list */}
      {filtered.length === 0 ? (
        <div style={styles.emptyState}><p style={styles.emptyText}>No issues match the current filters.</p></div>
      ) : (
        <div style={styles.issueList}>
          {filtered.map(issue => (
            <div key={issue.id} style={styles.issueRow} onClick={() => navigate(`/projects/${id}/issues/${issue.id}`)}>
              <div style={styles.issueLeft}>
                <span style={{ ...styles.statusDot, background: STATUS_COLORS[issue.status] || '#8e8e93' }} />
                <div>
                  <p style={styles.issueTitle}>{issue.title}</p>
                  <p style={styles.issueMeta}>
                    #{issue.id} · {new Date(issue.created_at).toLocaleDateString()}
                    {issue.assignee && ` · ${issue.assignee.first_name || issue.assignee.email}`}
                  </p>
                </div>
              </div>
              <div style={styles.issueRight}>
                <span style={{ ...styles.priorityChip, background: PRIORITY_COLORS[issue.priority] + '20', color: PRIORITY_COLORS[issue.priority] }}>
                  {issue.priority}
                </span>
                <span style={styles.statusChip}>{issue.status.replace('_', ' ')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

const styles = {
  page: { maxWidth: 960, margin: '0 auto', padding: '40px 32px' },
  breadcrumb: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 28, fontSize: 14 },
  breadLink: { color: '#0071e3', textDecoration: 'none' },
  breadSep: { color: '#d2d2d7' },
  breadCurrent: { color: '#6e6e73' },
  header: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 36 },
  heading: { fontSize: 30, fontWeight: 700, color: '#1d1d1f', margin: '0 0 6px', letterSpacing: '-0.6px' },
  desc: { fontSize: 15, color: '#6e6e73', margin: '0 0 6px', lineHeight: 1.5 },
  owner: { fontSize: 13, color: '#8e8e93', margin: 0 },
  headerActions: { display: 'flex', gap: 10, flexShrink: 0 },
  primaryBtn: { background: '#0071e3', color: 'white', border: 'none', borderRadius: 50, padding: '10px 22px', fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  ghostBtn: { background: 'none', border: '1.5px solid #d2d2d7', borderRadius: 50, padding: '9px 20px', fontSize: 14, color: '#1d1d1f', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' },
  editCard: { background: 'white', borderRadius: 16, padding: 28, marginBottom: 36, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: 12 },
  editTitle: { fontSize: 22, fontWeight: 700, color: '#1d1d1f', padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontFamily: 'inherit', outline: 'none', background: '#fafafa' },
  editActions: { display: 'flex', gap: 10, justifyContent: 'flex-end' },
  createForm: { background: 'white', borderRadius: 16, padding: 28, marginBottom: 28, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: 12 },
  input: { padding: '12px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontSize: 15, fontFamily: 'inherit', outline: 'none', color: '#1d1d1f', background: '#fafafa', boxSizing: 'border-box', width: '100%' },
  formRow: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  select: { padding: '10px 14px', borderRadius: 10, border: '1.5px solid #e0e0e0', fontSize: 14, fontFamily: 'inherit', background: '#fafafa', color: '#1d1d1f', outline: 'none', cursor: 'pointer' },
  toolbar: { marginBottom: 20 },
  filterRow: { display: 'flex', flexDirection: 'column', gap: 8 },
  filters: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  filterBtn: { background: 'none', border: '1.5px solid #e0e0e0', borderRadius: 50, padding: '6px 16px', fontSize: 13, color: '#6e6e73', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 6 },
  filterActive: { background: '#f0f7ff', borderColor: '#0071e3', color: '#0071e3' },
  filterCount: { background: '#e0e0e0', borderRadius: 50, padding: '1px 7px', fontSize: 11 },
  issueList: { background: 'white', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', overflow: 'hidden' },
  issueRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 24px', cursor: 'pointer', borderBottom: '1px solid #f5f5f7', transition: 'background 0.15s' },
  issueLeft: { display: 'flex', alignItems: 'center', gap: 14 },
  statusDot: { width: 9, height: 9, borderRadius: '50%', flexShrink: 0 },
  issueTitle: { fontSize: 15, fontWeight: 500, color: '#1d1d1f', margin: 0 },
  issueMeta: { fontSize: 12, color: '#8e8e93', margin: '3px 0 0' },
  issueRight: { display: 'flex', alignItems: 'center', gap: 8 },
  priorityChip: { fontSize: 12, fontWeight: 500, borderRadius: 50, padding: '3px 10px', textTransform: 'capitalize' },
  statusChip: { fontSize: 12, color: '#6e6e73', background: '#f5f5f7', borderRadius: 50, padding: '3px 10px', textTransform: 'capitalize' },
  emptyState: { textAlign: 'center', padding: '60px 0' },
  emptyText: { color: '#6e6e73' },
  empty: { padding: 80, textAlign: 'center', color: '#6e6e73' },
  membersCard: { background: 'white', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.08)', padding: '28px 28px 20px', marginTop: 40 },
  membersHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  membersTitle: { fontSize: 18, fontWeight: 700, color: '#1d1d1f', margin: 0 },
  membersSub: { fontSize: 13, color: '#8e8e93', marginLeft: 8 },
  addMemberForm: { background: '#f5f5f7', borderRadius: 12, padding: '16px 20px', marginBottom: 20, display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  memberRow: { display: 'flex', alignItems: 'center', gap: 14, padding: '14px 0', borderBottom: '1px solid #f5f5f7' },
  memberAvatar: { width: 38, height: 38, borderRadius: '50%', background: '#e8e8ed', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 600, color: '#6e6e73', flexShrink: 0 },
  memberInfo: { flex: 1 },
  memberName: { fontSize: 14, fontWeight: 600, color: '#1d1d1f', margin: 0 },
  memberEmail: { fontSize: 12, color: '#8e8e93', margin: '2px 0 0' },
  memberActions: { display: 'flex', alignItems: 'center', gap: 8 },
  roleSelect: { padding: '6px 10px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 13, fontFamily: 'inherit', background: '#fafafa', color: '#1d1d1f', outline: 'none', cursor: 'pointer' },
  removeBtn: { background: 'none', border: 'none', color: '#ff3b30', fontSize: 18, cursor: 'pointer', lineHeight: 1, padding: '2px 6px', borderRadius: 6, fontFamily: 'inherit' },
  roleBadge: { fontSize: 12, fontWeight: 600, borderRadius: 50, padding: '4px 12px', background: '#f0f7ff', color: '#0071e3', textTransform: 'capitalize' },
  roleBadgeOwner: { fontSize: 12, fontWeight: 600, borderRadius: 50, padding: '4px 12px', background: '#fff0f0', color: '#ff3b30', textTransform: 'capitalize' },
  membersEmpty: { textAlign: 'center', color: '#8e8e93', padding: '20px 0', fontSize: 14 },
}
