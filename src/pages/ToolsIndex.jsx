import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search } from 'lucide-react'
import { CATEGORIES, TOOLS, toolsByCat } from '../data/tools'
import AdSlot from '../components/AdSlot'

export default function ToolsIndex() {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')

  const groups = useMemo(() => {
    const match = (t) =>
      (cat === 'all' || t.cat === cat) &&
      (t.name.toLowerCase().includes(q.toLowerCase()) ||
        t.desc.toLowerCase().includes(q.toLowerCase()))
    return CATEGORIES.map((c) => ({ ...c, items: toolsByCat(c.id).filter(match) })).filter(
      (g) => g.items.length
    )
  }, [q, cat])

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <AdSlot slot="banner" className="mb-8 grid place-items-center" />

      <div className="animate-fade-up">
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">The toolkit</h1>
        <p className="mt-2 text-slate-500">
          {TOOLS.length} image tools, all running privately in your browser. Pick one to begin.
        </p>
      </div>

      <div className="sticky top-16 z-30 -mx-4 mt-6 bg-[#F5F6FA]/80 px-4 py-3 backdrop-blur dark:bg-[#0E1020]/80 sm:mx-0 sm:rounded-2xl sm:px-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-10"
              placeholder="Search tools…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[{ id: 'all', label: 'All' }, ...CATEGORIES].map((c) => (
              <button
                key={c.id}
                onClick={() => setCat(c.id)}
                className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  cat === c.id
                    ? 'bg-brand-500 text-white'
                    : 'bg-white text-slate-500 hover:text-ink dark:bg-white/5 dark:hover:text-white'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-12">
        {groups.length === 0 && (
          <p className="py-16 text-center text-slate-400">No tools match “{q}”.</p>
        )}
        {groups.map((g) => (
          <section key={g.id}>
            <div className="mb-4 flex items-baseline gap-3">
              <h2 className="font-display text-xl font-semibold">{g.label}</h2>
              <span className="text-sm text-slate-400">{g.blurb}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {g.items.map((t) => {
                const Icon = t.icon
                return (
                  <Link
                    key={t.slug}
                    to={`/tools/${t.slug}`}
                    className="group card p-5 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-glow"
                  >
                    <div className="flex items-center justify-between">
                      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-500 transition group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="chip bg-slate-100 text-slate-500 dark:bg-white/5">{t.tag}</span>
                    </div>
                    <h3 className="mt-4 font-semibold">{t.name}</h3>
                    <p className="mt-1 text-sm text-slate-500">{t.desc}</p>
                  </Link>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
