import { Link } from 'react-router-dom'

export default function Home({ user }) {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-teal-950 via-teal-900 to-teal-800 p-6 text-white shadow-sm sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-widest text-teal-200">Your workspace</p>
        <div className="mt-3 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, {user.name}</h2>
            <p className="mt-3 max-w-xl leading-7 text-teal-100">
              Find collaborators, share what you can do, and turn your next idea into a team project.
            </p>
          </div>
          <Link to="/projects" className="inline-flex w-fit items-center gap-2 rounded-lg bg-amber-400 px-5 py-3 font-semibold text-teal-950 shadow-sm transition hover:bg-amber-300">
            Explore projects <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Get started</h2>
          <p className="mt-1 text-sm text-slate-600">Pick up where you want to make progress.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Link to="/projects" className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-lg font-bold text-teal-800">P</span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Browse projects</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Search ideas and teams by project description or required skills.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-teal-800 group-hover:underline">View projects →</span>
          </Link>
          <Link to="/profile" className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-lg font-bold text-amber-800">U</span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Update your profile</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Add your skills, bio, and availability so teams know how you can help.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-teal-800 group-hover:underline">Edit profile →</span>
          </Link>
          <Link to="/suggestions" className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-800">S</span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Find teammates</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Discover people with skills that match your profile or projects.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-teal-800 group-hover:underline">View suggestions →</span>
          </Link>
          <Link to="/tasks" className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-lg font-bold text-blue-800">K</span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Kanban tasks</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Organize project work across To Do, In Progress, and Done.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-teal-800 group-hover:underline">Open board →</span>
          </Link>
          <Link to="/collaboration" className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-300 hover:shadow-md">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-lg font-bold text-rose-800">C</span>
            <h3 className="mt-4 text-lg font-semibold text-slate-900">Team collaboration</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">Chat with teammates and plan milestones and deadlines together.</p>
            <span className="mt-4 inline-block text-sm font-semibold text-teal-800 group-hover:underline">Open collaboration →</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
