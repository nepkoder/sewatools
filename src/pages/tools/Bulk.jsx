import { useState } from 'react'
import { CheckCircle2, Download, Loader2, Plus, X } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { Segmented, Slider, Toggle } from '../../components/ui/controls'
import { Stat } from '../../components/Workbench'
import {
  MIME,
  canvasToBlob,
  download,
  drawToCanvas,
  formatBytes,
  loadImageFromFile,
  swapExt,
} from '../../utils/image'

export default function Bulk() {
  const [files, setFiles] = useState([]) // { id, file, name }
  const [format, setFormat] = useState('jpg')
  const [quality, setQuality] = useState(80)
  const [doResize, setDoResize] = useState(false)
  const [maxW, setMaxW] = useState(1280)
  const [busy, setBusy] = useState(false)
  const [results, setResults] = useState([]) // { name, blob, size, original }

  const addFiles = (list) =>
    setFiles((prev) => [
      ...prev,
      ...list.map((file) => ({ id: `${file.name}-${Math.random().toString(36).slice(2)}`, file, name: file.name })),
    ])

  const removeFile = (id) => setFiles((prev) => prev.filter((f) => f.id !== id))

  const process = async () => {
    setBusy(true)
    setResults([])
    const made = []
    for (const { file } of files) {
      const { img, width, height } = await loadImageFromFile(file)
      let w = width
      let h = height
      if (doResize && width > maxW) {
        w = maxW
        h = Math.round((height / width) * maxW)
      }
      const canvas = drawToCanvas(img, w, h)
      const blob = await canvasToBlob(canvas, MIME[format], quality / 100)
      made.push({ name: swapExt(file.name, format), blob, size: blob.size, original: file.size })
    }
    setResults(made)
    setBusy(false)
  }

  const downloadAll = () => {
    results.forEach((r, i) => setTimeout(() => download(r.blob, r.name), i * 250))
  }

  const totalIn = files.reduce((s, f) => s + f.file.size, 0)
  const totalOut = results.reduce((s, r) => s + r.size, 0)
  const lossy = format !== 'png'

  if (!files.length) return <Dropzone multiple onFiles={addFiles} label="Drop images to batch process" />

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <aside className="space-y-5">
        <div className="card space-y-5 p-5">
          <div className="space-y-2">
            <span className="label">Output format</span>
            <Segmented
              value={format}
              onChange={setFormat}
              options={[
                { value: 'png', label: 'PNG' },
                { value: 'jpg', label: 'JPG' },
                { value: 'webp', label: 'WEBP' },
              ]}
            />
          </div>
          {lossy && <Slider label="Quality" value={quality} min={10} max={100} suffix="%" onChange={setQuality} />}
          <Toggle label="Resize large images" checked={doResize} onChange={setDoResize} />
          {doResize && <Slider label="Max width" value={maxW} min={320} max={4096} step={16} suffix="px" onChange={setMaxW} />}
          <button onClick={process} disabled={busy} className="btn-primary w-full disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
            {busy ? 'Processing…' : `Process ${files.length} images`}
          </button>
          {results.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-2">
                <Stat label="Total in" value={formatBytes(totalIn)} />
                <Stat label="Total out" value={formatBytes(totalOut)} accent />
              </div>
              <button onClick={downloadAll} className="btn-primary w-full">
                <Download className="h-4 w-4" /> Download all
              </button>
            </>
          )}
        </div>
      </aside>
      <section className="min-w-0">
        <div className="card divide-y divide-slate-100 p-0 dark:divide-white/5">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="font-display font-semibold">{files.length} files queued</p>
            <label className="btn-ghost cursor-pointer text-sm">
              <Plus className="h-4 w-4" /> Add more
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  addFiles(Array.from(e.target.files))
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          {files.map((f, i) => {
            const res = results[i]
            return (
              <div key={f.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1 truncate text-sm">{f.name}</span>
                <span className="font-mono text-xs text-slate-400">{formatBytes(f.file.size)}</span>
                {res && (
                  <>
                    <span className="text-slate-300">→</span>
                    <span className="font-mono text-xs text-teal-600 dark:text-teal-400">{formatBytes(res.size)}</span>
                    <button onClick={() => download(res.blob, res.name)} aria-label="Download" className="text-brand-500 hover:text-brand-600">
                      <Download className="h-4 w-4" />
                    </button>
                  </>
                )}
                {!res && (
                  <button onClick={() => removeFile(f.id)} aria-label="Remove" className="text-slate-400 hover:text-rose-500">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
