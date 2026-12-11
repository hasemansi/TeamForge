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
    <main className="min-h-screen bg-slate-950 text-slate-900 lg:grid lg:grid-cols-[1fr_480px]">
      <section className="hidden flex-col justify-between overflow-hidden bg-teal-950 p-10 text-white lg:flex">
        <Link to="/" className="flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400 text-lg font-black text-slate-950">T</span>
          <div><p className="text-xl font-bold">TeamForge</p><p className="text-xs text-teal-200">Build better teams</p></div>
        </Link>
        <div className="max-w-xl">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-teal-300">One workspace</p>
          <h1 className="mt-4 text-5xl font-bold leading-tight">Great projects start with the right people.</h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-teal-100">Connect by skill, manage join requests, and move project work forward.</p>
        </div>
        <p className="text-sm text-teal-200">TeamForge · Build together</p>
      </section>
      <section className="flex min-h-screen items-center justify-center bg-slate-50 px-5 py-10">
        <form onSubmit={submit} className="w-full max-w-sm">
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-950 text-lg font-black text-amber-400">T</span>
            <span className="text-xl font-bold text-slate-950">TeamForge</span>
          </Link>
          <p className="text-sm font-bold uppercase tracking-widest text-teal-700">{register ? 'Join TeamForge' : 'Welcome back'}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">{register ? 'Create your account' : 'Log in to your workspace'}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">{register ? 'Choose how you want to use TeamForge.' : 'Enter your account details to continue.'}</p>
          <div className="mt-7 space-y-4">
            {register && <label className="block text-sm font-semibold text-slate-700">Name
              <input {...bind('name')} maxLength={100} placeholder="Your full name" className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" />
            </label>}
            <label className="block text-sm font-semibold text-slate-700">Email
              <input type="email" {...bind('email')} placeholder="you@example.com" className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" />
            </label>
            <label className="block text-sm font-semibold text-slate-700">Password
              <input type="password" {...bind('password')} minLength={register ? 8 : undefined} placeholder={register ? 'At least 8 characters' : 'Enter your password'} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100" />
            </label>
            {register && <label className="block text-sm font-semibold text-slate-700">I want to
              <select {...bind('role')} className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-slate-900 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100">
                <option value="MEMBER">Join projects</option>
                <option value="OWNER">Run projects</option>
              </select>
            </label>}
          </div>
          {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button disabled={busy} className="mt-6 h-11 w-full rounded-lg bg-teal-900 font-bold text-white shadow-sm hover:bg-teal-800 disabled:opacity-50">
            {register ? 'Create account' : 'Log in'}
          </button>
          <p className="mt-5 text-center text-sm text-slate-600">
            {register ? 'Already have an account?' : 'New to TeamForge?'}
            <Link className="ml-1 font-bold text-teal-800 hover:text-teal-600" to={register ? '/login' : '/register'}>
              {register ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </form>
      </section>
    </main>
  )
}
