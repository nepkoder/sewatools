import { useCallback, useRef, useState } from 'react'
import { ImagePlus, Upload } from 'lucide-react'

export default function Dropzone({ onFiles, multiple = false, accept = 'image/*', compact = false, label }) {
  const inputRef = useRef(null)
  const [drag, setDrag] = useState(false)

  const handle = useCallback(
    (fileList) => {
      const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'))
      if (files.length) onFiles(multiple ? files : [files[0]])
    },
    [multiple, onFiles]
  )

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault()
        setDrag(true)
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault()
        setDrag(false)
        handle(e.dataTransfer.files)
      }}
      className={`group relative grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed text-center transition-all ${
        drag
          ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
          : 'border-slate-300 hover:border-brand-400 hover:bg-slate-50 dark:border-white/15 dark:hover:bg-white/5'
      } ${compact ? 'p-6' : 'p-10 sm:p-14'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handle(e.target.files)
          e.target.value = ''
        }}
      />
      <div className="space-y-3">
        <div
          className={`mx-auto grid place-items-center rounded-2xl bg-brand-500/10 text-brand-500 transition group-hover:scale-105 ${
            compact ? 'h-11 w-11' : 'h-14 w-14'
          }`}
        >
          {drag ? <Upload className="h-6 w-6" /> : <ImagePlus className="h-6 w-6" />}
        </div>
        <div>
          <p className="font-medium">{label || (multiple ? 'Drop images here' : 'Drop an image here')}</p>
          <p className="text-sm text-slate-400">or click to browse{!compact && ' · paste also works'}</p>
        </div>
      </div>
    </div>
  )
}
