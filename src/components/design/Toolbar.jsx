import {
  MousePointer2, Type, Image as ImageIcon, Square,
  Barcode, QrCode, Undo2, Redo2, Save, Printer,
  Grid3X3, Maximize, ZoomIn, ZoomOut, RotateCcw,
  ChevronLeft, ChevronRight, Copy, Trash2, Layers
} from 'lucide-react'
import useDesignStore from '../../stores/designStore'
import useTemplateStore from '../../stores/templateStore'
import Button from '../common/Button'
import Tooltip from '../common/Tooltip'

const Toolbar = ({ onSave }) => {
  const {
    currentSide,
    setCurrentSide,
    cardSpecs,
    setCardSpecs,
    showGrid,
    setShowGrid,
    showGuides,
    setShowGuides,
    undo,
    redo,
    history,
    selectedElementIds,
    removeElement,
    duplicateElement
  } = useDesignStore()
  
  const canUndo = history.past.length > 0
  const canRedo = history.future.length > 0
  
  const handleZoomIn = () => {
    setCardSpecs({ zoom: Math.min(cardSpecs.zoom * 1.25, 4) })
  }
  
  const handleZoomOut = () => {
    setCardSpecs({ zoom: Math.max(cardSpecs.zoom / 1.25, 0.25) })
  }
  
  const handleFitToScreen = () => {
    setCardSpecs({ zoom: 1 })
  }
  
  const handleDelete = () => {
    selectedElementIds.forEach((id) => removeElement(id))
  }
  
  const tools = [
    { id: 'select', icon: MousePointer2, label: 'Select (V)' },
    { id: 'text', icon: Type, label: 'Text (T)' },
    { id: 'image', icon: ImageIcon, label: 'Image (I)' },
    { id: 'shape', icon: Square, label: 'Shape (R)' },
    { id: 'barcode', icon: Barcode, label: 'Barcode (B)' },
    { id: 'qrcode', icon: QrCode, label: 'QR Code (Q)' }
  ]
  
  return (
    <div className="h-14 bg-dark-300 border-b border-gray-800 flex items-center justify-between px-4">
      {/* Left Section - Tools */}
      <div className="flex items-center gap-1">
        <div className="flex items-center gap-0.5 bg-dark-200 rounded-lg p-1">
          {tools.map((tool) => (
            <Tooltip key={tool.id} content={tool.label}>
              <button
                className={`p-2 rounded-md transition-colors ${
                  false // TODO: active tool state
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:text-white hover:bg-dark-100'
                }`}
              >
                <tool.icon className="h-4 w-4" />
              </button>
            </Tooltip>
          ))}
        </div>
        
        <div className="w-px h-6 bg-gray-700 mx-2" />
        
        <Tooltip content="Undo (Ctrl+Z)">
          <button
            onClick={undo}
            disabled={!canUndo}
            className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-dark-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <Undo2 className="h-4 w-4" />
          </button>
        </Tooltip>
        
        <Tooltip content="Redo (Ctrl+Y)">
          <button
            onClick={redo}
            disabled={!canRedo}
            className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-dark-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </Tooltip>
        
        {selectedElementIds.length > 0 && (
          <>
            <div className="w-px h-6 bg-gray-700 mx-2" />
            
            <Tooltip content="Delete (Delete)">
              <button
                onClick={handleDelete}
                className="p-2 rounded-md text-gray-400 hover:text-red-400 hover:bg-dark-200 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </Tooltip>
          </>
        )}
      </div>
      
      {/* Center Section - Side Toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentSide('front')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            currentSide === 'front'
              ? 'bg-primary-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-dark-200'
          }`}
        >
          Front
        </button>
        <button
          onClick={() => setCurrentSide('back')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
            currentSide === 'back'
              ? 'bg-primary-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-dark-200'
          }`}
        >
          Back
        </button>
      </div>
      
      {/* Right Section - View Controls */}
      <div className="flex items-center gap-2">
        <Tooltip content="Toggle Grid (Ctrl+')">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className={`p-2 rounded-md transition-colors ${
              showGrid
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-dark-200'
            }`}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
        </Tooltip>
        
        <Tooltip content="Toggle Guides (Ctrl+;)">
          <button
            onClick={() => setShowGuides(!showGuides)}
            className={`p-2 rounded-md transition-colors ${
              showGuides
                ? 'bg-primary-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-dark-200'
            }`}
          >
            <Layers className="h-4 w-4" />
          </button>
        </Tooltip>
        
        <div className="w-px h-6 bg-gray-700 mx-1" />
        
        <Tooltip content="Zoom Out (Ctrl+-)">
          <button
            onClick={handleZoomOut}
            className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-dark-200 transition-colors"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
        </Tooltip>
        
        <span className="text-sm text-gray-400 min-w-[60px] text-center">
          {Math.round(cardSpecs.zoom * 100)}%
        </span>
        
        <Tooltip content="Zoom In (Ctrl++)">
          <button
            onClick={handleZoomIn}
            className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-dark-200 transition-colors"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </Tooltip>
        
        <Tooltip content="Fit to Screen (Ctrl+1)">
          <button
            onClick={handleFitToScreen}
            className="p-2 rounded-md text-gray-400 hover:text-white hover:bg-dark-200 transition-colors"
          >
            <Maximize className="h-4 w-4" />
          </button>
        </Tooltip>
        
        <div className="w-px h-6 bg-gray-700 mx-1" />
        
        <Button
          variant="secondary"
          size="sm"
          icon={Save}
          onClick={onSave}
        >
          Save
        </Button>
      </div>
    </div>
  )
}

export default Toolbar
