import { useEffect, useState } from 'react'
import { Download } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stat } from '../../components/Workbench'
import { Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { MIME, canvasToBlob, drawToCanvas, download, formatBytes, swapExt } from '../../utils/image'

const FORMATS = ['png', 'jpg', 'webp']

export default function FormatPreview() {
  const { image, load, reset } = useImage()
  const [quality, setQuality] = useState(85)
  const [results, setResults] = useState([])

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const canvas = drawToCanvas(image.img)
      const made = []
      for (const fmt of FORMATS) {
        const blob = await canvasToBlob(canvas, MIME[fmt], quality / 100)
        made.push({ fmt, blob, url: URL.createObjectURL(blob), size: blob.size })
      }
      if (alive) {
        setResults((prev) => {
          prev.forEach((r) => URL.revokeObjectURL(r.url))
          return made
        })
      } else {
        made.forEach((r) => URL.revokeObjectURL(r.url))
      }
    })()
    return () => {
      alive = false
    }
  }, [image, quality])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const smallest = results.length ? Math.min(...results.map((r) => r.size)) : 0

  return (
    <Workbench
      onReset={reset}
      controls={
        <div className="space-y-5">
          <Slider label="Quality (lossy)" value={quality} min={10} max={100} suffix="%" onChange={setQuality} />
          <Stat label="Original size" value={formatBytes(image.file.size)} />
          <p className="text-xs text-slate-400">
            Quality affects JPG and WEBP only. The smallest output is highlighted.
          </p>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {results.map((r) => {
          const best = r.size === smallest
          return (
            <div
              key={r.fmt}
              className={`card overflow-hidden p-0 ${best ? 'ring-2 ring-teal-400' : ''}`}
            >
              <div className="checker grid h-36 place-items-center">
                <img src={r.url} alt={r.fmt} className="max-h-32 max-w-full object-contain" />
              </div>
              <div className="space-y-2 p-4">
                <div className="flex items-center justify-between">
                  <span className="font-display font-semibold">{r.fmt.toUpperCase()}</span>
                  {best && <span className="chip bg-teal-500/10 text-teal-600 dark:text-teal-400">Smallest</span>}
                </div>
                <p className="font-mono text-sm text-brand-600 dark:text-brand-300">{formatBytes(r.size)}</p>
                <button
                  onClick={() => download(r.blob, swapExt(image.file.name, r.fmt))}
                  className="btn-ghost w-full"
                >
                  <Download className="h-4 w-4" /> Download
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </Workbench>
  )
}
