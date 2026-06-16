import { useEffect, useMemo, useState } from 'react'
import { Plus, X } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { Stage, PreviewImg, Stat, DownloadBtn } from '../../components/Workbench'
import { Segmented, Slider, ColorField } from '../../components/ui/controls'
import { MIME, canvasToBlob, download, formatBytes, loadImageFromFile } from '../../utils/image'

export default function Merge() {
  const [items, setItems] = useState([]) // { id, img, w, h, url }
  const [layout, setLayout] = useState('horizontal')
  const [gap, setGap] = useState(12)
  const [bg, setBg] = useState('#ffffff')
  const [format, setFormat] = useState('png')
  const [out, setOut] = useState(null)

  const addFiles = async (files) => {
    const loaded = await Promise.all(
      files.map(async (file) => {
        const { img, width, height, url } = await loadImageFromFile(file)
        return { id: `${file.name}-${Math.random().toString(36).slice(2)}`, img, w: width, h: height, url }
      })
    )
    setItems((prev) => [...prev, ...loaded])
  }

  const removeItem = (id) =>
    setItems((prev) => {
      const found = prev.find((i) => i.id === id)
      if (found) URL.revokeObjectURL(found.url)
      return prev.filter((i) => i.id !== id)
    })

  const cols = useMemo(() => {
    if (layout === 'horizontal') return items.length || 1
    if (layout === 'vertical') return 1
    return Math.ceil(Math.sqrt(items.length || 1))
  }, [layout, items.length])

  useEffect(() => {
    if (!items.length) {
      setOut(null)
      return
    }
    let alive = true
    ;(async () => {
      const rows = Math.ceil(items.length / cols)
      const cellW = Math.max(...items.map((i) => i.w))
      const cellH = Math.max(...items.map((i) => i.h))
      const canvas = document.createElement('canvas')
      canvas.width = cols * cellW + (cols + 1) * gap
      canvas.height = rows * cellH + (rows + 1) * gap
      const ctx = canvas.getContext('2d')
      if (format !== 'png') {
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      } else {
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, canvas.width, canvas.height)
      }
      items.forEach((it, idx) => {
        const r = Math.floor(idx / cols)
        const c = idx % cols
        const x = gap + c * (cellW + gap) + (cellW - it.w) / 2
        const y = gap + r * (cellH + gap) + (cellH - it.h) / 2
        ctx.drawImage(it.img, x, y, it.w, it.h)
      })
      const blob = await canvasToBlob(canvas, MIME[format], 0.92)
      if (alive) {
        setOut((prev) => {
          if (prev?.url) URL.revokeObjectURL(prev.url)
          return { url: URL.createObjectURL(blob), blob, size: blob.size }
        })
      }
    })()
    return () => {
      alive = false
    }
  }, [items, cols, gap, bg, format])

  if (!items.length) return <Dropzone multiple onFiles={addFiles} label="Drop images to merge" />

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <aside className="space-y-5">
        <div className="card space-y-5 p-5">
          <div className="space-y-2">
            <span className="label">Layout</span>
            <Segmented
              value={layout}
              onChange={setLayout}
              options={[
                { value: 'horizontal', label: 'Row' },
                { value: 'vertical', label: 'Column' },
                { value: 'grid', label: 'Grid' },
              ]}
            />
          </div>
          <Slider label="Gap" value={gap} min={0} max={60} suffix="px" onChange={setGap} />
          <ColorField label="Background" value={bg} onChange={setBg} />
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
          <Stat label="Merged size" value={out ? formatBytes(out.size) : '…'} accent />
          {out && (
            <DownloadBtn className="w-full" onClick={() => download(out.blob, `merged.${format}`)}>
              Download {format.toUpperCase()}
            </DownloadBtn>
          )}
        </div>
        <div className="card p-4">
          <p className="label mb-2">{items.length} images</p>
          <div className="grid grid-cols-4 gap-2">
            {items.map((it) => (
              <div key={it.id} className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 dark:border-white/10">
                <img src={it.url} alt="" className="h-full w-full object-cover" />
                <button
                  onClick={() => removeItem(it.id)}
                  className="absolute right-0.5 top-0.5 grid h-5 w-5 place-items-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
                  aria-label="Remove"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
            <label className="grid aspect-square cursor-pointer place-items-center rounded-lg border-2 border-dashed border-slate-300 text-slate-400 transition hover:border-brand-400 hover:text-brand-500 dark:border-white/15">
              <Plus className="h-5 w-5" />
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
        </div>
      </aside>
      <section className="min-w-0">
        <Stage>{out && <PreviewImg src={out.url} />}</Stage>
      </section>
    </div>
  )
}
