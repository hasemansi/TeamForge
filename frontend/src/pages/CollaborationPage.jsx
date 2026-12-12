import { useEffect, useRef, useState } from 'react'
import api from '../api'

export default function CollaborationPage({ user }) {
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [messages, setMessages] = useState([])
  const [milestones, setMilestones] = useState([])
  const [teamMembers, setTeamMembers] = useState([])
  const [message, setMessage] = useState('')
  const [milestoneForm, setMilestoneForm] = useState({ title: '', description: '', dueDate: '', status: 'OPEN' })
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const chatEnd = useRef(null)

  useEffect(() => {
    api.get('/projects').then(response => {
      setProjects(response.data)
      if (response.data.length) setProjectId(String(response.data[0].id))
    }).catch(() => setError('Could not load projects.'))
  }, [])

  const loadCollaboration = async (silent = false) => {
    if (!projectId) {
      setLoading(false)
      return
    }
    if (!silent) setLoading(true)
    try {
      const [messageResponse, milestoneResponse, memberResponse] = await Promise.all([
        api.get(`/projects/${projectId}/messages`),
        api.get(`/projects/${projectId}/milestones`),
        api.get(`/projects/${projectId}/members`)
      ])
      setMessages(messageResponse.data)
      setMilestones(milestoneResponse.data)
      setTeamMembers(memberResponse.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load collaboration data.')
    } finally {
      if (!silent) setLoading(false)
    }
  }

  useEffect(() => {
    loadCollaboration()
    if (!projectId) return undefined
    const interval = window.setInterval(() => loadCollaboration(true), 5000)
    return () => window.clearInterval(interval)
  }, [projectId])

  useEffect(() => {
    chatEnd.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async event => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      await api.post(`/projects/${projectId}/messages`, { content: message })
      setMessage('')
      await loadCollaboration(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send message.')
    }
  }

  const resetMilestone = () => {
    setEditingId(null)
    setMilestoneForm({ title: '', description: '', dueDate: '', status: 'OPEN' })
  }

  const saveMilestone = async event => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      if (editingId) {
        await api.put(`/projects/${projectId}/milestones/${editingId}`, milestoneForm)
        setNotice('Milestone updated.')
      } else {
        await api.post(`/projects/${projectId}/milestones`, milestoneForm)
        setNotice('Milestone created.')
      }
      resetMilestone()
      await loadCollaboration(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save milestone.')
    }
  }

  const editMilestone = milestone => {
    setEditingId(milestone.id)
    setMilestoneForm({
      title: milestone.title,
      description: milestone.description || '',
      dueDate: milestone.dueDate,
      status: milestone.status
    })
  }

  const deleteMilestone = async milestone => {
    if (!window.confirm(`Delete milestone "${milestone.title}"?`)) return
    try {
      await api.delete(`/projects/${projectId}/milestones/${milestone.id}`)
      setNotice('Milestone deleted.')
      await loadCollaboration(true)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete milestone.')
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Team collaboration</h2>
          <p className="mt-1 text-sm text-slate-600">Chat with the team and track project milestones.</p>
        </div>
        <label className="text-sm font-medium text-slate-700">Project
          <select className="mt-1 block min-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={projectId} onChange={event => setProjectId(event.target.value)}>
            {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
          </select>
        </label>
      </div>

      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 text-green-700">{notice}</p>}
      {loading ? <p className="mt-6 text-slate-600">Loading collaboration…</p> : projectId && (
        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(320px,.7fr)]">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b px-5 py-4">
              <h3 className="font-bold text-slate-900">Project chat</h3>
              <p className="mt-1 text-xs text-slate-500">Updates automatically every 5 seconds.</p>
            </div>
            <div className="h-[420px] overflow-y-auto space-y-3 p-5">
              {messages.length === 0
                ? <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">No messages yet. Start the conversation.</p>
                : messages.map(item => <div key={item.id}
                    className={`max-w-[85%] rounded-lg px-4 py-3 ${item.senderId === user.id ? 'ml-auto bg-teal-900 text-white' : 'mr-auto bg-slate-100 text-slate-900'}`}>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-bold">{item.senderId === user.id ? 'You' : item.senderName}</span>
                      <span className={`text-[11px] ${item.senderId === user.id ? 'text-teal-100' : 'text-slate-500'}`}>
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{item.content}</p>
                  </div>)}
              <div ref={chatEnd} />
            </div>
            <form onSubmit={sendMessage} className="flex gap-2 border-t p-4">
              <input className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2"
                required maxLength={2000} placeholder="Write a message…"
                value={message} onChange={event => setMessage(event.target.value)} />
              <button className="rounded-lg bg-teal-900 px-4 py-2 font-semibold text-white">Send</button>
            </form>
          </section>

          <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">Team members</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {teamMembers.map(member => <span key={member.id}
                  className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
                  {member.name}{member.owner ? ' · Owner' : ''}
                </span>)}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">{editingId ? 'Edit milestone' : 'Add milestone'}</h3>
              <form onSubmit={saveMilestone} className="mt-4 space-y-3">
                <input className="w-full rounded border border-slate-300 px-3 py-2" required maxLength={150}
                  placeholder="Milestone title" value={milestoneForm.title}
                  onChange={event => setMilestoneForm({ ...milestoneForm, title: event.target.value })} />
                <textarea className="w-full rounded border border-slate-300 px-3 py-2" rows="2" maxLength={1000}
                  placeholder="Description" value={milestoneForm.description}
                  onChange={event => setMilestoneForm({ ...milestoneForm, description: event.target.value })} />
                <div className="grid grid-cols-2 gap-3">
                  <input type="date" className="rounded border border-slate-300 px-3 py-2" required
                    value={milestoneForm.dueDate}
                    onChange={event => setMilestoneForm({ ...milestoneForm, dueDate: event.target.value })} />
                  <select className="rounded border border-slate-300 px-3 py-2" value={milestoneForm.status}
                    onChange={event => setMilestoneForm({ ...milestoneForm, status: event.target.value })}>
                    <option value="OPEN">Open</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
                <div className="flex gap-2">
                  <button className="rounded bg-teal-900 px-4 py-2 text-sm font-semibold text-white">
                    {editingId ? 'Save milestone' : 'Add milestone'}
                  </button>
                  {editingId && <button type="button" onClick={resetMilestone}
                    className="rounded border px-4 py-2 text-sm">Cancel</button>}
                </div>
              </form>

              <div className="mt-5 space-y-3">
                {milestones.length === 0
                  ? <p className="text-sm text-slate-500">No milestones added.</p>
                  : milestones.map(milestone => <article key={milestone.id}
                      className="rounded-lg border border-slate-200 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-semibold text-slate-900">{milestone.title}</h4>
                          {milestone.description && <p className="mt-1 text-sm text-slate-600">{milestone.description}</p>}
                          <p className="mt-2 text-xs font-medium text-slate-500">
                            Due {new Date(`${milestone.dueDate}T00:00:00`).toLocaleDateString()}
                            {' · '}{milestone.status === 'DONE' ? 'Completed' : 'Open'}
                          </p>
                        </div>
                        <span className={`mt-0.5 h-3 w-3 rounded-full ${milestone.status === 'DONE' ? 'bg-green-500' : milestone.dueDate < new Date().toISOString().slice(0, 10) ? 'bg-red-500' : 'bg-amber-400'}`} />
                      </div>
                      <div className="mt-3 flex gap-3 text-sm">
                        <button onClick={() => editMilestone(milestone)} className="text-teal-700 underline">Edit</button>
                        <button onClick={() => deleteMilestone(milestone)} className="text-red-700 underline">Delete</button>
                      </div>
                    </article>)}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  )
}
