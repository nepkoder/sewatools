import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg } from '../../components/Workbench'
import { Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { drawToCanvas, medianCut } from '../../utils/image'

function Swatch({ hex }) {
  const [done, setDone] = useState(false)
  const copy = () => {
    navigator.clipboard?.writeText(hex)
    setDone(true)
    setTimeout(() => setDone(false), 1200)
  }
  const dark = parseInt(hex.slice(1), 16) < 0x888888
  return (
    <button
      onClick={copy}
      className="group relative flex h-24 items-end overflow-hidden rounded-xl border border-black/5 transition hover:scale-[1.02] dark:border-white/10"
      style={{ background: hex }}
    >
      <span
        className={`flex w-full items-center justify-between px-2.5 py-1.5 font-mono text-xs font-medium ${
          dark ? 'text-white' : 'text-slate-900'
        }`}
      >
        {hex}
        {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />}
      </span>
    </button>
  )
}

export default function Palette() {
  const { image, load, reset } = useImage()
  const [count, setCount] = useState(6)
  const [colors, setColors] = useState([])

  useEffect(() => {
    if (!image) return
    const scale = Math.min(1, 200 / Math.max(image.width, image.height))
    const canvas = drawToCanvas(image.img, image.width * scale, image.height * scale)
    const ctx = canvas.getContext('2d')
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
    setColors(medianCut(data, count))
  }, [image, count])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const copyAll = () => navigator.clipboard?.writeText(colors.join(', '))

  return (
    <Workbench
      onReset={reset}
      controls={
        <div className="space-y-5">
          <Slider label="Colors" value={count} min={2} max={12} onChange={setCount} />
          <div className="grid grid-cols-2 gap-2.5">
            {colors.map((hex, i) => (
              <Swatch key={`${hex}-${i}`} hex={hex} />
            ))}
          </div>
          <button onClick={copyAll} className="btn-primary w-full">
            <Copy className="h-4 w-4" /> Copy all HEX
          </button>
        </div>
      }
    >
      <Stage>
        <PreviewImg src={image.url} />
      </Stage>
      <div className="flex h-12 overflow-hidden rounded-xl">
        {colors.map((hex, i) => (
          <div key={`bar-${hex}-${i}`} className="flex-1" style={{ background: hex }} />
        ))}
      </div>
    </Workbench>
  )
}
