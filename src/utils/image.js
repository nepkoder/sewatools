// Shared helpers for the whole toolkit. Everything runs locally in-browser.

export const MIME = {
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  webp: 'image/webp',
}

export function formatBytes(bytes) {
  if (bytes === 0 || bytes == null) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(i === 0 ? 0 : 1))} ${sizes[i]}`
}

// Load a File (or Blob) into an HTMLImageElement.
export function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      resolve({ img, width: img.naturalWidth, height: img.naturalHeight, url })
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Could not read this image.'))
    }
    img.src = url
  })
}

// Load an image from any src string (data URI / url).
export function loadImageFromSrc(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load image.'))
    img.src = src
  })
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(w))
  c.height = Math.max(1, Math.round(h))
  return c
}

// Draw a source onto a fresh canvas and return it.
export function drawToCanvas(source, w, h) {
  const canvas = makeCanvas(w ?? source.width, h ?? source.height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height)
  return canvas
}

export function canvasToBlob(canvas, type = 'image/png', quality = 0.92) {
  return new Promise((resolve) => {
    canvas.toBlob((b) => resolve(b), type, quality)
  })
}

export function download(blobOrUrl, filename) {
  const a = document.createElement('a')
  a.href = blobOrUrl instanceof Blob ? URL.createObjectURL(blobOrUrl) : blobOrUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  if (blobOrUrl instanceof Blob) setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}

export function swapExt(name, ext) {
  const base = (name || 'image').replace(/\.[^.]+$/, '')
  return `${base}.${ext}`
}

// Color conversions
export function rgbToHex(r, g, b) {
  const h = (n) => n.toString(16).padStart(2, '0')
  return `#${h(r)}${h(g)}${h(b)}`.toUpperCase()
}

export function rgbToHsl(r, g, b) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2
  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      default:
        h = (r - g) / d + 4
    }
    h /= 6
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  }
}

// RGB (0-255) -> CMYK. Returns ink coverage as percentages (0-100).
export function rgbToCmyk(r, g, b) {
  const rr = r / 255
  const gg = g / 255
  const bb = b / 255
  const k = 1 - Math.max(rr, gg, bb)
  if (k >= 1) return { c: 0, m: 0, y: 0, k: 100 } // pure black, avoid /0
  const c = (1 - rr - k) / (1 - k)
  const m = (1 - gg - k) / (1 - k)
  const y = (1 - bb - k) / (1 - k)
  return {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  }
}

// CMYK (each 0-100) -> RGB (0-255).
export function cmykToRgb(c, m, y, k) {
  const cc = c / 100
  const mm = m / 100
  const yy = y / 100
  const kk = k / 100
  return {
    r: Math.round(255 * (1 - cc) * (1 - kk)),
    g: Math.round(255 * (1 - mm) * (1 - kk)),
    b: Math.round(255 * (1 - yy) * (1 - kk)),
  }
}

// Convolution (used by Sharpen). Operates on ImageData, returns new ImageData.
export function convolve(imageData, kernel) {
  const side = Math.round(Math.sqrt(kernel.length))
  const half = Math.floor(side / 2)
  const { data, width, height } = imageData
  const out = new Uint8ClampedArray(data.length)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let ky = 0; ky < side; ky++) {
        for (let kx = 0; kx < side; kx++) {
          const px = Math.min(width - 1, Math.max(0, x + kx - half))
          const py = Math.min(height - 1, Math.max(0, y + ky - half))
          const o = (py * width + px) * 4
          const w = kernel[ky * side + kx]
          r += data[o] * w
          g += data[o + 1] * w
          b += data[o + 2] * w
        }
      }
      const i = (y * width + x) * 4
      out[i] = r
      out[i + 1] = g
      out[i + 2] = b
      out[i + 3] = data[i + 3]
    }
  }
  return new ImageData(out, width, height)
}

// Median-cut palette extraction for the Palette Generator.
export function medianCut(imageData, count = 6) {
  const { data } = imageData
  const pixels = []
  for (let i = 0; i < data.length; i += 4 * 8) {
    if (data[i + 3] < 125) continue
    pixels.push([data[i], data[i + 1], data[i + 2]])
  }
  if (pixels.length === 0) return ['#FFFFFF']

  const buckets = [pixels]
  while (buckets.length < count) {
    let target = -1
    let maxRange = -1
    buckets.forEach((bucket, idx) => {
      if (bucket.length < 2) return
      const r = channelRange(bucket)
      if (r.range > maxRange) {
        maxRange = r.range
        target = idx
      }
    })
    if (target === -1) break
    const bucket = buckets[target]
    const { channel } = channelRange(bucket)
    bucket.sort((a, b) => a[channel] - b[channel])
    const mid = Math.floor(bucket.length / 2)
    buckets.splice(target, 1, bucket.slice(0, mid), bucket.slice(mid))
  }

  return buckets.map((bucket) => {
    const avg = [0, 0, 0]
    bucket.forEach((p) => {
      avg[0] += p[0]
      avg[1] += p[1]
      avg[2] += p[2]
    })
    return rgbToHex(
      Math.round(avg[0] / bucket.length),
      Math.round(avg[1] / bucket.length),
      Math.round(avg[2] / bucket.length)
    )
  })
}

function channelRange(bucket) {
  const min = [255, 255, 255]
  const max = [0, 0, 0]
  bucket.forEach((p) => {
    for (let c = 0; c < 3; c++) {
      min[c] = Math.min(min[c], p[c])
      max[c] = Math.max(max[c], p[c])
    }
  })
  const ranges = [max[0] - min[0], max[1] - min[1], max[2] - min[2]]
  const range = Math.max(...ranges)
  return { range, channel: ranges.indexOf(range) }
}
