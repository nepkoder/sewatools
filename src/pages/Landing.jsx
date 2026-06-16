import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  WifiOff,
  Lock,
  Github,
  MousePointerClick,
} from 'lucide-react'
import { CATEGORIES, TOOLS, toolsByCat } from '../data/tools'

function HeroTile({ tool, i }) {
  const Icon = tool.icon
  return (
    <Link
      to={`/tools/${tool.slug}`}
      style={{ animationDelay: `${i * 60}ms` }}
      className="group flex items-center gap-2.5 rounded-xl border border-slate-200/70 bg-white/80 px-3 py-2.5 shadow-soft backdrop-blur animate-fade-up transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-glow dark:border-white/10 dark:bg-white/5"
    >
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500/10 text-brand-500 transition group-hover:scale-110">
        <Icon className="h-4 w-4" />
      </span>
      <span className="text-sm font-medium">{tool.name}</span>
    </Link>
  )
}

export default function Landing() {
  const featured = [
    'image-compressor', 'background-remover', 'format-converter', 'image-resizer',
    'designer', 'palette', 'watermark', 'image-cropper',
  ].map((s) => TOOLS.find((t) => t.slug === s))

  return (
    <div className="overflow-hidden">
      {/* ---------------- Hero ---------------- */}
      <section className="relative grid-bg">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[44rem] -translate-x-1/2 rounded-full bg-brand-400/30 blur-3xl dark:bg-brand-600/20" />
        <div className="pointer-events-none absolute right-0 top-40 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="chip border border-brand-200 bg-white text-brand-600 shadow-sm animate-fade-up dark:border-white/10 dark:bg-white/5">
              <ShieldCheck className="h-3.5 w-3.5" /> {TOOLS.length} tools · 0 uploads · no sign-up
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight animate-fade-up sm:text-6xl" style={{ animationDelay: '60ms' }}>
              Edit images right here.
              <br />
              <span className="gradient-text">Nothing ever leaves your browser.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-500 animate-fade-up" style={{ animationDelay: '120ms' }}>
              sewaTools is a complete image workshop that runs entirely on your machine. Convert,
              compress, resize, retouch and design — instantly, privately, with no server in sight.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 animate-fade-up" style={{ animationDelay: '180ms' }}>
              <Link to="/tools" className="btn-primary px-5 py-3 text-base">
                Open the toolkit <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#how" className="btn-outline px-5 py-3 text-base">
                How it works
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-500 animate-fade-up" style={{ animationDelay: '240ms' }}>
              <span className="inline-flex items-center gap-1.5"><WifiOff className="h-4 w-4 text-teal-500" /> Works offline</span>
              <span className="inline-flex items-center gap-1.5"><Zap className="h-4 w-4 text-sun" /> No install</span>
              <span className="inline-flex items-center gap-1.5"><Lock className="h-4 w-4 text-brand-500" /> Private by design</span>
            </div>
          </div>

          {/* Signature: floating tool cloud */}
          <div className="relative">
            <div className="animate-float rounded-3xl border border-slate-200/70 bg-white/60 p-5 shadow-glow backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
              <div className="mb-4 flex items-center gap-2 text-xs text-slate-400">
                <span className="h-3 w-3 rounded-full bg-danger/70" />
                <span className="h-3 w-3 rounded-full bg-sun/70" />
                <span className="h-3 w-3 rounded-full bg-teal-500/70" />
                <span className="ml-2 font-mono">sewatools · local workspace</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {TOOLS.slice(0, 8).map((t, i) => (
                  <HeroTile key={t.slug} tool={t} i={i} />
                ))}
              </div>
              <Link
                to="/tools"
                className="mt-3 flex items-center justify-center gap-1.5 rounded-xl bg-brand-500/10 py-2.5 text-sm font-medium text-brand-600 transition hover:bg-brand-500/15 dark:text-brand-300"
              >
                <MousePointerClick className="h-4 w-4" /> +{TOOLS.length - 8} more tools
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Categories ---------------- */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c) => (
            <div key={c.id} className="card p-5 transition hover:-translate-y-1 hover:shadow-glow">
              <div className="flex items-baseline justify-between">
                <h3 className="font-display text-lg font-semibold">{c.label}</h3>
                <span className="font-mono text-sm text-brand-500">{toolsByCat(c.id).length}</span>
              </div>
              <p className="mt-1 text-sm text-slate-500">{c.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- Featured ---------------- */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-7 flex items-end justify-between">
          <div>
            <p className="label text-brand-500">Popular</p>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Jump straight in</h2>
          </div>
          <Link to="/tools" className="hidden text-sm font-medium text-brand-600 hover:underline sm:inline">
            View all {TOOLS.length} →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((t) => {
            const Icon = t.icon
            return (
              <Link
                key={t.slug}
                to={`/tools/${t.slug}`}
                className="group card p-5 transition hover:-translate-y-1 hover:border-brand-300 hover:shadow-glow"
              >
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500/10 text-brand-500 transition group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-semibold">{t.name}</h3>
                <p className="mt-1 text-sm text-slate-500">{t.desc}</p>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="card grid items-center gap-8 p-8 lg:grid-cols-2 lg:p-12">
          <div>
            <p className="label text-teal-500">How it works</p>
            <h2 className="mt-1 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Your files stay on your device. Always.
            </h2>
            <p className="mt-3 text-slate-500">
              Every tool reads your image directly into the page and processes it with the browser's
              built-in Canvas engine. There is no upload, no account, and no tracking of your images.
              Close the tab and it's gone.
            </p>
            <ol className="mt-6 space-y-4">
              {[
                ['Pick an image', 'Drop, browse or paste — it loads instantly into the page.'],
                ['Adjust and preview', 'Tweak settings with live previews until it looks right.'],
                ['Download', 'Save the result straight to your device. Done.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-500 font-mono text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{t}</p>
                    <p className="text-sm text-slate-500">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              [ShieldCheck, 'Private by design', 'Images are processed in memory and never transmitted.'],
              [Zap, 'Instant', 'No round-trips to a server means results appear immediately.'],
              [WifiOff, 'Offline-ready', 'Once loaded, the toolkit keeps working without a connection.'],
              [Lock, 'No sign-up', 'No login, no email, no cookies chasing you around.'],
            ].map(([Icon, t, d]) => (
              <div key={t} className="rounded-2xl bg-slate-50 p-5 dark:bg-white/5">
                <Icon className="h-6 w-6 text-brand-500" />
                <p className="mt-3 font-semibold">{t}</p>
                <p className="mt-1 text-sm text-slate-500">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 via-brand-500 to-teal-500 p-10 text-center text-white sm:p-14">
          <div className="pointer-events-none absolute inset-0 grid-bg opacity-20" />
          <h2 className="relative font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Ready when you are.
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-white/85">
            Open any of the {TOOLS.length} tools and start editing — no setup, no account, no waiting.
          </p>
          <Link
            to="/tools"
            className="relative mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-600 shadow-lg transition hover:scale-105"
          >
            Explore the toolkit <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
