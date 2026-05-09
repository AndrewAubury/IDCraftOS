import { useState } from 'react'
import {
  Type, Image as ImageIcon, Square, Barcode, QrCode,
  Layout, Eye, EyeOff, Lock, Unlock, ArrowUp, ArrowDown,
  Trash2, Copy, Palette, MousePointer2
} from 'lucide-react'
import useDesignStore from '../../stores/designStore'
import ColorPicker from '../common/ColorPicker'
import Input from '../common/Input'
import { FONT_FAMILIES, FONT_WEIGHTS, TEXT_ALIGNMENTS } from '../../utils/constants'

const PropertiesPanel = () => {
  const {
    elements,
    selectedElementIds,
    updateElement,
    removeElement,
    layers,
    activeLayer,
    setActiveLayer,
    toggleLayerVisibility,
    toggleLayerLock,
    cardSpecs,
    setCardSpecs,
    showChip,
    setShowChip,
    chipPosition,
    setChipPosition,
    showMagstripe,
    setShowMagstripe
  } = useDesignStore()
  
  const [activeTab, setActiveTab] = useState('properties')
  
  const selectedElements = elements.filter((el) => 
    selectedElementIds.includes(el.id)
  )
  
  const selectedElement = selectedElements.length === 1 ? selectedElements[0] : null
  
  const handleUpdateElement = (updates) => {
    if (selectedElement) {
      updateElement(selectedElement.id, updates)
    }
  }
  
  const handlePositionChange = (axis, value) => {
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      handleUpdateElement({ [axis]: numValue })
    }
  }
  
  const handleStyleChange = (property, value) => {
    const currentStyle = selectedElement?.style || {}
    handleUpdateElement({
      style: { ...currentStyle, [property]: value }
    })
  }
  
  const renderProperties = () => {
    if (!selectedElement) {
      return (
        <div className="text-center text-gray-500 py-8">
          <MousePointer2 className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Select an element to edit its properties</p>
        </div>
      )
    }
    
    return (
      <div className="space-y-4">
        {/* Element Info */}
        <div className="flex items-center gap-2 pb-3 border-b border-gray-800">
          {selectedElement.type === 'text' && <Type className="h-4 w-4 text-gray-400" />}
          {selectedElement.type === 'image' && <ImageIcon className="h-4 w-4 text-gray-400" />}
          {selectedElement.type === 'rect' && <Square className="h-4 w-4 text-gray-400" />}
          {selectedElement.type === 'barcode' && <Barcode className="h-4 w-4 text-gray-400" />}
          {selectedElement.type === 'qrcode' && <QrCode className="h-4 w-4 text-gray-400" />}
          <span className="text-sm font-medium text-gray-300 capitalize">
            {selectedElement.type}
          </span>
          <span className="text-xs text-gray-500 ml-auto">
            {selectedElement.placeholder && 'Placeholder'}
          </span>
        </div>
        
        {/* Position & Size */}
        <div>
          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
            Position & Size
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-500">X (mm)</label>
              <input
                type="number"
                value={Math.round(selectedElement.x * 10) / 10}
                onChange={(e) => handlePositionChange('x', e.target.value)}
                className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                step="0.1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Y (mm)</label>
              <input
                type="number"
                value={Math.round(selectedElement.y * 10) / 10}
                onChange={(e) => handlePositionChange('y', e.target.value)}
                className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                step="0.1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Width (mm)</label>
              <input
                type="number"
                value={Math.round((selectedElement.width || 20) * 10) / 10}
                onChange={(e) => handlePositionChange('width', e.target.value)}
                className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                step="0.1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Height (mm)</label>
              <input
                type="number"
                value={Math.round((selectedElement.height || 20) * 10) / 10}
                onChange={(e) => handlePositionChange('height', e.target.value)}
                className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                step="0.1"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">Rotation (°)</label>
              <input
                type="number"
                value={Math.round(selectedElement.rotation || 0)}
                onChange={(e) => handlePositionChange('rotation', e.target.value)}
                className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
              />
            </div>
          </div>
        </div>
        
        {/* Text Properties */}
        {selectedElement.type === 'text' && (
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              Text Content
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">Content</label>
                <textarea
                  value={selectedElement.content || ''}
                  onChange={(e) => handleUpdateElement({ content: e.target.value })}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm resize-none"
                  rows={2}
                  placeholder="Enter text content..."
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Or use Placeholder</label>
                <select
                  value={selectedElement.placeholder || ''}
                  onChange={(e) => handleUpdateElement({ 
                    placeholder: e.target.value || undefined,
                    content: e.target.value ? '' : selectedElement.content
                  })}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                >
                  <option value="">-- No placeholder --</option>
                  <option value="{name}">Name</option>
                  <option value="{firstName}">First Name</option>
                  <option value="{lastName}">Last Name</option>
                  <option value="{id}">ID Number</option>
                  <option value="{department}">Department</option>
                  <option value="{role}">Role/Title</option>
                  <option value="{email}">Email</option>
                  <option value="{phone}">Phone</option>
                  <option value="{company}">Company</option>
                  <option value="{validFrom}">Valid From</option>
                  <option value="{validUntil}">Valid Until</option>
                  <option value="{issueDate}">Issue Date</option>
                </select>
                {selectedElement.placeholder && (
                  <p className="text-xs text-primary-400 mt-1">
                    Using placeholder: {selectedElement.placeholder}
                  </p>
                )}
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Font Family</label>
                <select
                  value={selectedElement.style?.fontFamily || 'Inter, sans-serif'}
                  onChange={(e) => handleStyleChange('fontFamily', e.target.value)}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                >
                  {FONT_FAMILIES.map((font) => (
                    <option key={font.value} value={font.value}>
                      {font.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500">Size (pt)</label>
                  <input
                    type="number"
                    value={selectedElement.style?.fontSize || 12}
                    onChange={(e) => handleStyleChange('fontSize', parseInt(e.target.value))}
                    className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">Weight</label>
                  <select
                    value={selectedElement.style?.fontWeight || 'normal'}
                    onChange={(e) => handleStyleChange('fontWeight', e.target.value)}
                    className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  >
                    {FONT_WEIGHTS.map((weight) => (
                      <option key={weight.value} value={weight.value}>
                        {weight.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Color</label>
                <ColorPicker
                  value={selectedElement.style?.color || '#000000'}
                  onChange={(color) => handleStyleChange('color', color)}
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Alignment</label>
                <div className="flex gap-1">
                  {TEXT_ALIGNMENTS.map((align) => (
                    <button
                      key={align.value}
                      onClick={() => handleStyleChange('textAlign', align.value)}
                      className={`flex-1 p-2 rounded text-gray-400 hover:bg-dark-200 ${
                        selectedElement.style?.textAlign === align.value
                          ? 'bg-primary-600 text-white'
                          : ''
                      }`}
                      title={align.name}
                    >
                      {align.name[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        
        {/* Barcode/QR Code Properties */}
        {(selectedElement.type === 'barcode' || selectedElement.type === 'qrcode') && (
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              {selectedElement.type === 'qrcode' ? 'QR Code' : 'Barcode'} Content
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">Content</label>
                <input
                  type="text"
                  value={selectedElement.content || ''}
                  onChange={(e) => handleUpdateElement({ content: e.target.value })}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  placeholder={selectedElement.type === 'qrcode' ? 'https://example.com' : '123456789'}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {selectedElement.type === 'qrcode' 
                    ? 'Enter URL or text for QR code' 
                    : 'Enter numbers/text for barcode'}
                </p>
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Or use Placeholder</label>
                <select
                  value={selectedElement.placeholder || ''}
                  onChange={(e) => handleUpdateElement({ 
                    placeholder: e.target.value || undefined,
                    content: e.target.value ? '' : selectedElement.content
                  })}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                >
                  <option value="">-- No placeholder --</option>
                  <option value="{id}">ID Number</option>
                  <option value="{name}">Name</option>
                  <option value="{email}">Email</option>
                  <option value="{phone}">Phone</option>
                  <option value="{barcode}">Barcode Value</option>
                  <option value="{qrcode}">QR Code Value</option>
                </select>
                {selectedElement.placeholder && (
                  <p className="text-xs text-primary-400 mt-1">
                    Using placeholder: {selectedElement.placeholder}
                  </p>
                )}
              </div>
              
              {selectedElement.type === 'barcode' && (
                <div>
                  <label className="text-xs text-gray-500">Barcode Type</label>
                  <select
                    value={selectedElement.barcodeType || 'CODE128'}
                    onChange={(e) => handleUpdateElement({ barcodeType: e.target.value })}
                    className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  >
                    <option value="CODE128">Code 128 (Default)</option>
                    <option value="CODE39">Code 39</option>
                    <option value="EAN13">EAN-13</option>
                    <option value="EAN8">EAN-8</option>
                    <option value="UPC">UPC</option>
                    <option value="ITF14">ITF-14</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Shape Properties */}
        {(selectedElement.type === 'rect' || selectedElement.type === 'shape') && (
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              Shape Style
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">Fill Color</label>
                <ColorPicker
                  value={selectedElement.style?.fill || '#3b82f6'}
                  onChange={(color) => handleStyleChange('fill', color)}
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Border Color</label>
                <ColorPicker
                  value={selectedElement.style?.stroke || 'transparent'}
                  onChange={(color) => handleStyleChange('stroke', color)}
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Border Width</label>
                <input
                  type="number"
                  value={selectedElement.style?.strokeWidth || 0}
                  onChange={(e) => handleStyleChange('strokeWidth', parseInt(e.target.value))}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  min="0"
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Border Radius</label>
                <input
                  type="number"
                  value={selectedElement.style?.borderRadius || 0}
                  onChange={(e) => handleStyleChange('borderRadius', parseInt(e.target.value))}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  min="0"
                />
              </div>
            </div>
          </div>
        )}
        
        {/* Image Properties */}
        {selectedElement.type === 'image' && (
          <div>
            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
              Image Style
            </h4>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500">Border Width</label>
                <input
                  type="number"
                  value={selectedElement.style?.borderWidth || 0}
                  onChange={(e) => handleStyleChange('borderWidth', parseInt(e.target.value))}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  min="0"
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Border Color</label>
                <ColorPicker
                  value={selectedElement.style?.borderColor || '#000000'}
                  onChange={(color) => handleStyleChange('borderColor', color)}
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Border Radius</label>
                <input
                  type="number"
                  value={selectedElement.style?.borderRadius || 0}
                  onChange={(e) => handleStyleChange('borderRadius', parseInt(e.target.value))}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                  min="0"
                />
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Object Fit</label>
                <select
                  value={selectedElement.style?.objectFit || 'cover'}
                  onChange={(e) => handleStyleChange('objectFit', e.target.value)}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                >
                  <option value="cover">Cover (fill frame)</option>
                  <option value="contain">Contain (show all)</option>
                  <option value="fill">Fill (stretch)</option>
                </select>
              </div>
              
              <div>
                <label className="text-xs text-gray-500">Or use Placeholder</label>
                <select
                  value={selectedElement.placeholder || ''}
                  onChange={(e) => handleUpdateElement({ 
                    placeholder: e.target.value || undefined
                  })}
                  className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
                >
                  <option value="">-- No placeholder --</option>
                  <option value="{photo}">Photo</option>
                  <option value="{logo}">Logo</option>
                  <option value="{signature}">Signature</option>
                </select>
                {selectedElement.placeholder && (
                  <p className="text-xs text-primary-400 mt-1">
                    Using placeholder: {selectedElement.placeholder}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
        
        {/* Actions */}
        <div className="pt-3 border-t border-gray-800">
          <div className="flex gap-2">
            <button
              onClick={() => removeElement(selectedElement.id)}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-red-600/20 text-red-400 rounded-md hover:bg-red-600/30 transition-colors"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </div>
    )
  }
  
  const renderLayers = () => (
    <div className="space-y-2">
      {layers.map((layer) => (
        <div
          key={layer.id}
          className={`flex items-center gap-2 p-2 rounded-md cursor-pointer ${
            activeLayer === layer.id
              ? 'bg-primary-600/20 border border-primary-600/50'
              : 'hover:bg-dark-200'
          }`}
          onClick={() => setActiveLayer(layer.id)}
        >
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleLayerVisibility(layer.id)
            }}
            className="text-gray-400 hover:text-white"
          >
            {layer.visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              toggleLayerLock(layer.id)
            }}
            className="text-gray-400 hover:text-white"
          >
            {layer.locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
          </button>
          <span className="flex-1 text-sm text-gray-300">{layer.name}</span>
        </div>
      ))}
    </div>
  )
  
  const renderCardSettings = () => (
    <div className="space-y-4">
      <div>
        <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          Card Size
        </h4>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs text-gray-500">Width (mm)</label>
            <input
              type="number"
              value={cardSpecs.width}
              onChange={(e) => setCardSpecs({ width: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500">Height (mm)</label>
            <input
              type="number"
              value={cardSpecs.height}
              onChange={(e) => setCardSpecs({ height: parseFloat(e.target.value) })}
              className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
            />
          </div>
        </div>
      </div>
      
      <div>
        <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          Orientation
        </h4>
        <div className="flex gap-2">
          <button
            onClick={() => setCardSpecs({ orientation: 'portrait' })}
            className={`flex-1 px-3 py-2 rounded text-sm ${
              cardSpecs.orientation === 'portrait'
                ? 'bg-primary-600 text-white'
                : 'bg-dark-200 text-gray-400 hover:text-white'
            }`}
          >
            Portrait
          </button>
          <button
            onClick={() => setCardSpecs({ orientation: 'landscape' })}
            className={`flex-1 px-3 py-2 rounded text-sm ${
              cardSpecs.orientation === 'landscape'
                ? 'bg-primary-600 text-white'
                : 'bg-dark-200 text-gray-400 hover:text-white'
            }`}
          >
            Landscape
          </button>
        </div>
      </div>
      
      <div>
        <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-2">
          Visual Features
        </h4>
        
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300">Smart Card Chip</label>
            <input
              type="checkbox"
              checked={showChip}
              onChange={(e) => setShowChip(e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 text-primary-600 focus:ring-primary-500"
            />
          </div>
          
          {showChip && (
            <select
              value={chipPosition}
              onChange={(e) => setChipPosition(e.target.value)}
              className="w-full px-2 py-1.5 bg-dark-200 border border-gray-700 rounded text-sm"
            >
              <option value="top-left">Top Left</option>
              <option value="top-right">Top Right</option>
              <option value="bottom-left">Bottom Left</option>
              <option value="bottom-right">Bottom Right</option>
            </select>
          )}
          
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300">Magnetic Stripe</label>
            <input
              type="checkbox"
              checked={showMagstripe}
              onChange={(e) => setShowMagstripe(e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 text-primary-600 focus:ring-primary-500"
            />
          </div>
        </div>
      </div>
    </div>
  )
  
  return (
    <div className="w-72 bg-dark-300 border-l border-gray-800 flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-gray-800">
        {[
          { id: 'properties', icon: Palette, label: 'Properties' },
          { id: 'layers', icon: Layout, label: 'Layers' },
          { id: 'card', icon: Square, label: 'Card' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? 'text-primary-400 border-b-2 border-primary-400'
                : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === 'properties' && renderProperties()}
        {activeTab === 'layers' && renderLayers()}
        {activeTab === 'card' && renderCardSettings()}
      </div>
    </div>
  )
}

export default PropertiesPanel
