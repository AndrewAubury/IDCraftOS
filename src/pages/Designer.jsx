import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import {
  ChevronLeft, Save, Plus, Type, Image as ImageIcon, Square,
  Barcode, QrCode, Database
} from 'lucide-react'
import useDesignStore from '../stores/designStore'
import useTemplateStore from '../stores/templateStore'
import Canvas from '../components/design/Canvas'
import Toolbar from '../components/design/Toolbar'
import PropertiesPanel from '../components/design/PropertiesPanel'
import Button from '../components/common/Button'
import Modal from '../components/common/Modal'
import Input from '../components/common/Input'
import { CARD_SIZES } from '../utils/constants'
import { generateId, createPlaceholderElement } from '../utils/placeholders'

const Designer = () => {
  const { templateId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { cardSize } = location.state || {}
  
  const {
    currentTemplate,
    loadTemplate,
    saveTemplate,
    updateTemplateInDb
  } = useTemplateStore()
  
  const {
    cardSpecs,
    setCardSpecs,
    elements,
    addElement,
    currentSide,
    loadFromTemplate,
    reset,
    saveState
  } = useDesignStore()
  
  const [isLoading, setIsLoading] = useState(true)
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateDescription, setTemplateDescription] = useState('')
  const [selectedTool, setSelectedTool] = useState('select')
  
  // Load template on mount
  useEffect(() => {
    const init = async () => {
      setIsLoading(true)
      
      if (templateId) {
        // Load existing template
        const template = await loadTemplate(parseInt(templateId))
        if (template) {
          loadFromTemplate(template)
          setTemplateName(template.name)
          setTemplateDescription(template.description || '')
        }
      } else if (cardSize) {
        // New template from size preset
        reset()
        const size = CARD_SIZES[cardSize] || CARD_SIZES.cr80
        setCardSpecs({
          width: size.width,
          height: size.height,
          orientation: 'portrait'
        })
        setTemplateName('Untitled Template')
        saveState()
      } else {
        // New blank template
        reset()
        setTemplateName('Untitled Template')
        saveState()
      }
      
      setIsLoading(false)
    }
    
    init()
    
    return () => {
      reset()
    }
  }, [templateId, cardSize])
  
  const handleAddElement = useCallback((type) => {
    const id = generateId()
    const centerX = cardSpecs.width / 2 - 10
    const centerY = cardSpecs.height / 2 - 5
    
    let newElement
    
    switch (type) {
      case 'text':
        newElement = {
          id,
          type: 'text',
          name: 'Text',
          content: 'New Text',
          x: centerX,
          y: centerY,
          width: 30,
          height: 8,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            fontWeight: 'normal',
            color: '#000000',
            textAlign: 'left'
          }
        }
        break
        
      case 'rect':
        newElement = {
          id,
          type: 'rect',
          name: 'Rectangle',
          x: centerX,
          y: centerY,
          width: 20,
          height: 20,
          rotation: 0,
          layer: 'content',
          style: {
            fill: '#3b82f6',
            stroke: 'transparent',
            strokeWidth: 0,
            borderRadius: 0
          }
        }
        break
        
      case 'image':
        newElement = {
          id,
          type: 'image',
          name: 'Image',
          x: centerX,
          y: centerY,
          width: 20,
          height: 25,
          rotation: 0,
          layer: 'content',
          imageData: '',
          style: {
            borderWidth: 0,
            borderColor: '#000000',
            borderRadius: 0,
            objectFit: 'cover'
          }
        }
        break
        
      case 'barcode':
        newElement = createPlaceholderElement('barcode', 'barcode', centerX, centerY)
        newElement.id = id
        break
        
      case 'qrcode':
        newElement = createPlaceholderElement('qrcode', 'qrcode', centerX, centerY)
        newElement.id = id
        break
        
      default:
        return
    }
    
    addElement(newElement)
    saveState()
  }, [cardSpecs, addElement, saveState])
  
  const handleSave = async () => {
    if (templateId) {
      // Update existing
      const designData = {
        version: '1.0',
        [currentSide]: {
          elements,
          background: { type: 'color', value: '#FFFFFF' }
        }
      }
      
      await updateTemplateInDb(parseInt(templateId), {
        name: templateName,
        description: templateDescription,
        width_mm: cardSpecs.width,
        height_mm: cardSpecs.height,
        orientation: cardSpecs.orientation,
        bleed_mm: cardSpecs.bleed,
        dpi: cardSpecs.dpi,
        design_data: designData
      })
    } else {
      // Show save modal for new template
      setIsSaveModalOpen(true)
    }
  }
  
  const handleCreateTemplate = async () => {
    const designData = {
      version: '1.0',
      front: {
        elements: currentSide === 'front' ? elements : [],
        background: { type: 'color', value: '#FFFFFF' }
      },
      back: {
        elements: currentSide === 'back' ? elements : [],
        background: { type: 'color', value: '#FFFFFF' }
      }
    }
    
    const id = await saveTemplate({
      name: templateName,
      description: templateDescription,
      category: 'custom',
      tags: [],
      width_mm: cardSpecs.width,
      height_mm: cardSpecs.height,
      orientation: cardSpecs.orientation,
      bleed_mm: cardSpecs.bleed,
      dpi: cardSpecs.dpi,
      design_data: designData,
      placeholders: {},
      is_builtin: 0,
      is_locked: 0
    })
    
    setIsSaveModalOpen(false)
    navigate(`/designer/${id}`, { replace: true })
  }
  
  const tools = [
    { id: 'select', icon: Square, label: 'Select', action: () => setSelectedTool('select') },
    { id: 'text', icon: Type, label: 'Text', action: () => handleAddElement('text') },
    { id: 'rect', icon: Square, label: 'Shape', action: () => handleAddElement('rect') },
    { id: 'image', icon: ImageIcon, label: 'Image', action: () => handleAddElement('image') },
    { id: 'barcode', icon: Barcode, label: 'Barcode', action: () => handleAddElement('barcode') },
    { id: 'qrcode', icon: QrCode, label: 'QR Code', action: () => handleAddElement('qrcode') }
  ]
  
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-dark-400">
        <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full" />
      </div>
    )
  }
  
  return (
    <div className="h-full flex flex-col bg-dark-400">
      {/* Top Navigation */}
      <header className="h-14 bg-dark-300 border-b border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 text-gray-400 hover:text-white hover:bg-dark-200 rounded-md transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div>
            <h1 className="text-lg font-semibold text-white">
              {templateName}
            </h1>
            <p className="text-xs text-gray-500">
              {cardSpecs.width} × {cardSpecs.height} mm • {cardSpecs.orientation}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            icon={Database}
            onClick={() => navigate(`/data-entry/${templateId}`)}
            disabled={!templateId}
          >
            Create Card
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Save}
            onClick={handleSave}
          >
            Save
          </Button>
        </div>
      </header>
      
      {/* Toolbar */}
      <Toolbar onSave={handleSave} />
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar - Tools */}
        <div className="w-14 bg-dark-300 border-r border-gray-800 flex flex-col items-center py-4 gap-2">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={tool.action}
              className={`p-3 rounded-lg transition-colors ${
                selectedTool === tool.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-dark-200'
              }`}
              title={tool.label}
            >
              <tool.icon className="h-5 w-5" />
            </button>
          ))}
        </div>
        
        {/* Canvas */}
        <Canvas />
        
        {/* Right Sidebar - Properties */}
        <PropertiesPanel />
      </div>
      
      {/* Save Modal */}
      <Modal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        title="Save Template"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsSaveModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleCreateTemplate}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Template Name"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            placeholder="Enter template name"
          />
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              Description (optional)
            </label>
            <textarea
              value={templateDescription}
              onChange={(e) => setTemplateDescription(e.target.value)}
              placeholder="Enter description"
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              rows={3}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Designer
