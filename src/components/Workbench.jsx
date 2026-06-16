import { Download, RotateCcw } from 'lucide-react'

// Two-pane layout: a sticky controls rail and a flexible preview stage.
export function Workbench({ controls, children, onReset }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <aside className="space-y-5">
        <div className="card p-5">{controls}</div>
        {onReset && (
          <button onClick={onReset} className="btn-ghost w-full">
            <RotateCcw className="h-4 w-4" /> Start over
          </button>
        )}
      </aside>
      <section className="min-w-0 space-y-4">{children}</section>
    </div>
  )
}

export function Stage({ children, className = '' }) {
  return (
    <div className={`card grid min-h-[320px] place-items-center overflow-hidden p-4 ${className}`}>
      {children}
    </div>
  )
}

export function PreviewImg({ src, alt = 'preview', checker = true }) {
  return (
    <div className={`max-h-[60vh] overflow-auto rounded-xl ${checker ? 'checker' : ''}`}>
      <img src={src} alt={alt} className="mx-auto max-h-[58vh] object-contain" />
    </div>
  )
}

export function Stat({ label, value, accent }) {
  return (
    <div className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/5">
      <div className="label">{label}</div>
      <div className={`font-mono text-sm font-medium ${accent ? 'text-brand-600 dark:text-brand-300' : ''}`}>
        {value}
      </div>
    </div>
  )
}

export function DownloadBtn({ onClick, children = 'Download', className = '' }) {
  return (
    <button onClick={onClick} className={`btn-primary ${className}`}>
      <Download className="h-4 w-4" /> {children}
    </button>
  )
}
