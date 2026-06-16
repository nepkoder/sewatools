import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import Dropzone from '../../components/Dropzone'
import { Workbench, Stage, PreviewImg, Stat } from '../../components/Workbench'
import { Segmented } from '../../components/ui/controls'
import { useImage } from '../../hooks/useImage'
import { formatBytes } from '../../utils/image'

export default function ToBase64() {
  const { image, load, reset } = useImage()
  const [b64, setB64] = useState('')
  const [wrap, setWrap] = useState('raw')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!image) return
    const reader = new FileReader()
    reader.onload = () => setB64(reader.result)
    reader.readAsDataURL(image.file)
  }, [image])

  if (!image) return <Dropzone onFiles={(f) => load(f[0])} />

  const output =
    wrap === 'css'
      ? `background-image: url("${b64}");`
      : wrap === 'html'
      ? `<img src="${b64}" alt="" />`
      : b64

  const copy = () => {
    navigator.clipboard?.writeText(output)
    setDone(true)
    setTimeout(() => setDone(false), 1400)
  }

  return (
    <Workbench
      onReset={reset}
      controls={
        <div className="space-y-5">
          <div className="space-y-2">
            <span className="label">Wrap as</span>
            <Segmented
              value={wrap}
              onChange={setWrap}
              options={[
                { value: 'raw', label: 'Data URI' },
                { value: 'css', label: 'CSS' },
                { value: 'html', label: 'HTML' },
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Stat label="Source" value={formatBytes(image.file.size)} />
            <Stat label="Base64 length" value={`${b64.length.toLocaleString()} ch`} accent />
          </div>
          <button onClick={copy} className="btn-primary w-full">
            {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {done ? 'Copied' : 'Copy string'}
          </button>
          <p className="text-xs text-slate-400">
            Base64 adds roughly 33% size. Best for small icons embedded inline.
          </p>
        </div>
      }
    >
      <Stage className="min-h-[160px]">
        <PreviewImg src={image.url} />
      </Stage>
      <textarea
        readOnly
        value={output}
        onFocus={(e) => e.target.select()}
        className="input h-48 resize-none font-mono text-xs leading-relaxed"
      />
    </Workbench>
  )
}
