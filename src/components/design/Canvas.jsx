import { useEffect, useRef, useState } from 'react'
import useDesignStore from '../../stores/designStore'
import { mmToPx, pxToMm } from '../../utils/converters'
import { generateExampleValues } from '../../utils/placeholders'

const Canvas = () => {
  const canvasRef = useRef(null)
  const fabricCanvasRef = useRef(null)
  const [fabricLoaded, setFabricLoaded] = useState(false)
  const [error, setError] = useState(null)
  
  const {
    setCanvas,
    cardSpecs,
    currentSide,
    elements,
    selectedElementIds,
    setSelectedElementIds,
    showGrid,
    gridSize,
    showChip,
    chipPosition,
    showMagstripe,
    placeholders
  } = useDesignStore()
  
  const MM_TO_PX = mmToPx(1, cardSpecs.dpi)
  
  // Load fabric and initialize canvas
  useEffect(() => {
    let isMounted = true
    let fabricCanvas = null
    
    const initCanvas = async () => {
      try {
        // Dynamically import fabric
        const fabricModule = await import('fabric')
        const fabric = fabricModule.fabric || fabricModule.default
        
        if (!fabric || !isMounted || !canvasRef.current) return
        
        const canvasWidth = cardSpecs.width * MM_TO_PX
        const canvasHeight = cardSpecs.height * MM_TO_PX
        
        // Create fabric canvas
        fabricCanvas = new fabric.Canvas(canvasRef.current, {
          width: canvasWidth,
          height: canvasHeight,
          backgroundColor: '#ffffff',
          preserveObjectStacking: true,
          selection: true
        })
        
        fabricCanvasRef.current = fabricCanvas
        setCanvas(fabricCanvas)
        setFabricLoaded(true)
        
        // Selection events
        fabricCanvas.on('selection:created', (e) => {
          const ids = e.selected?.map((obj) => obj.id).filter(Boolean) || []
          setSelectedElementIds(ids)
        })
        
        fabricCanvas.on('selection:updated', (e) => {
          const ids = e.selected?.map((obj) => obj.id).filter(Boolean) || []
          setSelectedElementIds(ids)
        })
        
        fabricCanvas.on('selection:cleared', () => {
          setSelectedElementIds([])
        })
        
      } catch (err) {
        console.error('Canvas init error:', err)
        setError(err.message)
      }
    }
    
    initCanvas()
    
    return () => {
      isMounted = false
      if (fabricCanvas) {
        fabricCanvas.dispose()
        fabricCanvasRef.current = null
      }
    }
  }, [])
  
  // Update canvas size when specs change
  useEffect(() => {
    if (!fabricCanvasRef.current || !fabricLoaded) return
    
    const canvasWidth = cardSpecs.width * MM_TO_PX
    const canvasHeight = cardSpecs.height * MM_TO_PX
    
    fabricCanvasRef.current.setDimensions({
      width: canvasWidth,
      height: canvasHeight
    })
    fabricCanvasRef.current.renderAll()
  }, [cardSpecs.width, cardSpecs.height, cardSpecs.dpi, fabricLoaded])
  
  // Render elements
  useEffect(() => {
    if (!fabricCanvasRef.current || !fabricLoaded) return
    
    const fabricCanvas = fabricCanvasRef.current
    const fabric = fabricCanvas.fabric || window.fabric
    
    if (!fabric) return
    
    try {
      // Clear canvas but keep background
      fabricCanvas.clear()
      fabricCanvas.setBackgroundColor('#ffffff', () => {})
      
      // Add grid
      if (showGrid) {
        addGrid(fabricCanvas, cardSpecs, gridSize, MM_TO_PX, fabric)
      }
      
      // Add visual indicators
      if (currentSide === 'front' && showChip) {
        addChipIndicator(fabricCanvas, chipPosition, MM_TO_PX, fabric)
      }
      
      if (currentSide === 'back' && showMagstripe) {
        addMagstripeIndicator(fabricCanvas, cardSpecs, MM_TO_PX, fabric)
      }
      
      // Get example values
      const exampleValues = generateExampleValues(placeholders)
      
      // Render elements
      elements.forEach((element) => {
        try {
          const fabricObj = createFabricObject(element, exampleValues, MM_TO_PX, fabric)
          if (fabricObj) {
            fabricCanvas.add(fabricObj)
          }
        } catch (err) {
          console.error('Error rendering element:', element, err)
        }
      })
      
      // Restore selection
      if (selectedElementIds.length > 0) {
        const selectedObjects = fabricCanvas.getObjects().filter((obj) => 
          selectedElementIds.includes(obj.id)
        )
        if (selectedObjects.length > 0) {
          const selection = new fabric.ActiveSelection(selectedObjects, {
            canvas: fabricCanvas
          })
          fabricCanvas.setActiveObject(selection)
        }
      }
      
      fabricCanvas.renderAll()
    } catch (err) {
      console.error('Render error:', err)
    }
  }, [elements, selectedElementIds, showGrid, gridSize, showChip, showMagstripe, currentSide, placeholders, fabricLoaded, cardSpecs])
  
  const createFabricObject = (element, exampleValues, scale, fabric) => {
    const left = element.x * scale
    const top = element.y * scale
    const width = (element.width || 20) * scale
    const height = (element.height || 20) * scale
    
    const commonProps = {
      id: element.id,
      left,
      top,
      width,
      height,
      angle: element.rotation || 0,
      selectable: true,
      hasControls: true,
      hasBorders: true
    }
    
    try {
      switch (element.type) {
        case 'text': {
          let content = element.content || 'Text'
          if (element.placeholder) {
            const key = element.placeholder.replace(/[{}]/g, '')
            content = exampleValues[key] || element.exampleValue || element.placeholder
          }
          
          const style = element.style || {}
          return new fabric.Text(content, {
            ...commonProps,
            fontFamily: style.fontFamily || 'Arial',
            fontSize: (style.fontSize || 12) * 2,
            fontWeight: style.fontWeight || 'normal',
            fill: style.color || '#000000',
            textAlign: style.textAlign || 'left'
          })
        }
        
        case 'rect':
        case 'shape': {
          const style = element.style || {}
          return new fabric.Rect({
            ...commonProps,
            fill: style.fill || '#3b82f6',
            stroke: style.stroke || 'transparent',
            strokeWidth: style.strokeWidth || 0,
            rx: style.borderRadius || 0,
            ry: style.borderRadius || 0
          })
        }
        
        case 'image': {
          return new fabric.Rect({
            ...commonProps,
            fill: '#e5e7eb',
            stroke: '#9ca3af',
            strokeWidth: 1
          })
        }
        
        case 'barcode':
        case 'qrcode': {
          const rect = new fabric.Rect({
            ...commonProps,
            fill: '#ffffff',
            stroke: '#000000',
            strokeWidth: 1
          })
          
          const text = new fabric.Text(element.type === 'qrcode' ? '[QR]' : '[BARCODE]', {
            left: left + width / 2,
            top: top + height / 2,
            fontSize: 12,
            fill: '#000000',
            originX: 'center',
            originY: 'center'
          })
          
          return new fabric.Group([rect, text], {
            id: element.id,
            left,
            top,
            angle: element.rotation || 0,
            selectable: true
          })
        }
        
        default:
          return null
      }
    } catch (err) {
      console.error('Create object error:', err)
      return null
    }
  }
  
  const addGrid = (fabricCanvas, specs, gridMm, scale, fabric) => {
    const gridSizePx = gridMm * scale
    const width = specs.width * scale
    const height = specs.height * scale
    
    for (let x = 0; x <= width; x += gridSizePx) {
      fabricCanvas.add(new fabric.Line([x, 0, x, height], {
        stroke: 'rgba(0,0,0,0.05)',
        selectable: false,
        evented: false
      }))
    }
    
    for (let y = 0; y <= height; y += gridSizePx) {
      fabricCanvas.add(new fabric.Line([0, y, width, y], {
        stroke: 'rgba(0,0,0,0.05)',
        selectable: false,
        evented: false
      }))
    }
  }
  
  const addChipIndicator = (fabricCanvas, position, scale, fabric) => {
    const positions = {
      'top-left': { x: 5, y: 5 },
      'top-right': { x: 69, y: 5 },
      'bottom-left': { x: 5, y: 39 },
      'bottom-right': { x: 69, y: 39 }
    }
    
    const pos = positions[position] || positions['top-left']
    const chipWidth = 12 * scale
    const chipHeight = 10 * scale
    
    fabricCanvas.add(new fabric.Rect({
      left: pos.x * scale,
      top: pos.y * scale,
      width: chipWidth,
      height: chipHeight,
      fill: 'rgba(212, 175, 55, 0.3)',
      stroke: 'rgba(212, 175, 55, 0.6)',
      strokeWidth: 1,
      selectable: false,
      evented: false,
      rx: 2,
      ry: 2
    }))
  }
  
  const addMagstripeIndicator = (fabricCanvas, specs, scale, fabric) => {
    const stripeHeight = 10 * scale
    
    fabricCanvas.add(new fabric.Rect({
      left: 0,
      top: 5 * scale,
      width: specs.width * scale,
      height: stripeHeight,
      fill: 'rgba(26, 26, 26, 0.3)',
      stroke: 'rgba(26, 26, 26, 0.5)',
      strokeWidth: 1,
      selectable: false,
      evented: false
    }))
  }
  
  const displayWidth = cardSpecs.width * MM_TO_PX * cardSpecs.zoom
  const displayHeight = cardSpecs.height * MM_TO_PX * cardSpecs.zoom
  
  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center bg-dark-300">
        <div className="text-red-400 text-center">
          <p>Error loading canvas: {error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-primary-600 rounded text-white"
          >
            Reload
          </button>
        </div>
      </div>
    )
  }
  
  return (
    <div className="flex-1 flex items-center justify-center bg-dark-300 overflow-hidden relative">
      {/* Rulers */}
      <div className="absolute top-0 left-8 right-0 h-8 bg-dark-200 border-b border-gray-700 flex items-center">
        <span className="text-xs text-gray-500 px-2">mm</span>
      </div>
      <div className="absolute top-8 left-0 w-8 bottom-0 bg-dark-200 border-r border-gray-700">
        <span className="text-xs text-gray-500 px-2 absolute top-2 -rotate-90">mm</span>
      </div>
      
      {/* Canvas */}
      <div 
        className="relative bg-white shadow-2xl"
        style={{
          width: displayWidth,
          height: displayHeight,
          transform: `scale(${cardSpecs.zoom})`,
          transformOrigin: 'center center'
        }}
      >
        <canvas ref={canvasRef} />
      </div>
      
      {!fabricLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-dark-300/80 z-10">
          <div className="text-center">
            <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-2" />
            <p className="text-gray-400">Loading canvas...</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default Canvas
