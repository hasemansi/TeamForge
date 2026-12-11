import { useEffect, useState } from 'react'
import api from '../api'

export default function SuggestionsPage() {
  const [suggestions, setSuggestions] = useState([])
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const [suggestionResponse, projectResponse] = await Promise.all([
        api.get('/suggestions', { params: projectId ? { projectId } : {} }),
        projects.length ? Promise.resolve({ data: projects }) : api.get('/projects')
      ])
      setSuggestions(suggestionResponse.data)
      setProjects(projectResponse.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load teammate suggestions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [projectId])

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Teammate suggestions</h2>
          <p className="mt-1 text-sm text-slate-600">Find people whose skills match your profile or a project.</p>
        </div>
        <label className="text-sm font-medium text-slate-700">Match against
          <select className="mt-1 block min-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={projectId} onChange={event => setProjectId(event.target.value)}>
            <option value="">My profile skills</option>
            {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
          </select>
        </label>
      </div>

      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {loading ? <p className="mt-6 text-slate-600">Finding teammates…</p>
        : suggestions.length === 0 ? <p className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-slate-600">No matching teammates found.</p>
        : <section className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {suggestions.map(person => <article key={person.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-teal-100 font-bold text-teal-900">
                {person.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()}
              </span>
              <div>
                <h3 className="font-semibold text-slate-900">{person.name}</h3>
                <p className="text-sm font-medium text-teal-700">{person.matchCount} matching skill{person.matchCount === 1 ? '' : 's'}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">{person.bio || 'No bio provided.'}</p>
            {person.availability && <p className="mt-2 text-sm text-slate-500">Available: {person.availability}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              {person.skills.map(skill => <span key={skill} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{skill}</span>)}
            </div>
          </article>)}
        </section>}
    </div>
  )
}
