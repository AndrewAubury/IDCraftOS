import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Printer, Download, ZoomIn, ZoomOut, Maximize,
  MinusCircle, PlusCircle, RotateCcw
} from 'lucide-react'
import Button from '../components/common/Button'
import { mmToPx } from '../utils/converters'

const PrintPreview = () => {
  const { recordId } = useParams()
  const navigate = useNavigate()
  const canvasRef = useRef(null)
  
  const [record, setRecord] = useState(null)
  const [template, setTemplate] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [zoom, setZoom] = useState(1)
  const [copies, setCopies] = useState(1)
  const [selectedPrinter, setSelectedPrinter] = useState('')
  const [printers, setPrinters] = useState([])
  const [showBleed, setShowBleed] = useState(true)
  
  useEffect(() => {
    const init = async () => {
      setIsLoading(true)
      
      // Load record
      const recordData = await window.electronAPI.records.getByTemplate(parseInt(recordId))
      if (recordData && recordData.length > 0) {
        const rec = recordData[0]
        rec.data = JSON.parse(rec.data)
        setRecord(rec)
        
        // Load template
        const templateData = await window.electronAPI.templates.getById(rec.template_id)
        if (templateData) {
          templateData.design_data = JSON.parse(templateData.design_data)
          templateData.placeholders = JSON.parse(templateData.placeholders || '{}')
          setTemplate(templateData)
        }
      }
      
      // Get printers
      const printerList = await window.electronAPI.print.getPrinters()
      setPrinters(printerList || [])
      if (printerList && printerList.length > 0) {
        setSelectedPrinter(printerList[0].name)
      }
      
      setIsLoading(false)
    }
    
    init()
  }, [recordId])
  
  // Render card on canvas
  useEffect(() => {
    if (!canvasRef.current || !template || !record) return
    
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    
    const { width_mm, height_mm, orientation, bleed_mm, dpi } = template
    const cardWidth = orientation === 'landscape' ? height_mm : width_mm
    const cardHeight = orientation === 'landscape' ? width_mm : height_mm
    
    // Set canvas size with bleed
    const bleedPx = mmToPx(bleed_mm || 3, dpi)
    const cardWidthPx = mmToPx(cardWidth, dpi)
    const cardHeightPx = mmToPx(cardHeight, dpi)
    
    canvas.width = cardWidthPx + (bleedPx * 2)
    canvas.height = cardHeightPx + (bleedPx * 2)
    
    // Clear canvas
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    
    // Draw bleed area indicator
    if (showBleed) {
      ctx.strokeStyle = '#ef4444'
      ctx.setLineDash([5, 5])
      ctx.lineWidth = 2
      ctx.strokeRect(bleedPx, bleedPx, cardWidthPx, cardHeightPx)
      
      ctx.fillStyle = 'rgba(239, 68, 68, 0.05)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.clearRect(bleedPx, bleedPx, cardWidthPx, cardHeightPx)
    }
    
    // Draw card content
    ctx.save()
    ctx.translate(bleedPx, bleedPx)
    
    // Draw background
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, cardWidthPx, cardHeightPx)
    
    // Draw elements (simplified)
    const designData = template.design_data
    const side = designData.front || { elements: [] }
    
    side.elements?.forEach((element) => {
      const x = mmToPx(element.x, dpi)
      const y = mmToPx(element.y, dpi)
      const width = mmToPx(element.width || 20, dpi)
      const height = mmToPx(element.height || 20, dpi)
      
      ctx.save()
      ctx.translate(x + width / 2, y + height / 2)
      ctx.rotate((element.rotation || 0) * Math.PI / 180)
      ctx.translate(-width / 2, -height / 2)
      
      if (element.type === 'text') {
        const style = element.style || {}
        ctx.font = `${style.fontWeight || 'normal'} ${mmToPx(style.fontSize || 12, dpi) / 3.78}px ${style.fontFamily || 'Arial'}`
        ctx.fillStyle = style.color || '#000000'
        ctx.textAlign = style.textAlign || 'left'
        
        let content = element.content || ''
        if (element.placeholder) {
          const key = element.placeholder.replace(/[{}]/g, '')
          content = record.data[key] || element.exampleValue || content
        }
        
        ctx.fillText(content, 0, height / 2)
      } else if (element.type === 'rect') {
        const style = element.style || {}
        ctx.fillStyle = style.fill || '#3b82f6'
        ctx.fillRect(0, 0, width, height)
      } else if (element.type === 'image') {
        // Placeholder for image
        ctx.strokeStyle = '#cccccc'
        ctx.strokeRect(0, 0, width, height)
      }
      
      ctx.restore()
    })
    
    ctx.restore()
  }, [template, record, showBleed])
  
  const handlePrint = async () => {
    // Open print dialog
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    
    const canvas = canvasRef.current
    const imageData = canvas.toDataURL('image/png')
    
    printWindow.document.write(`
      <html>
        <head>
          <title>Print Card</title>
          <style>
            @page {
              size: ${template.width_mm}mm ${template.height_mm}mm;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              display: flex;
              justify-content: center;
              align-items: center;
              min-height: 100vh;
            }
            img {
              width: ${template.width_mm}mm;
              height: ${template.height_mm}mm;
              object-fit: contain;
            }
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="position: fixed; top: 10px; left: 10px; z-index: 1000;">
            <button onclick="window.print()" style="padding: 10px 20px; font-size: 16px; cursor: pointer;">
              Print Card
            </button>
          </div>
          <img src="${imageData}" />
        </body>
      </html>
    `)
    
    printWindow.document.close()
    
    // Record print
    await window.electronAPI.print.record(parseInt(recordId), selectedPrinter, copies)
  }
  
  const handleDownload = () => {
    const canvas = canvasRef.current
    const link = document.createElement('a')
    link.download = `card-${recordId}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }
  
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-dark-400">
        <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }
  
  return (
    <div className="h-full flex flex-col bg-dark-400">
      {/* Header */}
      <header className="h-14 bg-dark-300 border-b border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 text-gray-400 hover:text-white hover:bg-dark-200 rounded-md transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div>
            <h1 className="text-lg font-semibold text-white">
              Print Preview
            </h1>
            <p className="text-xs text-gray-500">
              {template?.name} • {template?.width_mm}×{template?.height_mm}mm
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Download}
            onClick={handleDownload}
          >
            Download
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Printer}
            onClick={handlePrint}
          >
            Print
          </Button>
        </div>
      </header>
      
      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Preview */}
        <div className="flex-1 bg-dark-300 overflow-auto p-8 flex items-center justify-center">
          <div
            style={{
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
              transition: 'transform 0.2s ease'
            }}
          >
            <canvas
              ref={canvasRef}
              className="shadow-2xl"
              style={{ imageRendering: 'crisp-edges' }}
            />
          </div>
        </div>
        
        {/* Sidebar */}
        <div className="w-72 bg-dark-300 border-l border-gray-800 p-4 space-y-6">
          {/* Zoom Controls */}
          <div>
            <h3 className="text-sm font-medium text-gray-300 mb-3">
              Zoom
            </h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setZoom(Math.max(0.25, zoom - 0.25))}
                className="p-2 rounded-md bg-dark-200 text-gray-400 hover:text-white"
              >
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="flex-1 text-center text-sm text-gray-400">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom(Math.min(3, zoom + 0.25))}
                className="p-2 rounded-md bg-dark-200 text-gray-400 hover:text-white"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
              <button
                onClick={() => setZoom(1)}
                className="p-2 rounded-md bg-dark-200 text-gray-400 hover:text-white"
                title="Reset Zoom"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
          
          {/* Bleed Toggle */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showBleed}
                onChange={(e) => setShowBleed(e.target.checked)}
                className="w-4 h-4 rounded border-gray-600 text-primary-600"
              />
              <span className="text-sm text-gray-300">Show Bleed Area</span>
            </label>
            <p className="text-xs text-gray-500 mt-1">
              Bleed area is shown for reference only and won't be printed.
            </p>
          </div>
          
          {/* Print Settings */}
          <div className="border-t border-gray-800 pt-4">
            <h3 className="text-sm font-medium text-gray-300 mb-3">
              Print Settings
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Printer
                </label>
                <select
                  value={selectedPrinter}
                  onChange={(e) => setSelectedPrinter(e.target.value)}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm text-white"
                >
                  {printers.map((printer) => (
                    <option key={printer.name} value={printer.name}>
                      {printer.displayName || printer.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Copies
                </label>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCopies(Math.max(1, copies - 1))}
                    className="p-1.5 rounded bg-dark-200 text-gray-400 hover:text-white"
                  >
                    <MinusCircle className="h-4 w-4" />
                  </button>
                  <span className="flex-1 text-center text-sm text-white">
                    {copies}
                  </span>
                  <button
                    onClick={() => setCopies(copies + 1)}
                    className="p-1.5 rounded bg-dark-200 text-gray-400 hover:text-white"
                  >
                    <PlusCircle className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Card Info */}
          <div className="border-t border-gray-800 pt-4">
            <h3 className="text-sm font-medium text-gray-300 mb-3">
              Card Information
            </h3>
            <div className="space-y-1 text-xs text-gray-500">
              <p>Template: {template?.name}</p>
              <p>Size: {template?.width_mm}×{template?.height_mm}mm</p>
              <p>Orientation: {template?.orientation}</p>
              <p>DPI: {template?.dpi}</p>
              <p>Bleed: {template?.bleed_mm}mm</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PrintPreview
