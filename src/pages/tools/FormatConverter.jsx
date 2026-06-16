import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, Stat, DownloadBtn } from '../../components/Workbench'
import { Segmented, Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { MIME, canvasToBlob, drawToCanvas, download, formatBytes, swapExt } from '../../utils/image'

export default function FormatConverter() {
  const { image, load, reset } = useImage()
  const [format, setFormat] = useState('png')
  const [quality, setQuality] = useState(92)
  const [out, setOut] = useState(null)

  const lossy = format !== 'png'

  useEffect(() => {
    if (!image) return
    let alive = true
    ;(async () => {
      const canvas = drawToCanvas(image.img)
      const blob = await canvasToBlob(canvas, MIME[format], quality / 100)
      const url = URL.createObjectURL(blob)
      if (alive) setOut((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url)
        return { blob, url, size: blob.size }
      })
    })()
    return () => {
      alive = false
    }
  }, [image, format, quality])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <div className="space-y-2">
          <span className="label">Convert to</span>
          <Segmented value={format} onChange={setFormat} options={[
            { value: 'png', label: 'PNG' }, { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WEBP' },
          ]} />
        </div>
        {lossy && <Slider label="Quality" value={quality} min={10} max={100} suffix="%" onChange={setQuality} />}
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Original" value={formatBytes(image.file.size)} />
          <Stat label={`${format.toUpperCase()} output`} value={out ? formatBytes(out.size) : '…'} accent />
        </div>
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, format))}>
          Download {format.toUpperCase()}
        </DownloadBtn>
      </div>
    }>
      <Stage>{out && <PreviewImg src={out.url} />}</Stage>
    </Workbench>
  )
}
