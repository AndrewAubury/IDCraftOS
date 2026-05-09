import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, User, Image as ImageIcon, Barcode, QrCode,
  Printer, Save, Eye
} from 'lucide-react'
import useTemplateStore from '../stores/templateStore'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { 
  generateFormFields, 
  validateAllPlaceholders, 
  generateExampleValues,
  collectPlaceholders 
} from '../utils/placeholders'
import { mmToPx } from '../utils/converters'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'

const DataEntry = () => {
  const { templateId } = useParams()
  const navigate = useNavigate()
  const { loadTemplate, currentTemplate } = useTemplateStore()
  const previewRef = useRef(null)
  
  const [isLoading, setIsLoading] = useState(true)
  const [formFields, setFormFields] = useState([])
  const [formValues, setFormValues] = useState({})
  const [errors, setErrors] = useState({})
  const [barcodeCache, setBarcodeCache] = useState({})
  const [qrCache, setQrCache] = useState({})
  const [currentSide, setCurrentSide] = useState('front')
  
  useEffect(() => {
    const init = async () => {
      setIsLoading(true)
      const template = await loadTemplate(parseInt(templateId))
      
      if (template) {
        // Collect placeholders from both template.placeholders and elements
        let allPlaceholders = template.placeholders || {}
        
        // Also collect from design elements if not already defined
        const designData = template.design_data || {}
        const frontElements = designData.front?.elements || []
        const backElements = designData.back?.elements || []
        
        const frontPlaceholders = collectPlaceholders(frontElements)
        const backPlaceholders = collectPlaceholders(backElements)
        
        // Merge all placeholders
        allPlaceholders = { ...allPlaceholders, ...frontPlaceholders, ...backPlaceholders }
        
        if (Object.keys(allPlaceholders).length > 0) {
          const fields = generateFormFields(allPlaceholders)
          setFormFields(fields)
          
          // Initialize with example values
          const examples = generateExampleValues(allPlaceholders)
          setFormValues(examples)
        } else {
          setFormFields([])
          setFormValues({})
        }
      }
      
      setIsLoading(false)
    }
    
    init()
  }, [templateId])
  
  // Generate barcodes/QR codes when form values change
  useEffect(() => {
    const generateCodes = async () => {
      if (!currentTemplate?.design_data) return
      
      const newBarcodeCache = {}
      const newQrCache = {}
      
      // Check both front and back elements
      const frontElements = currentTemplate.design_data.front?.elements || []
      const backElements = currentTemplate.design_data.back?.elements || []
      const allElements = [...frontElements, ...backElements]
      
      for (const element of allElements) {
        if (element.type === 'barcode' || element.type === 'qrcode') {
          let content = element.content || ''
          
          // Replace placeholder with form value
          if (element.placeholder) {
            const key = element.placeholder.replace(/[{}]/g, '')
            content = formValues[key] || content
          }
          
          if (element.type === 'barcode' && content) {
            try {
              const canvas = document.createElement('canvas')
              JsBarcode(canvas, content, {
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
          } else if (element.type === 'qrcode' && content) {
            try {
              const dataUrl = await QRCode.toDataURL(content, {
                width: 100,
                margin: 1
              })
              newQrCache[element.id] = dataUrl
            } catch (e) {
              console.error('QR generation failed:', e)
            }
          }
        }
      }
      
      setBarcodeCache(newBarcodeCache)
      setQrCache(newQrCache)
    }
    
    generateCodes()
  }, [formValues, currentTemplate])
  
  const handleInputChange = (key, value) => {
    setFormValues((prev) => ({
      ...prev,
      [key]: value
    }))
    
    // Clear error for this field
    if (errors[key]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[key]
        return newErrors
      })
    }
  }
  
  const handleImageUpload = async (key, file) => {
    if (!file) return
    
    const reader = new FileReader()
    reader.onload = (e) => {
      handleInputChange(key, e.target.result)
    }
    reader.readAsDataURL(file)
  }
  
  const handlePrint = async () => {
    // Validate all fields
    if (formFields.length > 0) {
      // Build placeholders object from form fields
      const placeholders = {}
      formFields.forEach(field => {
        placeholders[field.key] = {
          type: field.type,
          label: field.label,
          required: field.required,
          validation: field.validation
        }
      })
      
      const validation = validateAllPlaceholders(placeholders, formValues)
      
      if (!validation.valid) {
        const errorMap = {}
        Object.entries(validation.results).forEach(([key, result]) => {
          if (!result.valid) {
            errorMap[key] = result.errors[0]
          }
        })
        setErrors(errorMap)
        return
      }
    }
    
    // Save record
    const recordId = await window.electronAPI.records.create({
      template_id: parseInt(templateId),
      data: formValues
    })
    
    // Navigate to print preview
    navigate(`/print-preview/${recordId}`)
  }
  
  const renderField = (field) => {
    const hasError = errors[field.key]
    
    if (field.type === 'image') {
      return (
        <div key={field.key} className="space-y-2">
          <label className="block text-sm font-medium text-gray-300">
            {field.label}
            {field.required && <span className="text-red-400 ml-1">*</span>}
          </label>
          
          <div className="flex items-center gap-4">
            {formValues[field.key] && (
              <div className="w-24 h-24 bg-dark-200 rounded-lg overflow-hidden">
                <img
                  src={formValues[field.key]}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            
            <div className="flex-1">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleImageUpload(field.key, e.target.files[0])}
                className="block w-full text-sm text-gray-400
                  file:mr-4 file:py-2 file:px-4
                  file:rounded-md file:border-0
                  file:text-sm file:font-medium
                  file:bg-primary-600 file:text-white
                  hover:file:bg-primary-500
                "
              />
              <p className="text-xs text-gray-500 mt-1">
                Max size: {field.validation?.maxSize || '2MB'}
              </p>
            </div>
          </div>
          
          {hasError && (
            <p className="text-sm text-red-400">{hasError}</p>
          )}
        </div>
      )
    }
    
    return (
      <Input
        key={field.key}
        label={
          <>
            {field.label}
            {field.required && <span className="text-red-400 ml-1">*</span>}
          </>
        }
        type={field.type === 'text' && field.validation?.pattern === 'email' ? 'email' : 'text'}
        value={formValues[field.key] || ''}
        onChange={(e) => handleInputChange(field.key, e.target.value)}
        placeholder={field.placeholder}
        error={hasError}
        helper={field.type === 'barcode' ? 'Will generate a barcode from this value' : field.type === 'qrcode' ? 'Will generate a QR code from this value' : ''}
      />
    )
  }
  
  // Render actual card preview using template design
  const renderCardPreview = () => {
    if (!currentTemplate) return null
    
    const { width_mm, height_mm, orientation, dpi, design_data } = currentTemplate
    const cardWidth = orientation === 'landscape' ? height_mm : width_mm
    const cardHeight = orientation === 'landscape' ? width_mm : height_mm
    const MM_TO_PX = mmToPx(1, dpi || 300)
    
    const canvasWidth = cardWidth * MM_TO_PX
    const canvasHeight = cardHeight * MM_TO_PX
    const scale = 2 // Preview scale
    
    const displayWidth = cardWidth * scale
    const displayHeight = cardHeight * scale
    
    // Use current side (front/back)
    const sideData = design_data?.[currentSide] || { elements: [] }
    const elements = sideData.elements || []
    
    // Render element for preview
    const renderPreviewElement = (element) => {
      const x = element.x * MM_TO_PX
      const y = element.y * MM_TO_PX
      const width = (element.width || 20) * MM_TO_PX
      const height = (element.height || 20) * MM_TO_PX
      
      let content = element.content || ''
      
      // Replace placeholder with form value
      if (element.placeholder) {
        const key = element.placeholder.replace(/[{}]/g, '')
        content = formValues[key] || element.exampleValue || element.placeholder
      }
      
      switch (element.type) {
        case 'text':
          const textStyle = element.style || {}
          const fontSize = (textStyle.fontSize || 12) * MM_TO_PX * 0.5
          return (
            <text
              key={element.id}
              x={x}
              y={y + fontSize}
              fontFamily={textStyle.fontFamily || 'Arial, sans-serif'}
              fontSize={fontSize}
              fontWeight={textStyle.fontWeight || 'normal'}
              fill={textStyle.color || '#000000'}
              textAnchor={textStyle.textAlign === 'center' ? 'middle' : textStyle.textAlign === 'right' ? 'end' : 'start'}
            >
              {content}
            </text>
          )
          
        case 'rect':
        case 'shape':
          const rectStyle = element.style || {}
          return (
            <rect
              key={element.id}
              x={x}
              y={y}
              width={width}
              height={height}
              fill={rectStyle.fill || '#3b82f6'}
              stroke={rectStyle.stroke || 'transparent'}
              rx={(rectStyle.borderRadius || 0) * MM_TO_PX}
            />
          )
          
        case 'image':
          if (content && content.startsWith('data:')) {
            return (
              <image
                key={element.id}
                x={x}
                y={y}
                width={width}
                height={height}
                href={content}
                preserveAspectRatio="xMidYMid slice"
              />
            )
          }
          return (
            <g key={element.id}>
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill="#e5e7eb"
                stroke="#9ca3af"
              />
              <text
                x={x + width / 2}
                y={y + height / 2}
                fontFamily="Arial, sans-serif"
                fontSize={3 * MM_TO_PX}
                fill="#6b7280"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Photo
              </text>
            </g>
          )
          
        case 'barcode':
          const barcodeData = barcodeCache[element.id]
          if (barcodeData) {
            return (
              <image
                key={element.id}
                x={x}
                y={y}
                width={width}
                height={height}
                href={barcodeData}
                preserveAspectRatio="xMidYMid meet"
              />
            )
          }
          return (
            <g key={element.id}>
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <text
                x={x + width / 2}
                y={y + height / 2}
                fontFamily="Arial, sans-serif"
                fontSize={2 * MM_TO_PX}
                fill="#9ca3af"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                Barcode
              </text>
            </g>
          )
          
        case 'qrcode':
          const qrData = qrCache[element.id]
          if (qrData) {
            return (
              <image
                key={element.id}
                x={x}
                y={y}
                width={width}
                height={height}
                href={qrData}
                preserveAspectRatio="xMidYMid meet"
              />
            )
          }
          return (
            <g key={element.id}>
              <rect
                x={x}
                y={y}
                width={width}
                height={height}
                fill="#ffffff"
                stroke="#e5e7eb"
              />
              <text
                x={x + width / 2}
                y={y + height / 2}
                fontFamily="Arial, sans-serif"
                fontSize={2 * MM_TO_PX}
                fill="#9ca3af"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                QR Code
              </text>
            </g>
          )
          
        default:
          return null
      }
    }
    
    return (
      <div
        key={currentSide} // Force re-render when side changes
        className="bg-white rounded-lg shadow-lg overflow-hidden"
        style={{
          width: displayWidth,
          height: displayHeight
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
        >
          <rect
            x={0}
            y={0}
            width={canvasWidth}
            height={canvasHeight}
            fill="#ffffff"
          />
          {elements.map(renderPreviewElement)}
        </svg>
      </div>
    )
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
            onClick={() => navigate('/')}
            className="p-2 text-gray-400 hover:text-white hover:bg-dark-200 rounded-md transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <div>
            <h1 className="text-lg font-semibold text-white">
              Create Card
            </h1>
            <p className="text-xs text-gray-500">
              Using template: {currentTemplate?.name}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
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
        {/* Form */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold text-white mb-6">
              Card Information
            </h2>
            
            {formFields.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p>This template has no placeholders.</p>
                <p className="text-sm mt-1">
                  You can still print a blank card.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {formFields.map((field) => renderField(field))}
              </div>
            )}
          </div>
        </div>
        
        {/* Preview Panel */}
        <div className="w-80 bg-dark-300 border-l border-gray-800 p-6 flex flex-col">
          <h3 className="text-sm font-medium text-gray-300 mb-4">
            Card Preview
          </h3>
          
          {/* Side Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setCurrentSide('front')}
              className={`flex-1 px-3 py-2 rounded text-sm transition-colors ${
                currentSide === 'front'
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-200 text-gray-400 hover:text-white'
              }`}
            >
              Front
            </button>
            <button
              onClick={() => setCurrentSide('back')}
              className={`flex-1 px-3 py-2 rounded text-sm transition-colors ${
                currentSide === 'back'
                  ? 'bg-primary-600 text-white'
                  : 'bg-dark-200 text-gray-400 hover:text-white'
              }`}
            >
              Back
            </button>
          </div>
          
          <div className="flex-1 flex items-center justify-center overflow-auto">
            {renderCardPreview()}
          </div>
          
          <div className="mt-4 text-xs text-gray-500 text-center">
            <p>Preview updates automatically as you type.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DataEntry
