import { useCallback, useEffect, useState } from 'react'
import { loadImageFromFile } from '../utils/image'

// Manages a single loaded image: file + HTMLImageElement + dimensions.
// Set listenPaste to capture clipboard images while the tool is open.
export function useImage({ listenPaste = true } = {}) {
  const [state, setState] = useState(null) // { file, img, width, height, url }
  const [error, setError] = useState('')

  const load = useCallback(async (file) => {
    try {
      setError('')
      const res = await loadImageFromFile(file)
      setState((prev) => {
        if (prev?.url) URL.revokeObjectURL(prev.url)
        return { file, ...res }
      })
    } catch (e) {
      setError(e.message || 'Could not load image.')
    }
  }, [])

  const reset = useCallback(() => {
    setState((prev) => {
      if (prev?.url) URL.revokeObjectURL(prev.url)
      return null
    })
    setError('')
  }, [])

  useEffect(() => {
    if (!listenPaste) return
    const onPaste = (e) => {
      const item = Array.from(e.clipboardData?.items || []).find((i) =>
        i.type.startsWith('image/')
      )
      if (item) load(item.getAsFile())
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [listenPaste, load])

  return { image: state, error, load, reset, setError }
}
