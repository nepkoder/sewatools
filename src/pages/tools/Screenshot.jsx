import { useEffect, useState } from 'react'
import { Clipboard, Sparkles } from 'lucide-react'
import { Workbench, Stage, PreviewImg, Stat, DownloadBtn } from '../../components/Workbench'
import { Segmented, NumberField, ColorField } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, formatBytes, makeCanvas } from '../../utils/image'

export default function Screenshot() {
  const { image, load, reset } = useImage()
  const [format, setFormat] = useState('png')
  const [out, setOut] = useState(null)
  // test-image generator
  const [w, setW] = useState(1200)
  const [h, setH] = useState(630)
  const [c1, setC1] = useState('#6d5ef7')
  const [c2, setC2] = useState('#12c2b6')

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const canvas = makeCanvas(image.width, image.height)
      canvas.getContext('2d').drawImage(image.img, 0, 0)
      const blob = await canvasToBlob(canvas, format === 'png' ? 'image/png' : 'image/jpeg', 0.92)
      if (alive)
        setOut((prev) => {
          if (prev?.url) URL.revokeObjectURL(prev.url)
          return { url: URL.createObjectURL(blob), blob, size: blob.size }
        })
    })()
    return () => {
      alive = false
    }
  }, [image, format])

  const generate = async () => {
    const canvas = makeCanvas(w, h)
    const ctx = canvas.getContext('2d')
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
    grad.addColorStop(0, c1)
    grad.addColorStop(1, c2)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = 'rgba(255,255,255,0.92)'
    ctx.font = `bold ${Math.round(canvas.height / 8)}px Inter, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(`${w} × ${h}`, canvas.width / 2, canvas.height / 2)
    const blob = await canvasToBlob(canvas, 'image/png')
    const file = new File([blob], 'test-image.png', { type: 'image/png' })
    load(file)
  }

  if (!image) {
    return (
      <div className="space-y-6">
        <div className="card grid place-items-center gap-4 p-12 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-500/10 text-brand-500">
            <Clipboard className="h-7 w-7" />
          </span>
          <div>
            <p className="font-display text-lg font-semibold">Paste a screenshot</p>
            <p className="text-sm text-slate-500">
              Copy any image or take a screenshot, then press{' '}
              <kbd className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-white/10">Ctrl/⌘ + V</kbd>{' '}
              anywhere on this page.
            </p>
          </div>
        </div>

        <div className="card space-y-4 p-5">
          <p className="flex items-center gap-2 font-display font-semibold">
            <Sparkles className="h-4 w-4 text-teal-500" /> Or generate a test image
          </p>
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="Width" value={w} min={16} max={4096} suffix="px" onChange={setW} />
            <NumberField label="Height" value={h} min={16} max={4096} suffix="px" onChange={setH} />
            <ColorField label="From" value={c1} onChange={setC1} />
            <ColorField label="To" value={c2} onChange={setC2} />
          </div>
          <button onClick={generate} className="btn-primary w-full">
            <Sparkles className="h-4 w-4" /> Generate
          </button>
        </div>
      </div>
    )
  }

  return (
    <Workbench
      onReset={reset}
      controls={
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="label">Save as</span>
            <Segmented
              value={format}
              onChange={setFormat}
              options={[
                { value: 'png', label: 'PNG' },
                { value: 'jpg', label: 'JPG' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Dimensions" value={`${image.width} × ${image.height}`} />
            <Stat label="Size" value={out ? formatBytes(out.size) : '…'} accent />
          </div>
          {out && (
            <DownloadBtn className="w-full" onClick={() => download(out.blob, `screenshot.${format}`)}>
              Download {format.toUpperCase()}
            </DownloadBtn>
          )}
          <p className="text-xs text-slate-400">Tip: you can paste another image any time to replace this one.</p>
        </div>
      }
    >
      <Stage>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
