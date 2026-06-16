import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, DownloadBtn } from '../../components/Workbench'
import { ColorField, Field, Select, Slider, Toggle } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

const POSITIONS = [
  { value: 'center', label: 'Center' },
  { value: 'top-left', label: 'Top left' }, { value: 'top-right', label: 'Top right' },
  { value: 'bottom-left', label: 'Bottom left' }, { value: 'bottom-right', label: 'Bottom right' },
]

export default function Watermark() {
  const { image, load, reset } = useImage()
  const [text, setText] = useState('© sewaTools')
  const [size, setSize] = useState(6)
  const [opacity, setOpacity] = useState(45)
  const [color, setColor] = useState('#ffffff')
  const [pos, setPos] = useState('bottom-right')
  const [tile, setTile] = useState(false)
  const [angle, setAngle] = useState(0)
  const [out, setOut] = useState(null)

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const canvas = makeCanvas(image.width, image.height)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image.img, 0, 0)
      const fontPx = Math.max(10, (size / 100) * image.width)
      ctx.font = `bold ${fontPx}px Inter, sans-serif`
      ctx.fillStyle = color
      ctx.globalAlpha = opacity / 100
      ctx.textBaseline = 'middle'
      if (tile) {
        const step = fontPx * 6
        ctx.textAlign = 'center'
        for (let y = 0; y < canvas.height + step; y += step) {
          for (let x = 0; x < canvas.width + step; x += step) {
            ctx.save(); ctx.translate(x, y); ctx.rotate((-25 * Math.PI) / 180); ctx.fillText(text, 0, 0); ctx.restore()
          }
        }
      } else {
        const pad = fontPx
        const m = ctx.measureText(text)
        let x = canvas.width / 2; let y = canvas.height / 2; ctx.textAlign = 'center'
        if (pos.includes('left')) { x = pad + m.width / 2 }
        if (pos.includes('right')) { x = canvas.width - pad - m.width / 2 }
        if (pos.includes('top')) { y = pad }
        if (pos.includes('bottom')) { y = canvas.height - pad }
        ctx.save(); ctx.translate(x, y); ctx.rotate((angle * Math.PI) / 180); ctx.fillText(text, 0, 0); ctx.restore()
      }
      const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
      const url = URL.createObjectURL(blob)
      if (alive) setOut((p) => { if (p?.url) URL.revokeObjectURL(p.url); return { blob, url } })
    })()
    return () => { alive = false }
  }, [image, text, size, opacity, color, pos, tile, angle])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-4">
        <Field label="Watermark text"><input className="input" value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <Slider label="Size" value={size} min={2} max={20} suffix="%" onChange={setSize} />
        <Slider label="Opacity" value={opacity} min={5} max={100} suffix="%" onChange={setOpacity} />
        <ColorField label="Color" value={color} onChange={setColor} />
        <Toggle label="Tile across image" checked={tile} onChange={setTile} />
        {!tile && <Select label="Position" value={pos} onChange={setPos} options={POSITIONS} />}
        {!tile && <Slider label="Rotation" value={angle} min={-90} max={90} suffix="°" onChange={setAngle} />}
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, 'png'))} />
      </div>
    }>
      <Stage>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
