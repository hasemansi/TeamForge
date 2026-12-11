import { useEffect, useState } from 'react'
import api from '../api'

export default function AdminPage() {
  const [dashboard, setDashboard] = useState(null)
  const [users, setUsers] = useState([])
  const [projects, setProjects] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    try {
      const [dashboardResponse, userResponse, projectResponse] = await Promise.all([
        api.get('/admin/dashboard'), api.get('/admin/users'), api.get('/admin/projects')
      ])
      setDashboard(dashboardResponse.data)
      setUsers(userResponse.data)
      setProjects(projectResponse.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load admin data.')
    }
  }

  useEffect(() => { load() }, [])

  const setEnabled = async user => {
    try {
      await api.put(`/admin/users/${user.id}/enabled`, { enabled: !user.enabled })
      setNotice(`User ${user.enabled ? 'disabled' : 'enabled'}.`)
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update user.')
    }
  }

  const removeUser = async user => {
    if (!window.confirm(`Delete user "${user.name}"?`)) return
    try {
      await api.delete(`/admin/users/${user.id}`)
      setNotice('User deleted.')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete user.')
    }
  }

  const removeProject = async project => {
    if (!window.confirm(`Delete project "${project.title}"?`)) return
    try {
      await api.delete(`/admin/projects/${project.id}`)
      setNotice('Project deleted.')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete project.')
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {notice && <p role="status" className="text-green-700">{notice}</p>}
      {dashboard && <section className="grid gap-4 sm:grid-cols-3">
        {[['Users', dashboard.users], ['Projects', dashboard.projects], ['Open projects', dashboard.openProjects]].map(([label, value]) =>
          <div key={label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-teal-950">{value}</p>
          </div>)}
      </section>}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b px-5 py-4 text-lg font-bold text-slate-900">Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th></tr></thead>
            <tbody>{users.map(user => <tr key={user.id} className="border-t"><td className="px-5 py-3 font-medium">{user.name}</td><td className="px-5 py-3">{user.email}</td><td className="px-5 py-3">{user.role}</td><td className="px-5 py-3">{user.enabled ? 'Enabled' : 'Disabled'}</td><td className="px-5 py-3">
              {user.role !== 'ADMIN' && <div className="flex gap-3"><button onClick={() => setEnabled(user)} className="text-teal-700 underline">{user.enabled ? 'Disable' : 'Enable'}</button><button onClick={() => removeUser(user)} className="text-red-700 underline">Delete</button></div>}
            </td></tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b px-5 py-4 text-lg font-bold text-slate-900">Projects</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600"><tr><th className="px-5 py-3">Title</th><th className="px-5 py-3">Owner</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Action</th></tr></thead>
            <tbody>{projects.map(project => <tr key={project.id} className="border-t"><td className="px-5 py-3 font-medium">{project.title}</td><td className="px-5 py-3">{project.ownerName}</td><td className="px-5 py-3">{project.status}</td><td className="px-5 py-3"><button onClick={() => removeProject(project)} className="text-red-700 underline">Delete</button></td></tr>)}</tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
