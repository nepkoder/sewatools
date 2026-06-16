import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, Stat, DownloadBtn } from '../../components/Workbench'
import { NumberField, Slider, Toggle } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, drawToCanvas, download, swapExt } from '../../utils/image'

export default function ImageResizer() {
  const { image, load, reset } = useImage()
  const [w, setW] = useState(0)
  const [h, setH] = useState(0)
  const [lock, setLock] = useState(true)
  const [scale, setScale] = useState(100)
  const [out, setOut] = useState(null)

  useEffect(() => {
    if (image) {
      setW(image.width)
      setH(image.height)
      setScale(100)
    }
  }, [image])

  const ratio = image ? image.width / image.height : 1

  const setWidth = (v) => {
    setW(v)
    if (lock && v) setH(Math.round(v / ratio))
  }
  const setHeight = (v) => {
    setH(v)
    if (lock && v) setW(Math.round(v * ratio))
  }
  const applyScale = (s) => {
    setScale(s)
    setW(Math.round(image.width * (s / 100)))
    setH(Math.round(image.height * (s / 100)))
  }

  useEffect(() => {
    if (!image || !w || !h) return
    let alive = true
    ;(async () => {
      const canvas = drawToCanvas(image.img, w, h)
      const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
      const url = URL.createObjectURL(blob)
      if (alive) setOut((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url)
        return { blob, url }
      })
    })()
    return () => { alive = false }
  }, [image, w, h])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Width" value={w} onChange={setWidth} min={1} suffix="px" />
          <NumberField label="Height" value={h} onChange={setHeight} min={1} suffix="px" />
        </div>
        <Toggle label="Lock aspect ratio" checked={lock} onChange={setLock} />
        <Slider label="Scale" value={scale} min={5} max={200} suffix="%" onChange={applyScale} />
        <Stat label="New size" value={`${w} × ${h} px`} accent />
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, (image.file.type || 'image/png').split('/')[1]))} />
      </div>
    }>
      <Stage><Stat label="Original" value={`${image.width} × ${image.height} px`} />{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
