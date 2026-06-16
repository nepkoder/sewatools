import { useState } from 'react'
import { Download, ImageOff } from 'lucide-react'
import { Stage, PreviewImg, Stat } from '../../components/Workbench'
import { canvasToBlob, download, drawToCanvas, formatBytes, loadImageFromSrc } from '../../utils/image'

export default function FromBase64() {
  const [text, setText] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const decode = async () => {
    const raw = text.trim()
    if (!raw) return
    setBusy(true)
    setError('')
    const src = raw.startsWith('data:') ? raw : `data:image/png;base64,${raw}`
    try {
      const img = await loadImageFromSrc(src)
      const canvas = drawToCanvas(img)
      const blob = await canvasToBlob(canvas, 'image/png')
      setResult((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url)
        return { url: URL.createObjectURL(blob), blob, w: img.naturalWidth, h: img.naturalHeight }
      })
    } catch {
      setError('That does not look like a valid image string.')
      setResult(null)
    } finally {
      setBusy(false)
    }
  }

  const clear = () => {
    setText('')
    setError('')
    if (result?.url) URL.revokeObjectURL(result.url)
    setResult(null)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <aside className="space-y-5">
        <div className="card space-y-4 p-5">
          <label className="block space-y-1.5">
            <span className="label">Base64 or data URI</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="data:image/png;base64,iVBORw0KGgo…"
              className="input h-44 resize-none font-mono text-xs leading-relaxed"
            />
          </label>
          {error && <p className="text-sm text-rose-500">{error}</p>}
          <div className="grid grid-cols-2 gap-2">
            <button onClick={decode} disabled={busy || !text.trim()} className="btn-primary disabled:opacity-50">
              {busy ? 'Decoding…' : 'Decode'}
            </button>
            <button onClick={clear} className="btn-ghost">
              Clear
            </button>
          </div>
        </div>
        {result && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Dimensions" value={`${result.w} × ${result.h}`} />
              <Stat label="Decoded size" value={formatBytes(result.blob.size)} accent />
            </div>
            <button onClick={() => download(result.blob, 'decoded.png')} className="btn-primary w-full">
              <Download className="h-4 w-4" /> Download PNG
            </button>
          </div>
        )}
      </aside>
      <section className="min-w-0">
        <Stage>
          {result ? (
            <PreviewImg src={result.url} />
          ) : (
            <div className="grid place-items-center gap-2 text-slate-400">
              <ImageOff className="h-8 w-8" />
              <p className="text-sm">Paste a string and decode to preview it here.</p>
            </div>
          )}
        </Stage>
      </section>
    </div>
  )
}
