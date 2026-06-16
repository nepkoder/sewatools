import { useEffect, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, Stat, DownloadBtn } from '../../components/Workbench'
import { Segmented, Slider } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { MIME, canvasToBlob, drawToCanvas, download, formatBytes, swapExt } from '../../utils/image'

export default function ImageCompressor() {
  const { image, load, reset } = useImage()
  const [quality, setQuality] = useState(70)
  const [format, setFormat] = useState('jpg')
  const [out, setOut] = useState(null)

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
    return () => { alive = false }
  }, [image, quality, format])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const saved = out ? Math.max(0, Math.round((1 - out.size / image.file.size) * 100)) : 0

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <div className="space-y-2">
          <span className="label">Output format</span>
          <Segmented value={format} onChange={setFormat} options={[
            { value: 'jpg', label: 'JPG' }, { value: 'webp', label: 'WEBP' },
          ]} />
        </div>
        <Slider label="Quality" value={quality} min={10} max={100} suffix="%" onChange={setQuality} />
        <div className="grid grid-cols-2 gap-2">
          <Stat label="Original" value={formatBytes(image.file.size)} />
          <Stat label="Compressed" value={out ? formatBytes(out.size) : '…'} accent />
        </div>
        <div className="rounded-xl bg-teal-500/10 px-3 py-2.5 text-center">
          <span className="font-display text-2xl font-bold text-teal-600 dark:text-teal-400">{saved}%</span>
          <span className="ml-1 text-sm text-slate-500">smaller</span>
        </div>
        <DownloadBtn className="w-full" onClick={() => download(out.blob, swapExt(image.file.name, format))} />
      </div>
    }>
      <Stage>{out && <PreviewImg src={out.url} checker={false} />}</Stage>
    </Workbench>
  )
}
