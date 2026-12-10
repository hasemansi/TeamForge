import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const navigation = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/projects', label: 'Projects' },
  { to: '/profile', label: 'My profile' }
]

const roles = { ADMIN: 'Admin', OWNER: 'Project Owner', MEMBER: 'Member' }
const pageDetails = {
  '/': ['Dashboard', 'Your TeamForge workspace'],
  '/projects': ['Projects', 'Discover and manage projects'],
  '/profile': ['My profile', 'Manage your skills and availability']
}

export default function AppLayout({ children, user, onSignOut }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { pathname } = useLocation()
  const [title, subtitle] = pageDetails[pathname] || pageDetails['/']
  const initials = user.name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()

  return (
    <div className="min-h-screen bg-slate-100 lg:flex">
      {mobileOpen && <button
        type="button"
        aria-label="Close navigation"
        onClick={() => setMobileOpen(false)}
        className="fixed inset-0 z-20 bg-slate-950/50 lg:hidden"
      />}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-teal-950 text-white transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 border-b border-white/10 px-6 py-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-lg font-black text-teal-950">T</span>
          <span>
            <span className="block text-xl font-bold tracking-tight">TeamForge</span>
            <span className="block text-xs text-teal-200">Build together</span>
          </span>
        </Link>

        <div className="px-4 pt-7">
          <p className="px-3 text-xs font-semibold uppercase tracking-widest text-teal-300">Workspace</p>
          <nav aria-label="Main navigation" className="mt-3 space-y-1">
            {navigation.map(item => <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-white/15 text-white' : 'text-teal-100 hover:bg-white/10 hover:text-white'}`}
            >
              <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-xs font-bold">
                {item.label === 'Dashboard' ? 'D' : item.label === 'Projects' ? 'P' : 'U'}
              </span>
              {item.label}
            </NavLink>)}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/10 p-4">
            <p className="text-sm font-semibold">Have an idea?</p>
            <p className="mt-1 text-xs leading-5 text-teal-100">Start a project and find the skills to bring it to life.</p>
            <Link to="/projects" onClick={() => setMobileOpen(false)} className="mt-3 inline-block text-sm font-semibold text-amber-300 hover:text-amber-200">
              Explore projects <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-teal-950 hover:bg-slate-50 lg:hidden"
            >
              <span aria-hidden="true" className="text-xl">☰</span>
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-700">TeamForge workspace</p>
              <h1 className="truncate text-xl font-bold text-slate-900">{title}</h1>
              <p className="hidden text-sm text-slate-500 sm:block">{subtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">{user.name}</p>
              <p className="text-xs text-slate-500">{roles[user.role]}</p>
            </div>
            <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-100 text-sm font-bold text-teal-900">
              {initials}
            </span>
            <button onClick={onSignOut} className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
              <span className="hidden sm:inline">Log out</span>
              <span className="sm:hidden">Exit</span>
            </button>
          </div>
        </header>

        <main className="w-full flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 text-center text-sm text-slate-500 sm:px-6 lg:px-8">
          <span className="font-semibold text-teal-900">TeamForge</span>
          <span className="mx-2 text-slate-300">·</span>
          Build better teams together.
        </footer>
      </div>
    </div>
  )
}
