import { useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, DownloadBtn } from '../../components/Workbench'
import { Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

const DEFAULTS = { brightness: 100, contrast: 100, saturate: 100, sepia: 0, hue: 0, invert: 0 }

export default function Filters() {
  const { image, load, reset } = useImage()
  const [f, setF] = useState(DEFAULTS)
  const set = (k) => (v) => setF((s) => ({ ...s, [k]: v }))

  const filterStr = `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) sepia(${f.sepia}%) hue-rotate(${f.hue}deg) invert(${f.invert}%)`

  const save = async () => {
    const canvas = makeCanvas(image.width, image.height)
    const ctx = canvas.getContext('2d')
    ctx.filter = filterStr
    ctx.drawImage(image.img, 0, 0)
    const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
    download(blob, swapExt(image.file.name, 'png'))
  }

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-4">
        <Slider label="Brightness" value={f.brightness} min={0} max={200} suffix="%" onChange={set('brightness')} />
        <Slider label="Contrast" value={f.contrast} min={0} max={200} suffix="%" onChange={set('contrast')} />
        <Slider label="Saturation" value={f.saturate} min={0} max={300} suffix="%" onChange={set('saturate')} />
        <Slider label="Sepia" value={f.sepia} min={0} max={100} suffix="%" onChange={set('sepia')} />
        <Slider label="Hue rotate" value={f.hue} min={0} max={360} suffix="°" onChange={set('hue')} />
        <Slider label="Invert" value={f.invert} min={0} max={100} suffix="%" onChange={set('invert')} />
        <div className="flex gap-2">
          <button className="btn-ghost flex-1" onClick={() => setF(DEFAULTS)}>Reset filters</button>
          <DownloadBtn onClick={save} />
        </div>
      </div>
    }>
      <Stage>
        <div className="max-h-[60vh] overflow-auto rounded-xl">
          <img src={image.url} alt="filtered" style={{ filter: filterStr }} className="mx-auto max-h-[58vh] object-contain" />
        </div>
      </Stage>
    </Workbench>
  )
}
