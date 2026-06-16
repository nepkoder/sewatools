import { Link, useLocation } from 'react-router-dom'
import { Moon, Sun, Sparkles } from 'lucide-react'

function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-500 text-white shadow-glow">
        <Sparkles className="h-5 w-5" />
      </span>
      <span className="font-display text-xl font-bold tracking-tight">
        sewa<span className="text-brand-500">Tools</span>
      </span>
    </Link>
  )
}

export default function Navbar({ theme }) {
  const { pathname } = useLocation()
  const links = [
    { to: '/', label: 'Home' },
    { to: '/tools', label: 'All tools' },
  ]
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-[#F5F6FA]/80 backdrop-blur-lg dark:border-white/10 dark:bg-[#0E1020]/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav className="flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                (l.to === '/' ? pathname === '/' : pathname.startsWith('/tools'))
                  ? 'text-brand-600 dark:text-brand-300'
                  : 'text-slate-500 hover:text-ink dark:hover:text-white'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <button
            onClick={theme.toggle}
            aria-label="Toggle theme"
            className="ml-1 grid h-9 w-9 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-200/70 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white"
          >
            {theme.dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </nav>
      </div>
    </header>
  )
}
