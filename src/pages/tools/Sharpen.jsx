import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, DownloadBtn } from '../../components/Workbench'
import { Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, convolve, download, makeCanvas, swapExt } from '../../utils/image'

export default function Sharpen() {
  const { image, load, reset } = useImage()
  const [amount, setAmount] = useState(1)
  const [out, setOut] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!image) return
    let alive = true
    setBusy(true)
    const id = setTimeout(async () => {
      const canvas = makeCanvas(image.width, image.height)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(image.img, 0, 0)
      if (amount > 0) {
        const a = amount
        const kernel = [0, -a, 0, -a, 1 + 4 * a, -a, 0, -a, 0]
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
        ctx.putImageData(convolve(data, kernel), 0, 0)
      }
      const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
      const url = URL.createObjectURL(blob)
      if (alive) { setOut((p) => { if (p?.url) URL.revokeObjectURL(p.url); return { blob, url } }); setBusy(false) }
    }, 120)
    return () => { alive = false; clearTimeout(id) }
  }, [image, amount])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <Slider label="Sharpen amount" value={amount} min={0} max={4} step={0.1} onChange={setAmount} />
        <p className="text-xs text-slate-400">A convolution kernel boosts edge contrast. Keep it subtle — too much adds noise and halos.</p>
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, 'png'))} />
      </div>
    }>
      <Stage className={busy ? 'opacity-70' : ''}>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
