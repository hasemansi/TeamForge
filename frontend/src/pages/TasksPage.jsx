import { useEffect, useState } from 'react'
import api from '../api'

const columns = [
  { status: 'TODO', title: 'To Do' },
  { status: 'IN_PROGRESS', title: 'In Progress' },
  { status: 'DONE', title: 'Done' }
]

export default function TasksPage() {
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('TODO')
  const [assigneeId, setAssigneeId] = useState(null)
  const [dueDate, setDueDate] = useState('')
  const [teamMembers, setTeamMembers] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/projects').then(response => {
      setProjects(response.data)
      if (response.data.length) setProjectId(String(response.data[0].id))
    }).catch(() => setError('Could not load projects.'))
  }, [])

  useEffect(() => {
    if (!projectId) { setLoading(false); return }
    setLoading(true)
    setError('')
    Promise.all([
      api.get(`/projects/${projectId}/tasks`),
      api.get(`/projects/${projectId}/members`)
    ])
      .then(([taskResponse, memberResponse]) => {
        setTasks(taskResponse.data)
        setTeamMembers(memberResponse.data)
      })
      .catch(err => setError(err.response?.data?.message || 'Could not load tasks.'))
      .finally(() => setLoading(false))
  }, [projectId])

  const reset = () => {
    setTitle('')
    setDescription('')
    setStatus('TODO')
    setAssigneeId(null)
    setDueDate('')
    setEditingId(null)
  }

  const submit = async event => {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      if (editingId) {
        await api.put(`/projects/${projectId}/tasks/${editingId}`, { title, description, status, assigneeId, dueDate: dueDate || null })
        setNotice('Task updated.')
      } else {
        await api.post(`/projects/${projectId}/tasks`, { title, description, status, assigneeId, dueDate: dueDate || null })
        setNotice('Task created.')
      }
      reset()
      const response = await api.get(`/projects/${projectId}/tasks`)
      setTasks(response.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save task.')
    }
  }

  const edit = task => {
    setEditingId(task.id)
    setTitle(task.title)
    setDescription(task.description || '')
    setStatus(task.status)
    setAssigneeId(task.assigneeId)
    setDueDate(task.dueDate || '')
  }

  const remove = async task => {
    if (!window.confirm(`Delete "${task.title}"?`)) return
    try {
      await api.delete(`/projects/${projectId}/tasks/${task.id}`)
      setTasks(current => current.filter(item => item.id !== task.id))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete task.')
    }
  }

  const move = async (task, nextStatus) => {
    try {
      await api.put(`/projects/${projectId}/tasks/${task.id}`, {
        title: task.title,
        description: task.description,
        status: nextStatus,
          assigneeId: task.assigneeId,
          dueDate: task.dueDate || null
      })
      setTasks(current => current.map(item => item.id === task.id ? { ...item, status: nextStatus } : item))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not move task.')
    }

    const dropTask = async (event, nextStatus) => {
      event.preventDefault()
      const taskId = Number(event.dataTransfer.getData('text/task-id'))
      const task = tasks.find(item => item.id === taskId)
      if (task && task.status !== nextStatus) await move(task, nextStatus)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div><h2 className="text-xl font-bold text-slate-900">Kanban board</h2><p className="mt-1 text-sm text-slate-600">Track project work across three stages.</p></div>
        <label className="text-sm font-medium text-slate-700">Project
          <select className="mt-1 block min-w-64 rounded-lg border border-slate-300 bg-white px-3 py-2"
            value={projectId} onChange={event => { setProjectId(event.target.value); reset() }}>
            {projects.map(project => <option key={project.id} value={project.id}>{project.title}</option>)}
          </select>
        </label>
      </div>

      {projectId && <form onSubmit={submit} className="mt-5 grid gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4">
        <label className="font-medium md:col-span-2">Task title
          <input className="mt-1 w-full rounded border border-slate-300 px-3 py-2" required maxLength={150} value={title}
            onChange={event => setTitle(event.target.value)} />
        </label>
        <label className="font-medium">Status
          <select className="mt-1 w-full rounded border border-slate-300 px-3 py-2" value={status}
            onChange={event => setStatus(event.target.value)}>
            {columns.map(column => <option key={column.status} value={column.status}>{column.title}</option>)}
          </select>
        </label>
        <label className="font-medium">Assignee
          <select className="mt-1 w-full rounded border border-slate-300 px-3 py-2" value={assigneeId || ''}
            onChange={event => setAssigneeId(event.target.value ? Number(event.target.value) : null)}>
            <option value="">Unassigned</option>
            {teamMembers.map(member => <option key={member.id} value={member.id}>{member.name}{member.owner ? ' (Owner)' : ''}</option>)}
          </select>
        </label>
        <label className="font-medium">Due date
          <input type="date" className="mt-1 w-full rounded border border-slate-300 px-3 py-2"
            value={dueDate} onChange={event => setDueDate(event.target.value)} />
        </label>
        <div className="flex items-end gap-2">
          <button className="rounded bg-teal-900 px-4 py-2 font-semibold text-white">{editingId ? 'Save' : 'Add task'}</button>
          {editingId && <button type="button" onClick={reset} className="rounded border px-3 py-2">Cancel</button>}
        </div>
        <label className="font-medium md:col-span-4">Description
          <textarea className="mt-1 w-full rounded border border-slate-300 px-3 py-2" rows="2" maxLength={1000}
            value={description} onChange={event => setDescription(event.target.value)} />
        </label>
      </form>}

      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {notice && <p role="status" className="mt-4 text-green-700">{notice}</p>}
      {loading ? <p className="mt-6 text-slate-600">Loading tasks…</p>
        : <section className="mt-6 grid gap-4 lg:grid-cols-3">
          {columns.map(column => {
            const columnTasks = tasks.filter(task => task.status === column.status)
            return <div key={column.status}
              onDragOverCapture={event => event.preventDefault()}
              onDrop={event => dropTask(event, column.status)}
              className="min-h-64 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center justify-between px-1 py-2">
                <h3 className="font-bold text-slate-800">{column.title}</h3>
                <span className="rounded-full bg-white px-2 py-1 text-xs font-bold text-slate-600">{columnTasks.length}</span>
              </div>
              <div className="space-y-3">
                {columnTasks.map(task => <article key={task.id}
                  draggable
                  onDragStart={event => event.dataTransfer.setData('text/task-id', String(task.id))}
                  className="cursor-grab rounded-lg border border-slate-200 bg-white p-4 shadow-sm active:cursor-grabbing">
                  <h4 className="font-semibold text-slate-900">{task.title}</h4>
                  {task.description && <p className="mt-2 text-sm text-slate-600">{task.description}</p>}
                  {task.assigneeName && <p className="mt-3 text-xs font-medium text-teal-700">Assigned to {task.assigneeName}</p>}
                  {task.dueDate && <p className={`mt-2 text-xs font-medium ${task.dueDate < new Date().toISOString().slice(0, 10) && task.status !== 'DONE' ? 'text-red-700' : 'text-slate-500'}`}>
                    Due {new Date(`${task.dueDate}T00:00:00`).toLocaleDateString()}
                  </p>}
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                    {columns.filter(item => item.status !== task.status).map(item =>
                      <button key={item.status} onClick={() => move(task, item.status)} className="text-teal-700 underline">
                        Move to {item.title}
                      </button>)}
                    <button onClick={() => edit(task)} className="text-slate-600 underline">Edit</button>
                    <button onClick={() => remove(task)} className="text-red-700 underline">Delete</button>
                  </div>
                </article>)}
                {columnTasks.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-5 text-center text-sm text-slate-500">No tasks</p>}
              </div>
            </div>
          })}
        </section>}
    </div>
  )
}
