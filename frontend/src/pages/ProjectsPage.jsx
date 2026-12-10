import { useEffect, useState } from 'react'
import api from '../api'

const field = 'mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2'
const emptyForm = { title: '', description: '', requiredSkills: '' }

function projectRequestError(error, action) {
  const response = error.response
  if (response?.data?.message) return response.data.message
  if (response?.status === 401) return 'Your session has expired. Log out and sign in again.'
  if (response?.status === 403) return 'You do not have permission to manage this project.'
  if (response?.status === 404) return 'Project API endpoint not found. Restart the backend from the latest project source.'
  if (response) return `${action} (HTTP ${response.status}). Check the backend logs for details.`
  return 'Cannot reach the backend. Confirm Spring Boot is running on localhost:8080.'
}

export default function ProjectsPage({ user }) {
  const [projects, setProjects] = useState([])
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const loadProjects = async search => {
    setLoading(true)
    setError('')
    try {
      const { data } = await api.get('/projects', { params: search.trim() ? { q: search.trim() } : {} })
      setProjects(data)
    } catch (err) {
      setError(projectRequestError(err, 'Could not load projects'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadProjects('') }, [])

  const canCreate = user.role === 'OWNER' || user.role === 'ADMIN'
  const canManage = project => user.role === 'ADMIN' || project.ownerId === user.id

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const submit = async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    const body = {
      title: form.title,
      description: form.description,
      requiredSkills: form.requiredSkills.split(',').map(skill => skill.trim()).filter(Boolean)
    }
    try {
      if (editingId) {
        await api.put(`/projects/${editingId}`, body)
        setNotice('Project updated.')
      } else {
        await api.post('/projects', body)
        setNotice('Project created.')
      }
      resetForm()
      await loadProjects(query)
    } catch (err) {
      setError(projectRequestError(err, 'Could not save the project'))
    } finally {
      setBusy(false)
    }
  }

  const edit = project => {
    setEditingId(project.id)
    setForm({
      title: project.title,
      description: project.description || '',
      requiredSkills: project.requiredSkills.join(', ')
    })
    setNotice('')
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const remove = async project => {
    if (!window.confirm(`Delete "${project.title}"? This will also remove its project data.`)) return
    setError('')
    setNotice('')
    try {
      await api.delete(`/projects/${project.id}`)
      setNotice('Project deleted.')
      await loadProjects(query)
    } catch (err) {
      setError(projectRequestError(err, 'Could not delete the project'))
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
        {canCreate && <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-teal-950">{editingId ? 'Edit project' : 'Create a project'}</h2>
          <form onSubmit={submit} className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block font-medium">Title
              <input className={field} required maxLength={150} value={form.title}
                onChange={event => setForm({ ...form, title: event.target.value })} />
            </label>
            <label className="block font-medium">Required skills
              <input className={field} maxLength={2000} placeholder="Java, React, UI Design"
                value={form.requiredSkills}
                onChange={event => setForm({ ...form, requiredSkills: event.target.value })} />
              <span className="mt-1 block text-sm font-normal text-slate-500">Separate skills with commas (up to 30).</span>
            </label>
            <label className="block font-medium md:col-span-2">Description
              <textarea className={field} rows="3" maxLength={2000} value={form.description}
                onChange={event => setForm({ ...form, description: event.target.value })} />
            </label>
            <div className="flex gap-3 md:col-span-2">
              <button disabled={busy} className="rounded bg-amber-400 px-5 py-2 font-semibold text-teal-950 disabled:opacity-50">
                {busy ? 'Saving…' : editingId ? 'Save changes' : 'Create project'}
              </button>
              {editingId && <button type="button" onClick={resetForm} className="rounded border px-5 py-2">Cancel</button>}
            </div>
          </form>
        </section>}

        <form className="mt-6 flex gap-2" onSubmit={event => { event.preventDefault(); loadProjects(query) }}>
          <input className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2"
            aria-label="Search projects" placeholder="Search projects or skills"
            value={query} onChange={event => setQuery(event.target.value)} />
          <button className="rounded-lg bg-teal-900 px-4 py-2 font-semibold text-white hover:bg-teal-800">Search</button>
        </form>

        {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
        {notice && <p role="status" className="mt-4 text-green-700">{notice}</p>}
        {loading ? <p className="mt-6 text-slate-600">Loading projects…</p> : projects.length === 0
          ? <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">No projects found.</p>
          : <section className="mt-6 grid gap-4 md:grid-cols-2">
            {projects.map(project => <article key={project.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-semibold text-teal-950">{project.title}</h2>
                <span className="rounded bg-teal-50 px-2 py-1 text-sm text-teal-900">{project.status}</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">By {project.ownerName}</p>
              <p className="mt-3 whitespace-pre-wrap text-slate-700">{project.description || 'No description provided.'}</p>
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-slate-700">Required skills</h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.requiredSkills.length
                    ? project.requiredSkills.map(skill => <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{skill}</span>)
                    : <span className="text-sm text-slate-500">None specified</span>}
                </div>
              </div>
              {canManage(project) && <div className="mt-4 flex gap-4">
                <button onClick={() => edit(project)} className="text-teal-800 underline">Edit</button>
                <button onClick={() => remove(project)} className="text-red-700 underline">Delete</button>
              </div>}
            </article>)}
          </section>}
    </div>
  )
}
