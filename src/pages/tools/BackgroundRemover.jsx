import { useEffect, useRef, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, DownloadBtn } from '../../components/Workbench'
import { ColorField, Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, swapExt } from '../../utils/image'

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

export default function BackgroundRemover() {
  const { image, load, reset } = useImage()
  const canvasRef = useRef(null)
  const [target, setTarget] = useState('#ffffff')
  const [tolerance, setTolerance] = useState(40)
  const [feather, setFeather] = useState(8)

  useEffect(() => {
    if (!image || !canvasRef.current) return
    const canvas = canvasRef.current
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(image.img, 0, 0)
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const px = data.data
    const [tr, tg, tb] = hexToRgb(target)
    const tol = (tolerance / 100) * 441 // max rgb distance ~441
    const soft = (feather / 100) * 441
    for (let i = 0; i < px.length; i += 4) {
      const d = Math.sqrt((px[i] - tr) ** 2 + (px[i + 1] - tg) ** 2 + (px[i + 2] - tb) ** 2)
      if (d <= tol) px[i + 3] = 0
      else if (d <= tol + soft) px[i + 3] = Math.round(((d - tol) / soft) * px[i + 3])
    }
    ctx.putImageData(data, 0, 0)
  }, [image, target, tolerance, feather])

  const sample = (e) => {
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)
    // sample from the ORIGINAL image, not the edited canvas
    const tmp = document.createElement('canvas')
    tmp.width = image.width; tmp.height = image.height
    const tctx = tmp.getContext('2d'); tctx.drawImage(image.img, 0, 0)
    const [r, g, b] = tctx.getImageData(x, y, 1, 1).data
    setTarget(`#${[r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('')}`)
  }

  const save = async () => {
    const blob = await canvasToBlob(canvasRef.current, 'image/png')
    download(blob, swapExt(image.file.name, 'png'))
  }

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-4">
        <ColorField label="Color to remove" value={target} onChange={setTarget} />
        <Slider label="Tolerance" value={tolerance} min={1} max={80} suffix="%" onChange={setTolerance} />
        <Slider label="Edge feather" value={feather} min={0} max={30} suffix="%" onChange={setFeather} />
        <p className="text-xs text-slate-400">Click anywhere on the image to sample the background color. Works best on flat, single-color backgrounds.</p>
        <DownloadBtn className="w-full" onClick={save}>Download PNG</DownloadBtn>
      </div>
    }>
      <div className="card grid place-items-center overflow-auto p-4">
        <canvas
          ref={canvasRef}
          onClick={sample}
          className="checker max-h-[58vh] max-w-full cursor-crosshair rounded-xl object-contain"
          style={{ width: 'auto', height: 'auto' }}
        />
      </div>
    </Workbench>
  )
}
