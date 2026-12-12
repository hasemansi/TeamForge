import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import api from './api'
import AuthPage from './pages/AuthPage.jsx'
import Home from './pages/Home.jsx'
import ProfilePage from './pages/ProfilePage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'
import SuggestionsPage from './pages/SuggestionsPage.jsx'
import TasksPage from './pages/TasksPage.jsx'
import CollaborationPage from './pages/CollaborationPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import LandingPage from './pages/LandingPage.jsx'
import AppLayout from './components/AppLayout.jsx'

export default function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!localStorage.getItem('token'))

  useEffect(() => {
    if (!loading) return
    api.get('/auth/me').then(r => setUser(r.data))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false))
  }, [])

  const signIn = ({ token, user }) => { localStorage.setItem('token', token); setUser(user) }
  const signOut = async () => {
    try { await api.post('/auth/logout') } finally { localStorage.removeItem('token'); setUser(null) }
  }

  if (loading) return <p className="p-8">Loading your account…</p>
  const guest = page => user ? <Navigate to="/" /> : page
  const workspace = page => user
    ? <AppLayout user={user} onSignOut={signOut}>{page}</AppLayout>
    : <Navigate to="/login" />
  return (
    <Routes>
      <Route path="/" element={user ? workspace(<Home user={user} />) : <LandingPage />} />
      <Route path="/login" element={guest(<AuthPage key="login" onAuth={signIn} />)} />
      <Route path="/register" element={guest(<AuthPage key="register" register onAuth={signIn} />)} />
      <Route path="/profile" element={workspace(
        <ProfilePage onProfileSaved={profile => setUser(current => ({ ...current, name: profile.name }))} />
      )} />
      <Route path="/projects" element={workspace(<ProjectsPage user={user} />)} />
      <Route path="/suggestions" element={workspace(<SuggestionsPage />)} />
      <Route path="/tasks" element={workspace(<TasksPage />)} />
      <Route path="/collaboration" element={workspace(<CollaborationPage user={user} />)} />
      {user?.role === 'ADMIN' && <Route path="/admin" element={workspace(<AdminPage />)} />}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
