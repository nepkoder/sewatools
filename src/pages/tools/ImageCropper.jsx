import { useEffect, useRef, useState } from 'react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stat, DownloadBtn } from '../../components/Workbench'
import { Select } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { canvasToBlob, download, makeCanvas, swapExt } from '../../utils/image'

const RATIOS = [
  { value: 'free', label: 'Freeform', r: null },
  { value: '1', label: 'Square 1:1', r: 1 },
  { value: '1.7778', label: 'Wide 16:9', r: 16 / 9 },
  { value: '1.3333', label: 'Photo 4:3', r: 4 / 3 },
  { value: '0.8', label: 'Portrait 4:5', r: 4 / 5 },
]

export default function ImageCropper() {
  const { image, load, reset } = useImage()
  const wrapRef = useRef(null)
  const [box, setBox] = useState(null) // displayed coords {x,y,w,h}
  const [disp, setDisp] = useState({ w: 0, h: 0, scale: 1 })
  const [ratioKey, setRatioKey] = useState('free')
  const drag = useRef(null)
  const ratio = RATIOS.find((r) => r.value === ratioKey)?.r

  // Fit image into the wrapper to compute displayed size.
  useEffect(() => {
    if (!image || !wrapRef.current) return
    const measure = () => {
      const maxW = wrapRef.current.clientWidth
      const maxH = Math.min(window.innerHeight * 0.6, 560)
      const s = Math.min(maxW / image.width, maxH / image.height, 1)
      const w = image.width * s
      const h = image.height * s
      setDisp({ w, h, scale: s })
      setBox({ x: w * 0.15, y: h * 0.15, w: w * 0.7, h: h * 0.7 })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [image])

  const clamp = (b) => {
    let { x, y, w, h } = b
    w = Math.max(20, w)
    h = Math.max(20, h)
    if (ratio) h = w / ratio
    x = Math.min(Math.max(0, x), disp.w - w)
    y = Math.min(Math.max(0, y), disp.h - h)
    w = Math.min(w, disp.w - x)
    h = Math.min(h, disp.h - y)
    if (ratio) {
      h = Math.min(h, disp.h - y)
      w = h * ratio
    }
    return { x, y, w, h }
  }

  const pointer = (e) => {
    const rect = wrapRef.current.getBoundingClientRect()
    return { px: e.clientX - rect.left, py: e.clientY - rect.top }
  }

  const onDown = (mode) => (e) => {
    e.preventDefault()
    const { px, py } = pointer(e)
    drag.current = { mode, startX: px, startY: py, orig: box }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  const onMove = (e) => {
    if (!drag.current) return
    const { px, py } = pointer(e)
    const { mode, startX, startY, orig } = drag.current
    const dx = px - startX
    const dy = py - startY
    if (mode === 'move') {
      setBox(clamp({ ...orig, x: orig.x + dx, y: orig.y + dy }))
    } else if (mode === 'new') {
      const x = Math.min(startX, px)
      const y = Math.min(startY, py)
      setBox(clamp({ x, y, w: Math.abs(dx), h: Math.abs(dy) }))
    } else {
      // corner resize: se, sw, ne, nw
      let { x, y, w, h } = orig
      if (mode.includes('e')) w = orig.w + dx
      if (mode.includes('s')) h = orig.h + dy
      if (mode.includes('w')) { x = orig.x + dx; w = orig.w - dx }
      if (mode.includes('n')) { y = orig.y + dy; h = orig.h - dy }
      setBox(clamp({ x, y, w, h }))
    }
  }

  const onUp = () => {
    drag.current = null
    window.removeEventListener('pointermove', onMove)
    window.removeEventListener('pointerup', onUp)
  }

  useEffect(() => { if (box) setBox((b) => clamp(b)) }, [ratioKey]) // eslint-disable-line

  const doCrop = async () => {
    const s = disp.scale
    const sx = box.x / s
    const sy = box.y / s
    const sw = box.w / s
    const sh = box.h / s
    const canvas = makeCanvas(sw, sh)
    canvas.getContext('2d').drawImage(image.img, sx, sy, sw, sh, 0, 0, sw, sh)
    const blob = await canvasToBlob(canvas, image.file.type || 'image/png')
    download(blob, swapExt(image.file.name, 'png'))
  }

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const handle = 'absolute h-3.5 w-3.5 rounded-full bg-white border-2 border-brand-500 shadow'

  return (
    <Workbench onReset={reset} controls={
      <div className="space-y-5">
        <Select label="Aspect ratio" value={ratioKey} onChange={setRatioKey} options={RATIOS} />
        {box && <Stat label="Crop size" value={`${Math.round(box.w / disp.scale)} × ${Math.round(box.h / disp.scale)} px`} accent />}
        <p className="text-xs text-slate-400">Drag the box to move it, pull the corners to resize, or drag on the image to draw a new selection.</p>
        <DownloadBtn className="w-full" onClick={doCrop}>Crop & download</DownloadBtn>
      </div>
    }>
      <div className="card grid place-items-center overflow-hidden p-4">
        <div
          ref={wrapRef}
          className="relative max-w-full select-none touch-none"
          style={{ width: disp.w || '100%', height: disp.h || 'auto' }}
          onPointerDown={(e) => { if (e.target === e.currentTarget || e.target.tagName === 'IMG') onDown('new')(e) }}
        >
          <img src={image.url} alt="to crop" className="pointer-events-none block h-full w-full" draggable={false} />
          {box && (
            <>
              <div className="pointer-events-none absolute inset-0 bg-black/45" style={{
                clipPath: `polygon(0 0, 100% 0, 100% 100%, 0 100%, 0 ${box.y}px, ${box.x}px ${box.y}px, ${box.x}px ${box.y + box.h}px, ${box.x + box.w}px ${box.y + box.h}px, ${box.x + box.w}px ${box.y}px, 0 ${box.y}px)`,
              }} />
              <div
                className="absolute cursor-move border-2 border-brand-500"
                style={{ left: box.x, top: box.y, width: box.w, height: box.h }}
                onPointerDown={onDown('move')}
              >
                <span className={handle} style={{ left: -7, top: -7, cursor: 'nwse-resize' }} onPointerDown={onDown('nw')} />
                <span className={handle} style={{ right: -7, top: -7, cursor: 'nesw-resize' }} onPointerDown={onDown('ne')} />
                <span className={handle} style={{ left: -7, bottom: -7, cursor: 'nesw-resize' }} onPointerDown={onDown('sw')} />
                <span className={handle} style={{ right: -7, bottom: -7, cursor: 'nwse-resize' }} onPointerDown={onDown('se')} />
              </div>
            </>
          )}
        </div>
      </div>
    </Workbench>
  )
}
