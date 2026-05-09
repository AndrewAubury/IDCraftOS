import { useEffect, useRef, useState, useCallback } from 'react'
import useDesignStore from '../../stores/designStore'
import { mmToPx } from '../../utils/converters'
import { generateExampleValues } from '../../utils/placeholders'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'

// SVG-based Canvas with resize handles
const Canvas = () => {
  const svgRef = useRef(null)
  const containerRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isResizing, setIsResizing] = useState(false)
  const [resizeHandle, setResizeHandle] = useState(null)
  const [resizeStart, setResizeStart] = useState(null)
  const [barcodeCache, setBarcodeCache] = useState({})
  const [qrCache, setQrCache] = useState({})
  
  const {
    cardSpecs,
    elements,
    selectedElementIds,
    setSelectedElementIds,
    updateElement,
    currentSide,
    showGrid,
    gridSize,
    showChip,
    chipPosition,
    showMagstripe,
    placeholders
  } = useDesignStore()
  
  const MM_TO_PX = mmToPx(1, cardSpecs.dpi || 300)
  const canvasWidth = cardSpecs.width * MM_TO_PX
  const canvasHeight = cardSpecs.height * MM_TO_PX
  const zoom = cardSpecs.zoom || 1
  
  const exampleValues = generateExampleValues(placeholders)
  
  // Generate real barcodes
  useEffect(() => {
    const generateBarcodes = async () => {
      const newBarcodeCache = { ...barcodeCache }
      const newQrCache = { ...qrCache }
      
      for (const element of elements) {
        if (element.type === 'barcode' && element.content) {
          try {
            const canvas = document.createElement('canvas')
            JsBarcode(canvas, element.content, {
              format: element.barcodeType || 'CODE128',
              width: 2,
              height: 50,
              displayValue: true,
              fontSize: 12
            })
            newBarcodeCache[element.id] = canvas.toDataURL()
          } catch (e) {
            console.error('Barcode generation failed:', e)
          }
        } else if (element.type === 'qrcode' && element.content) {
          try {
            const dataUrl = await QRCode.toDataURL(element.content, {
              width: 100,
              margin: 1
            })
            newQrCache[element.id] = dataUrl
          } catch (e) {
            console.error('QR generation failed:', e)
          }
        }
      }
      
      setBarcodeCache(newBarcodeCache)
      setQrCache(newQrCache)
    }
    
    generateBarcodes()
  }, [elements])
  
  // Get mouse position relative to SVG
  const getMousePos = useCallback((e) => {
    if (!svgRef.current) return { x: 0, y: 0 }
    const rect = svgRef.current.getBoundingClientRect()
    const scaleX = svgRef.current.viewBox.baseVal.width / rect.width
    const scaleY = svgRef.current.viewBox.baseVal.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    }
  }, [])
  
  // Convert screen pixels to mm
  const pxToMm = (px) => px / MM_TO_PX
  
  // Handle element selection
  const handleElementClick = useCallback((e, elementId) => {
    e.stopPropagation()
    if (e.shiftKey) {
      // Multi-select
      if (selectedElementIds.includes(elementId)) {
        setSelectedElementIds(selectedElementIds.filter(id => id !== elementId))
      } else {
        setSelectedElementIds([...selectedElementIds, elementId])
      }
    } else {
      setSelectedElementIds([elementId])
    }
  }, [selectedElementIds, setSelectedElementIds])
  
  // Handle canvas click (deselect)
  const handleCanvasClick = useCallback((e) => {
    if (e.target === svgRef.current) {
      setSelectedElementIds([])
    }
  }, [setSelectedElementIds])
  
  // Start dragging
  const handleMouseDown = useCallback((e, element) => {
    if (e.button !== 0) return // Only left click
    
    const pos = getMousePos(e)
    setIsDragging(true)
    setDragOffset({
      x: pos.x - element.x * MM_TO_PX,
      y: pos.y - element.y * MM_TO_PX
    })
    
    if (!selectedElementIds.includes(element.id)) {
      if (e.shiftKey) {
        setSelectedElementIds([...selectedElementIds, element.id])
      } else {
        setSelectedElementIds([element.id])
      }
    }
  }, [getMousePos, selectedElementIds, MM_TO_PX])
  
  // Start resizing
  const handleResizeStart = useCallback((e, element, handle) => {
    e.stopPropagation()
    e.preventDefault()
    
    const pos = getMousePos(e)
    setIsResizing(true)
    setResizeHandle(handle)
    setResizeStart({
      x: pos.x,
      y: pos.y,
      elementX: element.x * MM_TO_PX,
      elementY: element.y * MM_TO_PX,
      elementWidth: (element.width || 20) * MM_TO_PX,
      elementHeight: (element.height || 20) * MM_TO_PX
    })
    
    if (!selectedElementIds.includes(element.id)) {
      setSelectedElementIds([element.id])
    }
  }, [getMousePos, selectedElementIds])
  
  // Handle drag and resize
  const handleMouseMove = useCallback((e) => {
    if (!selectedElementIds.length) return
    
    const pos = getMousePos(e)
    const elementId = selectedElementIds[selectedElementIds.length - 1]
    
    if (isDragging) {
      const newX = pxToMm(pos.x - dragOffset.x)
      const newY = pxToMm(pos.y - dragOffset.y)
      updateElement(elementId, { x: newX, y: newY })
    } else if (isResizing && resizeStart) {
      const deltaX = pos.x - resizeStart.x
      const deltaY = pos.y - resizeStart.y
      
      let newX = resizeStart.elementX / MM_TO_PX
      let newY = resizeStart.elementY / MM_TO_PX
      let newWidth = resizeStart.elementWidth / MM_TO_PX
      let newHeight = resizeStart.elementHeight / MM_TO_PX
      
      switch (resizeHandle) {
        case 'se': // Southeast
          newWidth = Math.max(5, pxToMm(resizeStart.elementWidth + deltaX))
          newHeight = Math.max(5, pxToMm(resizeStart.elementHeight + deltaY))
          break
        case 'sw': // Southwest
          newWidth = Math.max(5, pxToMm(resizeStart.elementWidth - deltaX))
          newHeight = Math.max(5, pxToMm(resizeStart.elementHeight + deltaY))
          newX = pxToMm(resizeStart.elementX + deltaX)
          break
        case 'ne': // Northeast
          newWidth = Math.max(5, pxToMm(resizeStart.elementWidth + deltaX))
          newHeight = Math.max(5, pxToMm(resizeStart.elementHeight - deltaY))
          newY = pxToMm(resizeStart.elementY + deltaY)
          break
        case 'nw': // Northwest
          newWidth = Math.max(5, pxToMm(resizeStart.elementWidth - deltaX))
          newHeight = Math.max(5, pxToMm(resizeStart.elementHeight - deltaY))
          newX = pxToMm(resizeStart.elementX + deltaX)
          newY = pxToMm(resizeStart.elementY + deltaY)
          break
        case 'e': // East
          newWidth = Math.max(5, pxToMm(resizeStart.elementWidth + deltaX))
          break
        case 'w': // West
          newWidth = Math.max(5, pxToMm(resizeStart.elementWidth - deltaX))
          newX = pxToMm(resizeStart.elementX + deltaX)
          break
        case 's': // South
          newHeight = Math.max(5, pxToMm(resizeStart.elementHeight + deltaY))
          break
        case 'n': // North
          newHeight = Math.max(5, pxToMm(resizeStart.elementHeight - deltaY))
          newY = pxToMm(resizeStart.elementY + deltaY)
          break
      }
      
      updateElement(elementId, { x: newX, y: newY, width: newWidth, height: newHeight })
    }
  }, [isDragging, isResizing, dragOffset, resizeHandle, resizeStart, selectedElementIds, getMousePos, updateElement])
  
  // Stop dragging/resizing
  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
    setIsResizing(false)
    setResizeHandle(null)
    setResizeStart(null)
  }, [])
  
  // Add global mouse events
  useEffect(() => {
    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        window.removeEventListener('mouseup', handleMouseUp)
      }
    }
  }, [isDragging, isResizing, handleMouseMove, handleMouseUp])
  
  // Render resize handles
  const renderResizeHandles = (element) => {
    const x = element.x * MM_TO_PX
    const y = element.y * MM_TO_PX
    const width = (element.width || 20) * MM_TO_PX
    const height = (element.height || 20) * MM_TO_PX
    const handleSize = 8 // Larger handles for easier grabbing
    
    const handles = [
      { pos: 'nw', x: x - handleSize/2, y: y - handleSize/2, cursor: 'nw-resize' },
      { pos: 'ne', x: x + width - handleSize/2, y: y - handleSize/2, cursor: 'ne-resize' },
      { pos: 'sw', x: x - handleSize/2, y: y + height - handleSize/2, cursor: 'sw-resize' },
      { pos: 'se', x: x + width - handleSize/2, y: y + height - handleSize/2, cursor: 'se-resize' },
      { pos: 'n', x: x + width/2 - handleSize/2, y: y - handleSize/2, cursor: 'n-resize' },
      { pos: 's', x: x + width/2 - handleSize/2, y: y + height - handleSize/2, cursor: 's-resize' },
      { pos: 'e', x: x + width - handleSize/2, y: y + height/2 - handleSize/2, cursor: 'e-resize' },
      { pos: 'w', x: x - handleSize/2, y: y + height/2 - handleSize/2, cursor: 'w-resize' }
    ]
    
    return (
      <g className="resize-handles">
        {handles.map(handle => (
          <g key={handle.pos}>
            {/* Invisible larger hit area */}
            <rect
              x={handle.x - 4}
              y={handle.y - 4}
              width={handleSize + 8}
              height={handleSize + 8}
              fill="transparent"
              style={{ cursor: handle.cursor }}
              onMouseDown={(e) => handleResizeStart(e, element, handle.pos)}
            />
            {/* Visible handle */}
            <rect
              x={handle.x}
              y={handle.y}
              width={handleSize}
              height={handleSize}
              fill="#3b82f6"
              stroke="#ffffff"
              strokeWidth="2"
              rx="2"
              style={{ 
                cursor: handle.cursor,
                pointerEvents: 'none' // Let the hit area handle events
              }}
            />
          </g>
        ))}
      </g>
    )
  }
  
  // Render text element
  const renderText = (element) => {
    const isSelected = selectedElementIds.includes(element.id)
    let content = element.content || ''
    
    // Replace placeholder with example value
    if (element.placeholder) {
      const key = element.placeholder.replace(/[{}]/g, '')
      content = exampleValues[key] || element.exampleValue || element.placeholder
    }
    
    const style = element.style || {}
    const x = element.x * MM_TO_PX
    const y = element.y * MM_TO_PX
    const width = (element.width || 40) * MM_TO_PX
    const height = (element.height || 8) * MM_TO_PX
    const fontSize = (style.fontSize || 12) * MM_TO_PX * 0.5
    
    return (
      <g key={element.id}>
        {isSelected && (
          <g>
            <rect
              x={x - 2}
              y={y - 2}
              width={width + 4}
              height={height + 4}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              strokeDasharray="4"
            />
            {renderResizeHandles(element)}
          </g>
        )}
        <text
          x={x}
          y={y + fontSize}
          fontFamily={style.fontFamily || 'Arial, sans-serif'}
          fontSize={fontSize}
          fontWeight={style.fontWeight || 'normal'}
          fill={style.color || '#000000'}
          textAnchor={style.textAlign === 'center' ? 'middle' : style.textAlign === 'right' ? 'end' : 'start'}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          onMouseDown={(e) => handleMouseDown(e, element)}
          onClick={(e) => handleElementClick(e, element.id)}
        >
          {content}
        </text>
      </g>
    )
  }
  
  // Render rectangle/shape element
  const renderRect = (element) => {
    const isSelected = selectedElementIds.includes(element.id)
    const style = element.style || {}
    const x = element.x * MM_TO_PX
    const y = element.y * MM_TO_PX
    const width = (element.width || 20) * MM_TO_PX
    const height = (element.height || 20) * MM_TO_PX
    const rx = (style.borderRadius || 0) * MM_TO_PX
    
    return (
      <g key={element.id}>
        {isSelected && (
          <g>
            <rect
              x={x - 2}
              y={y - 2}
              width={width + 4}
              height={height + 4}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              strokeDasharray="4"
            />
            {renderResizeHandles(element)}
          </g>
        )}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill={style.fill || '#3b82f6'}
          stroke={style.stroke || 'transparent'}
          strokeWidth={(style.strokeWidth || 0) * MM_TO_PX}
          rx={rx}
          ry={rx}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          onMouseDown={(e) => handleMouseDown(e, element)}
          onClick={(e) => handleElementClick(e, element.id)}
        />
      </g>
    )
  }
  
  // Render image placeholder
  const renderImage = (element) => {
    const isSelected = selectedElementIds.includes(element.id)
    const style = element.style || {}
    const x = element.x * MM_TO_PX
    const y = element.y * MM_TO_PX
    const width = (element.width || 20) * MM_TO_PX
    const height = (element.height || 25) * MM_TO_PX
    const rx = (style.borderRadius || 0) * MM_TO_PX
    
    return (
      <g key={element.id}>
        {isSelected && (
          <g>
            <rect
              x={x - 2}
              y={y - 2}
              width={width + 4}
              height={height + 4}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              strokeDasharray="4"
            />
            {renderResizeHandles(element)}
          </g>
        )}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill="#e5e7eb"
          stroke="#9ca3af"
          strokeWidth="1"
          rx={rx}
          ry={rx}
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          onMouseDown={(e) => handleMouseDown(e, element)}
          onClick={(e) => handleElementClick(e, element.id)}
        />
        <text
          x={x + width / 2}
          y={y + height / 2}
          fontFamily="Arial, sans-serif"
          fontSize={3 * MM_TO_PX}
          fill="#6b7280"
          textAnchor="middle"
          dominantBaseline="middle"
          style={{ pointerEvents: 'none' }}
        >
          Image
        </text>
      </g>
    )
  }
  
  // Render barcode/QR code with real generated images
  const renderBarcode = (element) => {
    const isSelected = selectedElementIds.includes(element.id)
    const x = element.x * MM_TO_PX
    const y = element.y * MM_TO_PX
    const width = (element.width || 35) * MM_TO_PX
    const height = (element.height || 10) * MM_TO_PX
    const isQR = element.type === 'qrcode'
    
    const imageData = isQR ? qrCache[element.id] : barcodeCache[element.id]
    
    return (
      <g key={element.id}>
        {isSelected && (
          <g>
            <rect
              x={x - 2}
              y={y - 2}
              width={width + 4}
              height={height + 4}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              strokeDasharray="4"
            />
            {renderResizeHandles(element)}
          </g>
        )}
        <rect
          x={x}
          y={y}
          width={width}
          height={height}
          fill="#ffffff"
          stroke="#e5e7eb"
          strokeWidth="1"
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          onMouseDown={(e) => handleMouseDown(e, element)}
          onClick={(e) => handleElementClick(e, element.id)}
        />
        {imageData ? (
          <image
            x={x + 1}
            y={y + 1}
            width={width - 2}
            height={height - 2}
            href={imageData}
            preserveAspectRatio="xMidYMid meet"
            style={{ pointerEvents: 'none' }}
          />
        ) : (
          <text
            x={x + width / 2}
            y={y + height / 2}
            fontFamily="Arial, sans-serif"
            fontSize={2 * MM_TO_PX}
            fill="#9ca3af"
            textAnchor="middle"
            dominantBaseline="middle"
            style={{ pointerEvents: 'none' }}
          >
            {isQR ? 'QR Code' : 'Barcode'}
          </text>
        )}
      </g>
    )
  }
  
  // Render grid
  const renderGrid = () => {
    if (!showGrid) return null
    
    const gridSizePx = gridSize * MM_TO_PX
    const lines = []
    
    // Vertical lines
    for (let x = 0; x <= canvasWidth; x += gridSizePx) {
      lines.push(
        <line
          key={`v-${x}`}
          x1={x}
          y1={0}
          x2={x}
          y2={canvasHeight}
          stroke="rgba(0,0,0,0.05)"
          strokeWidth="1"
        />
      )
    }
    
    // Horizontal lines
    for (let y = 0; y <= canvasHeight; y += gridSizePx) {
      lines.push(
        <line
          key={`h-${y}`}
          x1={0}
          y1={y}
          x2={canvasWidth}
          y2={y}
          stroke="rgba(0,0,0,0.05)"
          strokeWidth="1"
        />
      )
    }
    
    return <g>{lines}</g>
  }
  
  // Render chip indicator
  const renderChip = () => {
    if (!showChip || currentSide !== 'front') return null
    
    const positions = {
      'top-left': { x: 5, y: 5 },
      'top-right': { x: cardSpecs.width - 17, y: 5 },
      'bottom-left': { x: 5, y: cardSpecs.height - 15 },
      'bottom-right': { x: cardSpecs.width - 17, y: cardSpecs.height - 15 }
    }
    
    const pos = positions[chipPosition] || positions['top-left']
    const chipWidth = 12 * MM_TO_PX
    const chipHeight = 10 * MM_TO_PX
    const x = pos.x * MM_TO_PX
    const y = pos.y * MM_TO_PX
    
    return (
      <rect
        x={x}
        y={y}
        width={chipWidth}
        height={chipHeight}
        fill="rgba(212, 175, 55, 0.3)"
        stroke="rgba(212, 175, 55, 0.6)"
        strokeWidth="1"
        rx={2}
        ry={2}
        style={{ pointerEvents: 'none' }}
      />
    )
  }
  
  // Render magstripe indicator
  const renderMagstripe = () => {
    if (!showMagstripe || currentSide !== 'back') return null
    
    const stripeHeight = 10 * MM_TO_PX
    const y = 5 * MM_TO_PX
    
    return (
      <rect
        x={0}
        y={y}
        width={canvasWidth}
        height={stripeHeight}
        fill="rgba(26, 26, 26, 0.3)"
        stroke="rgba(26, 26, 26, 0.5)"
        strokeWidth="1"
        style={{ pointerEvents: 'none' }}
      />
    )
  }
  
  // Render element based on type
  const renderElement = (element) => {
    switch (element.type) {
      case 'text':
        return renderText(element)
      case 'rect':
      case 'shape':
        return renderRect(element)
      case 'image':
        return renderImage(element)
      case 'barcode':
      case 'qrcode':
        return renderBarcode(element)
      default:
        return null
    }
  }
  
  return (
    <div 
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-dark-300 overflow-hidden relative"
      style={{ userSelect: 'none' }}
    >
      {/* Rulers */}
      <div className="absolute top-0 left-8 right-0 h-8 bg-dark-200 border-b border-gray-700 flex items-center">
        <span className="text-xs text-gray-500 px-2">mm</span>
      </div>
      <div className="absolute top-8 left-0 w-8 bottom-0 bg-dark-200 border-r border-gray-700">
        <span className="text-xs text-gray-500 px-2 absolute top-2 -rotate-90">mm</span>
      </div>
      
      {/* Canvas Container */}
      <div 
        className="relative bg-white shadow-2xl overflow-hidden"
        style={{
          width: canvasWidth * zoom,
          height: canvasHeight * zoom,
          marginTop: '32px',
          marginLeft: '32px'
        }}
      >
        <svg
          ref={svgRef}
          width="100%"
          height="100%"
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
          style={{ 
            display: 'block',
            cursor: isDragging ? 'grabbing' : isResizing ? 'crosshair' : 'default'
          }}
          onClick={handleCanvasClick}
        >
          {/* Define clip path to keep elements inside card */}
          <defs>
            <clipPath id="card-clip">
              <rect x={0} y={0} width={canvasWidth} height={canvasHeight} />
            </clipPath>
          </defs>
          
          {/* White background */}
          <rect
            x={0}
            y={0}
            width={canvasWidth}
            height={canvasHeight}
            fill="#ffffff"
          />
          
          {/* Grid */}
          {renderGrid()}
          
          {/* Visual indicators */}
          {renderChip()}
          {renderMagstripe()}
          
          {/* Elements - clipped to card boundaries */}
          <g clipPath="url(#card-clip)">
            {elements.map(renderElement)}
          </g>
        </svg>
      </div>
      
      {/* Info panel */}
      <div className="absolute bottom-4 left-4 bg-dark-200/90 px-3 py-2 rounded text-xs text-gray-400">
        {selectedElementIds.length > 0 ? (
          <span>{selectedElementIds.length} element{selectedElementIds.length > 1 ? 's' : ''} selected • Drag to move • Drag handles to resize</span>
        ) : (
          <span>Click to select • Drag to move • Drag handles to resize</span>
        )}
      </div>
    </div>
  )
}

export default Canvas
