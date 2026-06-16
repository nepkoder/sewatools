import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, DownloadBtn } from '../../components/Workbench'
import { ColorField, Slider, Toggle } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

function roundRect(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

export default function BorderRadius() {
  const { image, load, reset } = useImage()
  const [border, setBorder] = useState(12)
  const [radius, setRadius] = useState(8)
  const [borderColor, setBorderColor] = useState('#ffffff')
  const [bg, setBg] = useState('#6d5ef7')
  const [transparent, setTransparent] = useState(true)
  const [out, setOut] = useState(null)

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const b = (border / 100) * Math.min(image.width, image.height)
      const W = image.width + b * 2
      const H = image.height + b * 2
      const r = (radius / 100) * Math.min(W, H) / 2
      const canvas = makeCanvas(W, H)
      const ctx = canvas.getContext('2d')
      // outer (border / background)
      if (!transparent) { ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H) }
      if (b > 0) { ctx.fillStyle = borderColor; roundRect(ctx, 0, 0, W, H, r); ctx.fill() }
      // inner image clipped to rounded rect
      ctx.save()
      const ir = Math.max(0, r - b)
      roundRect(ctx, b, b, image.width, image.height, ir)
      ctx.clip()
      ctx.drawImage(image.img, b, b)
      ctx.restore()
      const blob = await canvasToBlob(canvas, 'image/png')
      const url = URL.createObjectURL(blob)
      if (alive) setOut((p) => { if (p?.url) URL.revokeObjectURL(p.url); return { blob, url } })
    })()
    return () => { alive = false }
  }, [image, border, radius, borderColor, bg, transparent])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-4">
        <Slider label="Border thickness" value={border} min={0} max={20} suffix="%" onChange={setBorder} />
        <Slider label="Corner radius" value={radius} min={0} max={50} suffix="%" onChange={setRadius} />
        <ColorField label="Border color" value={borderColor} onChange={setBorderColor} />
        <Toggle label="Transparent background" checked={transparent} onChange={setTransparent} />
        {!transparent && <ColorField label="Background fill" value={bg} onChange={setBg} />}
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, 'png'))} />
      </div>
    }>
      <Stage>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
