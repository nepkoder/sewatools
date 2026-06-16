// Minimal, defensive EXIF reader. Returns a flat object of human-readable tags.
const TAGS = {
  0x010f: 'Make',
  0x0110: 'Model',
  0x0112: 'Orientation',
  0x0132: 'DateTime',
  0x829a: 'ExposureTime',
  0x829d: 'FNumber',
  0x8827: 'ISO',
  0x8769: '_ExifIFD',
  0x920a: 'FocalLength',
  0x9003: 'DateTimeOriginal',
  0xa002: 'PixelXDimension',
  0xa003: 'PixelYDimension',
}

const ORIENT = {
  1: 'Normal', 2: 'Mirrored', 3: 'Rotated 180°', 4: 'Mirrored, 180°',
  5: 'Mirrored, 90° CCW', 6: 'Rotated 90° CW', 7: 'Mirrored, 90° CW', 8: 'Rotated 90° CCW',
}

export async function readExif(file) {
  try {
    const buf = await file.arrayBuffer()
    const view = new DataView(buf)
    if (view.getUint16(0) !== 0xffd8) return null // not JPEG

    let offset = 2
    while (offset < view.byteLength) {
      const marker = view.getUint16(offset)
      if (marker === 0xffe1) {
        return parseApp1(view, offset + 4)
      }
      if ((marker & 0xff00) !== 0xff00) break
      offset += 2 + view.getUint16(offset + 2)
    }
    return null
  } catch {
    return null
  }
}

function parseApp1(view, start) {
  // "Exif\0\0"
  if (view.getUint32(start) !== 0x45786966) return null
  const tiff = start + 6
  const little = view.getUint16(tiff) === 0x4949
  const get16 = (o) => view.getUint16(o, little)
  const get32 = (o) => view.getUint32(o, little)

  const out = {}
  const readIFD = (dirStart) => {
    const count = get16(dirStart)
    for (let i = 0; i < count; i++) {
      const entry = dirStart + 2 + i * 12
      const tag = get16(entry)
      const type = get16(entry + 2)
      const num = get32(entry + 4)
      const name = TAGS[tag]
      const valOffset = entry + 8
      if (tag === 0x8769) {
        readIFD(tiff + get32(valOffset))
        continue
      }
      if (!name || name.startsWith('_')) continue
      let value
      if (type === 2) {
        // ascii
        const o = num > 4 ? tiff + get32(valOffset) : valOffset
        let s = ''
        for (let c = 0; c < num - 1; c++) s += String.fromCharCode(view.getUint8(o + c))
        value = s.trim()
      } else if (type === 3) {
        value = get16(valOffset)
      } else if (type === 4) {
        value = get32(valOffset)
      } else if (type === 5) {
        const o = tiff + get32(valOffset)
        value = get32(o) / get32(o + 4)
      }
      if (value === undefined || value === '') continue
      if (name === 'Orientation') value = ORIENT[value] || value
      if (name === 'ExposureTime' && value < 1) value = `1/${Math.round(1 / value)} s`
      if (name === 'FNumber') value = `f/${value}`
      if (name === 'FocalLength') value = `${value} mm`
      out[name] = value
    }
  }
  readIFD(tiff + get32(tiff + 4))
  return Object.keys(out).length ? out : null
}
