import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { isLoggedIn } from './utils/api'
import Auth from './components/Auth'
import Nav from './components/Nav'
import ProjectsList from './pages/ProjectsList'
import ProjectDetail from './pages/ProjectDetail'
import IssueDetail from './pages/IssueDetail'

export default function App() {
  const [user, setUser] = useState(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (isLoggedIn()) {
      const uid = localStorage.getItem('uid')
      setUser({ email: uid })
    }
    setChecked(true)
  }, [])

  if (!checked) return null

  if (!user) return <Auth onLogin={u => setUser(u)} />

  return (
    <BrowserRouter>
      <Nav user={user} onLogout={() => setUser(null)} />
      <Routes>
        <Route path="/" element={<ProjectsList />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="/projects/:projectId/issues/:issueId" element={<IssueDetail />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  )
}
