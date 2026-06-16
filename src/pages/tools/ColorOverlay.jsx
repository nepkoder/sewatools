import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, DownloadBtn } from '../../components/Workbench'
import { ColorField, Segmented, Select, Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

const BLENDS = ['multiply', 'screen', 'overlay', 'darken', 'lighten', 'color-dodge', 'hard-light', 'hue', 'color']

export default function ColorOverlay() {
  const { image, load, reset } = useImage()
  const [mode, setMode] = useState('solid')
  const [c1, setC1] = useState('#6d5ef7')
  const [c2, setC2] = useState('#12c2b6')
  const [blend, setBlend] = useState('overlay')
  const [opacity, setOpacity] = useState(60)
  const [out, setOut] = useState(null)

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const canvas = makeCanvas(image.width, image.height)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image.img, 0, 0)
      ctx.save()
      ctx.globalAlpha = opacity / 100
      ctx.globalCompositeOperation = blend
      if (mode === 'gradient') {
        const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
        g.addColorStop(0, c1); g.addColorStop(1, c2)
        ctx.fillStyle = g
      } else {
        ctx.fillStyle = c1
      }
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.restore()
      // keep overlay inside original alpha
      ctx.globalCompositeOperation = 'destination-in'
      ctx.drawImage(image.img, 0, 0)
      const blob = await canvasToBlob(canvas, 'image/png')
      const url = URL.createObjectURL(blob)
      if (alive) setOut((p) => { if (p?.url) URL.revokeObjectURL(p.url); return { blob, url } })
    })()
    return () => { alive = false }
  }, [image, mode, c1, c2, blend, opacity])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-4">
        <Segmented value={mode} onChange={setMode} options={[{ value: 'solid', label: 'Solid' }, { value: 'gradient', label: 'Gradient' }]} />
        <ColorField label={mode === 'gradient' ? 'Color 1' : 'Color'} value={c1} onChange={setC1} />
        {mode === 'gradient' && <ColorField label="Color 2" value={c2} onChange={setC2} />}
        <Select label="Blend mode" value={blend} onChange={setBlend} options={BLENDS.map((b) => ({ value: b, label: b }))} />
        <Slider label="Opacity" value={opacity} min={0} max={100} suffix="%" onChange={setOpacity} />
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, 'png'))} />
      </div>
    }>
      <Stage>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
