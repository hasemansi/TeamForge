import { Link } from 'react-router-dom'

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.22),_transparent_42%)]" />
      <nav className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
        <Link to="/" className="flex items-center gap-3" aria-label="TeamForge home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-400 text-lg font-black text-slate-950">T</span>
          <span>
            <span className="block text-lg font-bold">TeamForge</span>
            <span className="block text-xs text-slate-400">Build better teams</span>
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3">
          <Link to="/login" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-white/10">Log in</Link>
          <Link to="/register" className="rounded-lg bg-amber-400 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-300">Get started</Link>
        </div>
      </nav>

      <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 lg:grid-cols-[1.08fr_0.92fr] lg:px-10 lg:py-24">
        <div>
          <p className="inline-flex rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-300">
            Find talent. Build together.
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Turn the right skills into a <span className="text-amber-400">strong team.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Discover projects, find collaborators with matching skills, manage join requests, and keep every project task moving.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register" className="rounded-lg bg-amber-400 px-6 py-3 text-center font-bold text-slate-950 shadow-lg shadow-amber-400/10 hover:bg-amber-300">
              Create an account
            </Link>
            <Link to="/login" className="rounded-lg border border-white/20 px-6 py-3 text-center font-semibold text-white hover:border-white/40 hover:bg-white/5">
              Log in
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-400">
            <span>Skill-based matching</span>
            <span>Project collaboration</span>
            <span>Kanban task boards</span>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -inset-4 rounded-[2rem] bg-teal-400/10 blur-2xl" />
          <div className="relative rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl backdrop-blur">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-300">Live project</p>
                <h2 className="mt-1 text-xl font-bold">Campus Ride Share</h2>
              </div>
              <span className="rounded-full bg-teal-400/10 px-3 py-1 text-xs font-bold text-teal-300">OPEN</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-300">Match students travelling the same route.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {['React', 'Spring Boot', 'MySQL'].map(skill =>
                <span key={skill} className="rounded-full bg-white/8 px-3 py-1 text-xs font-semibold text-slate-200">{skill}</span>)}
            </div>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {[
                ['Todo', '3'],
                ['In progress', '2'],
                ['Done', '5']
              ].map(([label, count]) =>
                <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-3">
                  <p className="text-xs text-slate-400">{label}</p>
                  <p className="mt-2 text-2xl font-bold">{count}</p>
                </div>)}
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl border border-white/10 p-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400 text-sm font-bold text-slate-950">AR</span>
                <div><p className="text-sm font-semibold">Arjun Rao</p><p className="text-xs text-slate-400">2 matching skills</p></div>
              </div>
              <span className="rounded-md border border-teal-400/30 px-2 py-1 text-xs font-bold text-teal-300">Suggested</span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative border-t border-white/10 bg-slate-950/70">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:grid-cols-3 sm:px-8 lg:px-10">
          {[
            ['01', 'Discover projects', 'Search projects and match with teammates by shared skills.'],
            ['02', 'Build your team', 'Send requests, review applicants, and accept the right people.'],
            ['03', 'Ship the work', 'Plan tasks visually with a clear Kanban workflow.']
          ].map(([number, title, text]) =>
            <div key={number} className="flex gap-4">
              <span className="text-sm font-black text-amber-400">{number}</span>
              <div><h2 className="font-bold">{title}</h2><p className="mt-1 text-sm leading-6 text-slate-400">{text}</p></div>
            </div>)}
        </div>
      </section>
    </main>
  )
}
