import { useEffect, useRef, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { useImage } from '../../hooks/useImage'
import { rgbToHex, rgbToHsl } from '../../utils/image'

function CopyRow({ label, value }) {
  const [done, setDone] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(value)
    setDone(true)
    setTimeout(() => setDone(false), 1200)
  }
  return (
    <button onClick={copy} className="flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5 text-left transition hover:bg-slate-100 dark:bg-white/5 dark:hover:bg-white/10">
      <div>
        <div className="label">{label}</div>
        <div className="font-mono text-sm font-medium">{value}</div>
      </div>
      {done ? <Check className="h-4 w-4 text-teal-500" /> : <Copy className="h-4 w-4 text-slate-400" />}
    </button>
  )
}

export default function ColorPicker() {
  const { image, load, reset } = useImage()
  const canvasRef = useRef(null)
  const [color, setColor] = useState(null)
  const [hover, setHover] = useState(null)

  useEffect(() => {
    if (!image || !canvasRef.current) return
    const c = canvasRef.current
    c.width = image.width; c.height = image.height
    c.getContext('2d').drawImage(image.img, 0, 0)
    setColor(null)
  }, [image])

  const at = (e) => {
    const c = canvasRef.current
    const rect = c.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * c.width)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * c.height)
    const [r, g, b] = c.getContext('2d').getImageData(x, y, 1, 1).data
    return { r, g, b }
  }

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const c = color
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="card grid place-items-center overflow-auto p-4">
        <canvas
          ref={canvasRef}
          onMouseMove={(e) => setHover(at(e))}
          onMouseLeave={() => setHover(null)}
          onClick={(e) => setColor(at(e))}
          className="max-h-[60vh] max-w-full cursor-crosshair rounded-xl"
        />
      </div>
      <aside className="space-y-4">
        <div className="card p-5">
          <div className="flex items-center gap-3">
            <div className="h-16 w-16 shrink-0 rounded-xl border border-slate-200 shadow-inner dark:border-white/10" style={{ background: hover ? rgbToHex(hover.r, hover.g, hover.b) : c ? rgbToHex(c.r, c.g, c.b) : '#fff' }} />
            <div>
              <p className="font-display font-semibold">{c ? 'Picked color' : 'Click the image'}</p>
              <p className="text-sm text-slate-500">{hover ? 'Hovering — click to lock' : c ? 'Tap a value to copy' : 'Sample any pixel'}</p>
            </div>
          </div>
        </div>
        {c && (() => {
          const hsl = rgbToHsl(c.r, c.g, c.b)
          return (
            <div className="space-y-2">
              <CopyRow label="HEX" value={rgbToHex(c.r, c.g, c.b)} />
              <CopyRow label="RGB" value={`rgb(${c.r}, ${c.g}, ${c.b})`} />
              <CopyRow label="HSL" value={`hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`} />
            </div>
          )
        })()}
        <button onClick={reset} className="btn-ghost w-full">Choose another image</button>
      </aside>
    </div>
  )
}
