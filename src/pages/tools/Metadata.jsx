import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { useImage } from '../../hooks/useImage'
import { formatBytes } from '../../utils/image'
import { readExif } from '../../utils/exif'

function Row({ k, v }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-2.5 last:border-0 dark:border-white/5">
      <span className="text-sm text-slate-500">{k}</span>
      <span className="font-mono text-sm font-medium">{v}</span>
    </div>
  )
}

export default function Metadata() {
  const { image, load, reset } = useImage()
  const [exif, setExif] = useState(null)
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    if (!image) return
    setChecked(false)
    readExif(image.file).then((e) => { setExif(e); setChecked(true) })
  }, [image])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const mp = ((image.width * image.height) / 1e6).toFixed(1)
  const g = (a, b) => (b === 0 ? a : g(b, a % b))
  const d = g(image.width, image.height)

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <aside className="space-y-4">
        <div className="card overflow-hidden">
          <div className="checker grid place-items-center p-4"><img src={image.url} alt="" className="max-h-52 object-contain" /></div>
        </div>
        <button onClick={reset} className="btn-ghost w-full">Choose another image</button>
      </aside>
      <section className="space-y-6">
        <div className="card p-5">
          <h3 className="mb-2 font-display font-semibold">File properties</h3>
          <Row k="Name" v={image.file.name} />
          <Row k="Type" v={image.file.type || '—'} />
          <Row k="Size" v={formatBytes(image.file.size)} />
          <Row k="Last modified" v={image.file.lastModified ? new Date(image.file.lastModified).toLocaleString() : '—'} />
        </div>
        <div className="card p-5">
          <h3 className="mb-2 font-display font-semibold">Dimensions</h3>
          <Row k="Width × Height" v={`${image.width} × ${image.height} px`} />
          <Row k="Aspect ratio" v={`${image.width / d}:${image.height / d}`} />
          <Row k="Megapixels" v={`${mp} MP`} />
        </div>
        <div className="card p-5">
          <h3 className="mb-2 font-display font-semibold">EXIF data</h3>
          {!checked && <p className="text-sm text-slate-400">Reading…</p>}
          {checked && !exif && <p className="text-sm text-slate-400">No EXIF metadata found. PNG, WEBP and edited JPEGs often carry none.</p>}
          {exif && Object.entries(exif).map(([k, v]) => <Row key={k} k={k} v={String(v)} />)}
        </div>
      </section>
    </div>
  )
}
