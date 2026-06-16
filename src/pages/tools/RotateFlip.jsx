import { useEffect, useState } from 'react'
import { RotateCcw, RotateCw, FlipHorizontal2, FlipVertical2 } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, DownloadBtn } from '../../components/Workbench'
import { Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

export default function RotateFlip() {
  const { image, load, reset } = useImage()
  const [angle, setAngle] = useState(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [out, setOut] = useState(null)

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const rad = (angle * Math.PI) / 180
      const sin = Math.abs(Math.sin(rad))
      const cos = Math.abs(Math.cos(rad))
      const w = image.width
      const h = image.height
      const nw = w * cos + h * sin
      const nh = w * sin + h * cos
      const canvas = makeCanvas(nw, nh)
      const ctx = canvas.getContext('2d')
      ctx.translate(nw / 2, nh / 2)
      ctx.rotate(rad)
      ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1)
      ctx.drawImage(image.img, -w / 2, -h / 2)
      const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
      const url = URL.createObjectURL(blob)
      if (alive) setOut((p) => { if (p?.url) URL.revokeObjectURL(p.url); return { blob, url } })
    })()
    return () => { alive = false }
  }, [image, angle, flipH, flipV])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-2">
          <button className="btn-ghost" onClick={() => setAngle((a) => (a - 90 + 360) % 360)}><RotateCcw className="h-4 w-4" /> 90° left</button>
          <button className="btn-ghost" onClick={() => setAngle((a) => (a + 90) % 360)}><RotateCw className="h-4 w-4" /> 90° right</button>
          <button className={`btn-ghost ${flipH ? 'ring-2 ring-brand-500' : ''}`} onClick={() => setFlipH((v) => !v)}><FlipHorizontal2 className="h-4 w-4" /> Flip H</button>
          <button className={`btn-ghost ${flipV ? 'ring-2 ring-brand-500' : ''}`} onClick={() => setFlipV((v) => !v)}><FlipVertical2 className="h-4 w-4" /> Flip V</button>
        </div>
        <Slider label="Free rotation" value={angle} min={0} max={359} suffix="°" onChange={setAngle} />
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, 'png'))} />
      </div>
    }>
      <Stage>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
