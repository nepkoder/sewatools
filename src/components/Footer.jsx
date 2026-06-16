import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { TOOLS } from '../data/tools'

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200/70 dark:border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <p>
          <span className="font-display font-semibold text-ink dark:text-white">
            sewa<span className="text-brand-500">Tools</span>
          </span>{' '}
          — {TOOLS.length} image tools, zero uploads.
        </p>
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-teal-600 dark:text-teal-400">
            <ShieldCheck className="h-4 w-4" /> Runs 100% in your browser
          </span>
          <Link to="/tools" className="hover:text-brand-600">
            Browse tools
          </Link>
        </div>
      </div>
    </footer>
  )
}
