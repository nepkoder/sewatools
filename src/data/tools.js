import {
  Repeat,
  Minimize2,
  Scaling,
  Crop,
  FlipHorizontal2,
  SlidersHorizontal,
  Droplets,
  Aperture,
  Stamp,
  Frame,
  Blend,
  Eraser,
  Info,
  Pipette,
  Palette,
  Columns2,
  Binary,
  FileImage,
  Combine,
  Boxes,
  Clipboard,
  Brush,
  Printer,
} from 'lucide-react'

export const CATEGORIES = [
  { id: 'core', label: 'Core processing', blurb: 'Convert, resize, crop and reshape.' },
  { id: 'edit', label: 'Enhance & edit', blurb: 'Filters, blur, watermark and color.' },
  { id: 'utility', label: 'Analyze & utility', blurb: 'Inspect, extract, encode and batch.' },
  { id: 'studio', label: 'Studio', blurb: 'A full canvas paint studio.' },
]

export const TOOLS = [
  // ---- Core processing ----
  { slug: 'format-converter', name: 'Format Converter', cat: 'core', icon: Repeat,
    tag: 'PNG · JPG · WEBP', desc: 'Switch between PNG, JPG and WEBP with quality control.' },
  { slug: 'image-compressor', name: 'Image Compressor', cat: 'core', icon: Minimize2,
    tag: 'Shrink files', desc: 'Cut file size up to 90% with a live size preview.' },
  { slug: 'image-resizer', name: 'Image Resizer', cat: 'core', icon: Scaling,
    tag: 'Exact pixels', desc: 'Resize to precise dimensions with optional aspect lock.' },
  { slug: 'image-cropper', name: 'Image Cropper', cat: 'core', icon: Crop,
    tag: 'Freeform · ratio', desc: 'Drag a crop box, freeform or fixed aspect ratio.' },
  { slug: 'rotate-flip', name: 'Rotate & Flip', cat: 'core', icon: FlipHorizontal2,
    tag: 'Any angle', desc: 'Rotate by any angle and flip horizontally or vertically.' },

  // ---- Enhance & edit ----
  { slug: 'filters', name: 'Image Filters', cat: 'edit', icon: SlidersHorizontal,
    tag: 'Live preview', desc: 'Brightness, contrast, saturation, sepia, hue and invert.' },
  { slug: 'blur', name: 'Blur Tool', cat: 'edit', icon: Droplets,
    tag: 'Gaussian', desc: 'Adjustable Gaussian blur radius with instant preview.' },
  { slug: 'sharpen', name: 'Sharpen Tool', cat: 'edit', icon: Aperture,
    tag: 'Unsharp mask', desc: 'Edge-detail sharpening with a convolution kernel.' },
  { slug: 'watermark', name: 'Watermark', cat: 'edit', icon: Stamp,
    tag: 'Text · tiling', desc: 'Stamp text watermarks with position, opacity and tiling.' },
  { slug: 'border-radius', name: 'Border & Radius', cat: 'edit', icon: Frame,
    tag: 'Frame it', desc: 'Add borders, rounded corners and a background fill.' },
  { slug: 'color-overlay', name: 'Color Overlay', cat: 'edit', icon: Blend,
    tag: '9 blend modes', desc: 'Solid or gradient overlays across nine blend modes.' },
  { slug: 'background-remover', name: 'Background Remover', cat: 'edit', icon: Eraser,
    tag: 'Color key', desc: 'Knock out a background color with adjustable tolerance.' },
  { slug: 'cmyk', name: 'RGB to CMYK', cat: 'edit', icon: Printer,
    tag: 'Print separations', desc: 'Convert to CMYK and view cyan, magenta, yellow and black plates.' },

  // ---- Analyze & utility ----
  { slug: 'metadata', name: 'Metadata Viewer', cat: 'utility', icon: Info,
    tag: 'EXIF · props', desc: 'See file properties, dimensions and EXIF data.' },
  { slug: 'color-picker', name: 'Color Picker', cat: 'utility', icon: Pipette,
    tag: 'HEX · RGB · HSL', desc: 'Pick any pixel and read its exact color values.' },
  { slug: 'palette', name: 'Palette Generator', cat: 'utility', icon: Palette,
    tag: 'Median cut', desc: 'Pull a dominant-color palette from any image.' },
  { slug: 'format-preview', name: 'Format Preview', cat: 'utility', icon: Columns2,
    tag: 'Compare sizes', desc: 'Compare PNG, JPG and WEBP output side by side.' },
  { slug: 'to-base64', name: 'Image to Base64', cat: 'utility', icon: Binary,
    tag: 'Data URI', desc: 'Encode any image to a Base64 string for HTML or CSS.' },
  { slug: 'from-base64', name: 'Base64 to Image', cat: 'utility', icon: FileImage,
    tag: 'Decode', desc: 'Turn a Base64 string back into a downloadable image.' },
  { slug: 'merge', name: 'Image Merge', cat: 'utility', icon: Combine,
    tag: 'Row · grid', desc: 'Combine multiple images horizontally, vertically or in a grid.' },
  { slug: 'bulk', name: 'Bulk Processor', cat: 'utility', icon: Boxes,
    tag: 'Batch', desc: 'Convert, compress or resize many images at once.' },
  { slug: 'screenshot', name: 'Screenshot Paste', cat: 'utility', icon: Clipboard,
    tag: 'Clipboard', desc: 'Paste from clipboard or generate a test image.' },

  // ---- Studio ----
  { slug: 'designer', name: 'Image Designer', cat: 'studio', icon: Brush,
    tag: 'Paint studio', desc: 'Draw, add shapes and text, undo/redo, then export.' },
]

export const toolBySlug = (slug) => TOOLS.find((t) => t.slug === slug)
export const toolsByCat = (cat) => TOOLS.filter((t) => t.cat === cat)
