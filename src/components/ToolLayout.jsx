import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ChevronLeft, Menu, Search, ShieldCheck, X } from 'lucide-react'
import { CATEGORIES, TOOLS, toolBySlug, toolsByCat } from '../data/tools'
import AdSlot from './AdSlot'

function ToolNav({ activeSlug, onNavigate }) {
  const [q, setQ] = useState('')
  const filter = (t) => t.name.toLowerCase().includes(q.toLowerCase())
  return (
    <div className="flex h-full flex-col">
      <div className="relative mb-4">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          className="input pl-9"
          placeholder="Find a tool…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto pr-1">
        {CATEGORIES.map((cat) => {
          const items = toolsByCat(cat.id).filter(filter)
          if (!items.length) return null
          return (
            <div key={cat.id}>
              <p className="label mb-2 px-1">{cat.label}</p>
              <ul className="space-y-0.5">
                {items.map((t) => {
                  const Icon = t.icon
                  const active = t.slug === activeSlug
                  return (
                    <li key={t.slug}>
                      <Link
                        to={`/tools/${t.slug}`}
                        onClick={onNavigate}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${
                          active
                            ? 'bg-brand-500/10 font-medium text-brand-600 dark:text-brand-300'
                            : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        {t.name}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </nav>
      <AdSlot slot="sidebar" className="mt-4 grid place-items-center" />
    </div>
  )
}

export default function ToolLayout({ children }) {
  const { slug } = useParams()
  const tool = toolBySlug(slug)
  const [open, setOpen] = useState(false)
  const Icon = tool?.icon

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <AdSlot slot="banner" className="mb-6 grid place-items-center" />

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-24 max-h-[calc(100vh-7rem)]">
            <ToolNav activeSlug={slug} />
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-start gap-3 animate-fade-up">
              {Icon && (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-teal-500 text-white shadow-glow">
                  <Icon className="h-6 w-6" />
                </span>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-2xl font-bold tracking-tight">{tool?.name}</h1>
                  {tool?.tag && (
                    <span className="chip bg-brand-500/10 text-brand-600 dark:text-brand-300">{tool.tag}</span>
                  )}
                </div>
                <p className="mt-0.5 text-sm text-slate-500">{tool?.desc}</p>
              </div>
            </div>
            <button
              onClick={() => setOpen(true)}
              className="btn-ghost shrink-0 lg:hidden"
              aria-label="Open tool menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>

          <p className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-medium text-teal-600 dark:text-teal-400">
            <ShieldCheck className="h-3.5 w-3.5" /> Processed locally — this image never leaves your browser
          </p>

          <div className="animate-fade-in">{children}</div>

          <Link to="/tools" className="mt-8 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600">
            <ChevronLeft className="h-4 w-4" /> All tools
          </Link>
        </main>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] bg-white p-5 shadow-2xl animate-fade-in dark:bg-[#171A2E]">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display font-bold">All tools</span>
              <button onClick={() => setOpen(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <ToolNav activeSlug={slug} onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </div>
  )
}
