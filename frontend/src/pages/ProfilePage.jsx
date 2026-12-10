import { useEffect, useState } from 'react'
import api from '../api'

const field = 'mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2'

export default function ProfilePage({ onProfileSaved }) {
  const [form, setForm] = useState({ name: '', bio: '', availability: '', skills: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/profile').then(({ data }) => {
      setForm({
        name: data.name || '',
        bio: data.bio || '',
        availability: data.availability || '',
        skills: (data.skills || []).join(', ')
      })
    }).catch(err => {
      setError(err.response?.data?.message || 'Could not load your profile.')
    }).finally(() => setLoading(false))
  }, [])

  const submit = async event => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      const { data } = await api.put('/profile', {
        name: form.name,
        bio: form.bio,
        availability: form.availability,
        skills: form.skills.split(',').map(skill => skill.trim()).filter(Boolean)
      })
      setForm({
        name: data.name || '',
        bio: data.bio || '',
        availability: data.availability || '',
        skills: (data.skills || []).join(', ')
      })
      onProfileSaved(data)
      setNotice('Profile saved.')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save your profile.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-bold text-teal-950">Profile details</h2>
        <p className="mt-1 text-slate-600">Share your skills and availability with potential teammates.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block font-medium">Name
            <input className={field} required maxLength={100} value={form.name}
              onChange={event => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block font-medium">Bio
            <textarea className={field} rows="4" maxLength={500} value={form.bio}
              onChange={event => setForm({ ...form, bio: event.target.value })} />
          </label>
          <label className="block font-medium">Availability
            <input className={field} maxLength={50} placeholder="Weekdays, evenings, 5 hours/week"
              value={form.availability} onChange={event => setForm({ ...form, availability: event.target.value })} />
          </label>
          <label className="block font-medium">Skills
            <input className={field} maxLength={2000} placeholder="Java, React, UI Design"
              value={form.skills} onChange={event => setForm({ ...form, skills: event.target.value })} />
            <span className="mt-1 block text-sm font-normal text-slate-500">Enter up to 30 skills, separated by commas.</span>
          </label>
          {error && <p role="alert" className="text-red-700">{error}</p>}
          {notice && <p role="status" className="text-green-700">{notice}</p>}
          <button disabled={busy || loading} className="rounded bg-amber-400 px-5 py-2 font-semibold text-teal-950 disabled:opacity-50">
            {loading ? 'Loading…' : busy ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </section>
    </div>
  )
}
