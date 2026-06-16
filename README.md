# sewaTools

A privacy-first image toolkit — **23 tools that run entirely in your browser**. No uploads, no sign-up, no backend. Every image is processed locally with the Canvas API and never leaves your device.

Built with **Vite + React + Tailwind CSS**.

## Run locally

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Then open the URL shown in the terminal (usually http://localhost:5173).

### Build for production

```bash
npm run build      # outputs to /dist
npm run preview    # preview the production build
```

## The 23 tools

**Core processing** — Format Converter, Image Compressor, Image Resizer, Image Cropper, Rotate & Flip

**Enhance & edit** — Image Filters, Blur, Sharpen, Watermark, Border & Radius, Color Overlay, Background Remover, RGB to CMYK

**Analyze & utility** — Metadata Viewer, Color Picker, Palette Generator, Format Preview, Image to Base64, Base64 to Image, Image Merge, Bulk Processor, Screenshot Paste

**Studio** — Image Designer (brush, shapes, text, undo/redo, export)

## Project structure

```
src/
  components/      Navbar, Footer, Dropzone, Workbench, ToolLayout, AdSlot, ui/controls
  config/          ads.js (ad slots, disabled by default)
  data/            tools.js (the tool registry)
  hooks/           useImage, useTheme
  pages/           Landing, ToolsIndex
    tools/         one component per tool
  utils/           image.js (canvas helpers), exif.js
  App.jsx          routing
  main.jsx         entry
```

## Ads

Ad slots are wired but disabled. To enable them, edit `src/config/ads.js` and set `enabled: true`, then drop your network script into `src/components/AdSlot.jsx`.

## Notes

- Light and dark themes (toggle in the navbar; preference is saved).
- You can paste an image from the clipboard on most tools.
- Everything is client-side — works offline once loaded.
