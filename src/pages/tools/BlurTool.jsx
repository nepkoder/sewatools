import { useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, DownloadBtn } from '../../components/Workbench'
import { Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

export default function BlurTool() {
  const { image, load, reset } = useImage()
  const [radius, setRadius] = useState(4)

  const save = async () => {
    const canvas = makeCanvas(image.width, image.height)
    const ctx = canvas.getContext('2d')
    ctx.filter = `blur(${radius}px)`
    ctx.drawImage(image.img, 0, 0)
    const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
    download(blob, swapExt(image.file.name, 'png'))
  }

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <Slider label="Blur radius" value={radius} min={0} max={40} suffix="px" onChange={setRadius} />
        <p className="text-xs text-slate-400">Higher values produce a softer, dreamier image. Great for backgrounds and privacy redaction.</p>
        <DownloadBtn className="w-full" onClick={save} />
      </div>
    }>
      <Stage>
        <div className="max-h-[60vh] overflow-auto rounded-xl">
          <img src={image.url} alt="blurred" style={{ filter: `blur(${radius}px)` }} className="mx-auto max-h-[58vh] object-contain" />
        </div>
      </Stage>
    </Workbench>
  )
}
