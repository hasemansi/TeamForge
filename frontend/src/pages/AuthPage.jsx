import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'

const field = 'w-full rounded border border-slate-300 bg-white px-3 py-2'

export default function AuthPage({ register, onAuth }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'MEMBER' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const bind = key => ({ className: field, value: form[key], required: true, onChange: e => setForm({ ...form, [key]: e.target.value }) })

  const submit = async e => {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const { data } = await api.post(register ? '/auth/register' : '/auth/login', form)
      onAuth(data)
    } catch (err) {
      setError(err.response?.data?.message || 'Cannot reach the server. Check that the backend is running.')
      setBusy(false)
    }
  }

  return (
    <main className="min-h-screen bg-teal-950 flex items-center justify-center p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg bg-slate-50 p-6">
        <h1 className="text-3xl font-bold text-teal-950">TeamForge</h1>
        <p className="text-slate-600">{register ? 'Create an account to find teammates.' : 'Log in to your teams.'}</p>
        {register && <label className="block">Name<input {...bind('name')} maxLength={100} /></label>}
        <label className="block">Email<input type="email" {...bind('email')} /></label>
        <label className="block">Password<input type="password" {...bind('password')} minLength={register ? 8 : undefined} /></label>
        {register && <label className="block">I want to
          <select {...bind('role')}><option value="MEMBER">Join projects</option><option value="OWNER">Run projects</option></select>
        </label>}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <button disabled={busy} className="w-full rounded bg-amber-400 py-2 font-semibold text-teal-950 disabled:opacity-50">
          {register ? 'Create account' : 'Log in'}
        </button>
        <Link className="block text-center underline" to={register ? '/login' : '/register'}>
          {register ? 'I already have an account' : 'Create an account'}
        </Link>
      </form>
    </main>
  )
}
