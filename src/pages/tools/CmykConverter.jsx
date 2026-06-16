import { useEffect, useRef, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stat, DownloadBtn } from '../../components/Workbench'
import { Segmented, Toggle } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, rgbToCmyk } from '../../utils/image'

// view modes: composite CMYK round-trip, or a single ink separation plate.
const MODES = [
  { value: 'composite', label: 'CMYK' },
  { value: 'c', label: 'Cyan' },
  { value: 'm', label: 'Magenta' },
  { value: 'y', label: 'Yellow' },
  { value: 'k', label: 'Black' },
]

export default function CmykConverter() {
  const { image, load, reset } = useImage()
  const canvasRef = useRef(null)
  const [mode, setMode] = useState('composite')
  const [colorize, setColorize] = useState(true)
  const [avg, setAvg] = useState(null) // average ink coverage across the image
  const [hover, setHover] = useState(null) // CMYK under the cursor

  useEffect(() => {
    if (!image || !canvasRef.current) return
    const canvas = canvasRef.current
    canvas.width = image.width
    canvas.height = image.height
    const ctx = canvas.getContext('2d')
    ctx.drawImage(image.img, 0, 0)
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const px = imgData.data

    const sum = { c: 0, m: 0, y: 0, k: 0 }
    let count = 0

    for (let i = 0; i < px.length; i += 4) {
      const r = px[i]
      const g = px[i + 1]
      const b = px[i + 2]

      // per-pixel RGB -> CMYK (0..1 fractions, kept local for speed)
      const k = 1 - Math.max(r, g, b) / 255
      let c = 0
      let m = 0
      let y = 0
      if (k < 1) {
        c = (1 - r / 255 - k) / (1 - k)
        m = (1 - g / 255 - k) / (1 - k)
        y = (1 - b / 255 - k) / (1 - k)
      }

      if (px[i + 3] > 0) {
        sum.c += c
        sum.m += m
        sum.y += y
        sum.k += k
        count++
      }

      if (mode === 'composite') {
        // CMYK -> RGB round trip (a soft proof of the converted color)
        px[i] = Math.round(255 * (1 - c) * (1 - k))
        px[i + 1] = Math.round(255 * (1 - m) * (1 - k))
        px[i + 2] = Math.round(255 * (1 - y) * (1 - k))
      } else {
        const ink = mode === 'c' ? c : mode === 'm' ? m : mode === 'y' ? y : k
        if (colorize) {
          // ink laid on white paper
          px[i] = Math.round(255 * (1 - (mode === 'c' || mode === 'k' ? ink : 0)))
          px[i + 1] = Math.round(255 * (1 - (mode === 'm' || mode === 'k' ? ink : 0)))
          px[i + 2] = Math.round(255 * (1 - (mode === 'y' || mode === 'k' ? ink : 0)))
        } else {
          // grayscale plate: white = no ink, black = full coverage
          const v = Math.round(255 * (1 - ink))
          px[i] = v
          px[i + 1] = v
          px[i + 2] = v
        }
      }
    }

    ctx.putImageData(imgData, 0, 0)

    if (count) {
      setAvg({
        c: Math.round((sum.c / count) * 100),
        m: Math.round((sum.m / count) * 100),
        y: Math.round((sum.y / count) * 100),
        k: Math.round((sum.k / count) * 100),
      })
    }
  }, [image, mode, colorize])

  const probe = (e) => {
    if (!image) return
    const canvas = canvasRef.current
    const rect = canvas.getBoundingClientRect()
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)
    // sample CMYK from the ORIGINAL image, not the current view
    const tmp = document.createElement('canvas')
    tmp.width = image.width
    tmp.height = image.height
    const tctx = tmp.getContext('2d')
    tctx.drawImage(image.img, 0, 0)
    const [r, g, b] = tctx.getImageData(x, y, 1, 1).data
    setHover(rgbToCmyk(r, g, b))
  }

  const save = async () => {
    const blob = await canvasToBlob(canvasRef.current, 'image/png')
    const label = MODES.find((m) => m.value === mode).label.toLowerCase()
    const base = (image.file.name || 'image').replace(/\.[^.]+$/, '')
    download(blob, `${base}-${label}.png`)
  }

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const swatch = (c, m, y, k) => {
    const rr = Math.round(255 * (1 - c / 100) * (1 - k / 100))
    const gg = Math.round(255 * (1 - m / 100) * (1 - k / 100))
    const bb = Math.round(255 * (1 - y / 100) * (1 - k / 100))
    return `rgb(${rr}, ${gg}, ${bb})`
  }
  const readout = hover || avg

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <div className="space-y-2">
          <span className="label">Channel view</span>
          <Segmented value={mode} onChange={setMode} options={MODES} />
        </div>
        {mode !== 'composite' && (
          <Toggle label="Colorize plate" checked={colorize} onChange={setColorize} />
        )}
        {avg && (
          <div className="space-y-2">
            <span className="label">Average ink coverage</span>
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Cyan" value={`${avg.c}%`} accent={mode === 'c'} />
              <Stat label="Magenta" value={`${avg.m}%`} accent={mode === 'm'} />
              <Stat label="Yellow" value={`${avg.y}%`} accent={mode === 'y'} />
              <Stat label="Black (K)" value={`${avg.k}%`} accent={mode === 'k'} />
            </div>
          </div>
        )}
        {readout && (
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-white/5">
            <div
              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 dark:border-white/10"
              style={{ background: swatch(readout.c, readout.m, readout.y, readout.k) }}
            />
            <div>
              <div className="label">{hover ? 'Pixel (CMYK)' : 'Image average (CMYK)'}</div>
              <div className="font-mono text-sm font-medium">
                {readout.c} · {readout.m} · {readout.y} · {readout.k}
              </div>
            </div>
          </div>
        )}
        <p className="text-xs text-slate-400">
          RGB → CMYK ink separation. The composite is a soft proof of the converted color;
          plates show each ink. Hover the image to read a pixel’s CMYK values. Note: browsers
          export RGB files, so the download is an RGB rendering of the selected view.
        </p>
        <DownloadBtn className="w-full" onClick={save}>Download PNG</DownloadBtn>
      </div>
    }>
      <div className="card grid place-items-center overflow-auto p-4">
        <canvas
          ref={canvasRef}
          onMouseMove={probe}
          onMouseLeave={() => setHover(null)}
          className="max-h-[58vh] max-w-full cursor-crosshair rounded-xl object-contain"
          style={{ width: 'auto', height: 'auto' }}
        />
      </div>
    </Workbench>
  )
}
