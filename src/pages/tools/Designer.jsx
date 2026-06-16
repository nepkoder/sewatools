import { useEffect, useRef, useState } from 'react'
import {
  Brush,
  Circle,
  Download,
  Eraser,
  Minus,
  Redo2,
  Square,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react'
import { Segmented, Slider, ColorField } from '../../components/ui/controls'
import { MIME, canvasToBlob, download } from '../../utils/image'

const SIZES = [
  { value: '900x600', label: '900 × 600' },
  { value: '1080x1080', label: 'Square' },
  { value: '1280x720', label: '16:9' },
  { value: '1200x630', label: 'Social' },
]

const TOOLS = [
  { id: 'brush', icon: Brush, label: 'Brush' },
  { id: 'line', icon: Minus, label: 'Line' },
  { id: 'rect', icon: Square, label: 'Rect' },
  { id: 'ellipse', icon: Circle, label: 'Ellipse' },
  { id: 'text', icon: Type, label: 'Text' },
  { id: 'eraser', icon: Eraser, label: 'Eraser' },
]

export default function Designer() {
  const canvasRef = useRef(null)
  const ctxRef = useRef(null)
  const history = useRef({ undo: [], redo: [] })
  const drag = useRef(null) // { startX, startY, lastX, lastY, snapshot }

  const [size, setSize] = useState('900x600')
  const [tool, setTool] = useState('brush')
  const [color, setColor] = useState('#6d5ef7')
  const [width, setWidth] = useState(8)
  const [textValue, setTextValue] = useState('Your text')
  const [format, setFormat] = useState('png')
  const [canUndo, setCanUndo] = useState(false)
  const [canRedo, setCanRedo] = useState(false)

  const [w, h] = size.split('x').map(Number)

  // (Re)initialize canvas when size changes.
  useEffect(() => {
    const canvas = canvasRef.current
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'
    ctxRef.current = ctx
    history.current = { undo: [], redo: [] }
    setCanUndo(false)
    setCanRedo(false)
  }, [w, h])

  const syncFlags = () => {
    setCanUndo(history.current.undo.length > 0)
    setCanRedo(history.current.redo.length > 0)
  }

  const snapshot = () => {
    const ctx = ctxRef.current
    const data = ctx.getImageData(0, 0, w, h)
    history.current.undo.push(data)
    if (history.current.undo.length > 40) history.current.undo.shift()
    history.current.redo = []
    syncFlags()
  }

  const undo = () => {
    const { undo: u, redo: r } = history.current
    if (!u.length) return
    const ctx = ctxRef.current
    r.push(ctx.getImageData(0, 0, w, h))
    ctx.putImageData(u.pop(), 0, 0)
    syncFlags()
  }

  const redo = () => {
    const { undo: u, redo: r } = history.current
    if (!r.length) return
    const ctx = ctxRef.current
    u.push(ctx.getImageData(0, 0, w, h))
    ctx.putImageData(r.pop(), 0, 0)
    syncFlags()
  }

  const clear = () => {
    snapshot()
    const ctx = ctxRef.current
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, w, h)
  }

  const pos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * w,
      y: ((e.clientY - rect.top) / rect.height) * h,
    }
  }

  const down = (e) => {
    e.preventDefault()
    const ctx = ctxRef.current
    const { x, y } = pos(e)

    if (tool === 'text') {
      snapshot()
      ctx.fillStyle = color
      ctx.font = `${Math.max(12, width * 4)}px Inter, sans-serif`
      ctx.textBaseline = 'top'
      ctx.fillText(textValue || 'Text', x, y)
      return
    }

    snapshot()
    canvasRef.current.setPointerCapture?.(e.pointerId)
    drag.current = {
      startX: x,
      startY: y,
      lastX: x,
      lastY: y,
      snapshot: ctx.getImageData(0, 0, w, h),
    }

    if (tool === 'brush' || tool === 'eraser') {
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color
      ctx.lineWidth = tool === 'eraser' ? width * 2 : width
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + 0.01, y + 0.01)
      ctx.stroke()
    }
  }

  const move = (e) => {
    if (!drag.current) return
    const ctx = ctxRef.current
    const { x, y } = pos(e)
    const d = drag.current

    if (tool === 'brush' || tool === 'eraser') {
      ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color
      ctx.lineWidth = tool === 'eraser' ? width * 2 : width
      ctx.beginPath()
      ctx.moveTo(d.lastX, d.lastY)
      ctx.lineTo(x, y)
      ctx.stroke()
      d.lastX = x
      d.lastY = y
      return
    }

    // Shape preview: restore snapshot, then draw fresh.
    ctx.putImageData(d.snapshot, 0, 0)
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    if (tool === 'line') {
      ctx.moveTo(d.startX, d.startY)
      ctx.lineTo(x, y)
    } else if (tool === 'rect') {
      ctx.rect(d.startX, d.startY, x - d.startX, y - d.startY)
    } else if (tool === 'ellipse') {
      const cx = (d.startX + x) / 2
      const cy = (d.startY + y) / 2
      ctx.ellipse(cx, cy, Math.abs(x - d.startX) / 2, Math.abs(y - d.startY) / 2, 0, 0, Math.PI * 2)
    }
    ctx.stroke()
  }

  const up = () => {
    drag.current = null
    syncFlags()
  }

  const exportImage = async () => {
    const blob = await canvasToBlob(canvasRef.current, MIME[format], 0.95)
    download(blob, `design.${format}`)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-5">
        <div className="card space-y-5 p-5">
          <div className="space-y-2">
            <span className="label">Tool</span>
            <div className="grid grid-cols-3 gap-2">
              {TOOLS.map((t) => {
                const Icon = t.icon
                const active = t.id === tool
                return (
                  <button
                    key={t.id}
                    onClick={() => setTool(t.id)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition ${
                      active
                        ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-300'
                        : 'border-slate-200 text-slate-500 hover:border-brand-300 dark:border-white/10 dark:hover:border-white/20'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>

          {tool === 'text' && (
            <label className="block space-y-1.5">
              <span className="label">Text</span>
              <input className="input" value={textValue} onChange={(e) => setTextValue(e.target.value)} />
            </label>
          )}

          {tool !== 'eraser' && <ColorField label="Color" value={color} onChange={setColor} />}
          <Slider label={tool === 'text' ? 'Text size' : 'Size'} value={width} min={1} max={60} suffix="px" onChange={setWidth} />

          <div className="grid grid-cols-2 gap-2">
            <button onClick={undo} disabled={!canUndo} className="btn-ghost justify-center disabled:opacity-40">
              <Undo2 className="h-4 w-4" /> Undo
            </button>
            <button onClick={redo} disabled={!canRedo} className="btn-ghost justify-center disabled:opacity-40">
              <Redo2 className="h-4 w-4" /> Redo
            </button>
          </div>
          <button onClick={clear} className="btn-ghost w-full justify-center text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10">
            <Trash2 className="h-4 w-4" /> Clear canvas
          </button>
        </div>

        <div className="card space-y-4 p-5">
          <div className="space-y-2">
            <span className="label">Canvas size</span>
            <Segmented value={size} onChange={setSize} options={SIZES} />
          </div>
          <div className="space-y-2">
            <span className="label">Export format</span>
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
          <button onClick={exportImage} className="btn-primary w-full">
            <Download className="h-4 w-4" /> Export {format.toUpperCase()}
          </button>
        </div>
      </aside>

      <section className="min-w-0">
        <div className="card grid place-items-center overflow-auto p-4">
          <canvas
            ref={canvasRef}
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerLeave={up}
            className="checker max-h-[68vh] max-w-full touch-none rounded-xl shadow-soft"
            style={{ cursor: tool === 'text' ? 'text' : 'crosshair', aspectRatio: `${w} / ${h}` }}
          />
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">
          Changing the canvas size starts a fresh canvas. Export before switching.
        </p>
      </section>
    </div>
  )
}
