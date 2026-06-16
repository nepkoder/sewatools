import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ToolLayout from './components/ToolLayout'
import Landing from './pages/Landing'
import ToolsIndex from './pages/ToolsIndex'
import { useTheme } from './hooks/useTheme'
import { toolBySlug } from './data/tools'

// Core
import FormatConverter from './pages/tools/FormatConverter'
import ImageCompressor from './pages/tools/ImageCompressor'
import ImageResizer from './pages/tools/ImageResizer'
import ImageCropper from './pages/tools/ImageCropper'
import RotateFlip from './pages/tools/RotateFlip'
// Edit
import Filters from './pages/tools/Filters'
import BlurTool from './pages/tools/BlurTool'
import Sharpen from './pages/tools/Sharpen'
import Watermark from './pages/tools/Watermark'
import BorderRadius from './pages/tools/BorderRadius'
import ColorOverlay from './pages/tools/ColorOverlay'
import BackgroundRemover from './pages/tools/BackgroundRemover'
import CmykConverter from './pages/tools/CmykConverter'
// Utility
import Metadata from './pages/tools/Metadata'
import ColorPicker from './pages/tools/ColorPicker'
import Palette from './pages/tools/Palette'
import FormatPreview from './pages/tools/FormatPreview'
import ToBase64 from './pages/tools/ToBase64'
import FromBase64 from './pages/tools/FromBase64'
import Merge from './pages/tools/Merge'
import Bulk from './pages/tools/Bulk'
import Screenshot from './pages/tools/Screenshot'
// Studio
import Designer from './pages/tools/Designer'

const COMPONENTS = {
  'format-converter': FormatConverter,
  'image-compressor': ImageCompressor,
  'image-resizer': ImageResizer,
  'image-cropper': ImageCropper,
  'rotate-flip': RotateFlip,
  filters: Filters,
  blur: BlurTool,
  sharpen: Sharpen,
  watermark: Watermark,
  'border-radius': BorderRadius,
  'color-overlay': ColorOverlay,
  'background-remover': BackgroundRemover,
  cmyk: CmykConverter,
  metadata: Metadata,
  'color-picker': ColorPicker,
  palette: Palette,
  'format-preview': FormatPreview,
  'to-base64': ToBase64,
  'from-base64': FromBase64,
  merge: Merge,
  bulk: Bulk,
  screenshot: Screenshot,
  designer: Designer,
}

function ToolRoute() {
  const { pathname } = useLocation()
  const slug = pathname.split('/').pop()
  const Tool = COMPONENTS[slug]
  if (!toolBySlug(slug) || !Tool) return <Navigate to="/tools" replace />
  return (
    <ToolLayout>
      <Tool />
    </ToolLayout>
  )
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  const theme = useTheme()
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <Navbar theme={theme} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/tools" element={<ToolsIndex />} />
          <Route path="/tools/:slug" element={<ToolRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
