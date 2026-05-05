import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ChevronLeft, User, Image as ImageIcon, Barcode, QrCode,
  Printer, Save, Eye
} from 'lucide-react'
import useTemplateStore from '../stores/templateStore'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import { generateFormFields, validateAllPlaceholders, generateExampleValues } from '../utils/placeholders'

const DataEntry = () => {
  const { templateId } = useParams()
  const navigate = useNavigate()
  const { loadTemplate, currentTemplate } = useTemplateStore()
  
  const [isLoading, setIsLoading] = useState(true)
  const [formFields, setFormFields] = useState([])
  const [formValues, setFormValues] = useState({})
  const [errors, setErrors] = useState({})
  const [previewValues, setPreviewValues] = useState({})
  const [showPreview, setShowPreview] = useState(false)
  
  useEffect(() => {
    const init = async () => {
      setIsLoading(true)
      const template = await loadTemplate(parseInt(templateId))
      
      if (template && template.placeholders) {
        const fields = generateFormFields(template.placeholders)
        setFormFields(fields)
        
        // Initialize with example values
        const examples = generateExampleValues(template.placeholders)
        setFormValues(examples)
        setPreviewValues(examples)
      }
      
      setIsLoading(false)
    }
    
    init()
  }, [templateId])
  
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
  
  const handlePreview = () => {
    setPreviewValues({ ...formValues })
    setShowPreview(true)
  }
  
  const handlePrint = async () => {
    // Validate all fields
    if (currentTemplate?.placeholders) {
      const validation = validateAllPlaceholders(
        currentTemplate.placeholders,
        formValues
      )
      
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
  
  // Simple card preview
  const renderCardPreview = () => {
    if (!currentTemplate) return null
    
    const { width_mm, height_mm, orientation } = currentTemplate
    const dimensions = orientation === 'landscape' 
      ? { width: height_mm, height: width_mm }
      : { width: width_mm, height: height_mm }
    
    const scale = 2 // Preview scale
    
    return (
      <div
        className="bg-white rounded-lg shadow-lg overflow-hidden relative"
        style={{
          width: dimensions.width * scale,
          height: dimensions.height * scale
        }}
      >
        {/* Placeholder content */}
        <div className="absolute inset-4 flex flex-col justify-between">
          <div className="space-y-2">
            {formFields.filter(f => f.type === 'text').slice(0, 3).map((field) => (
              <div key={field.key}>
                <span className="text-xs text-gray-400">{field.label}</span>
                <p className="text-sm font-medium text-gray-800 truncate">
                  {previewValues[field.key] || `[${field.key}]`}
                </p>
              </div>
            ))}
          </div>
          
          <div className="flex justify-between items-end">
            {formFields.filter(f => f.type === 'image').slice(0, 1).map((field) => (
              <div key={field.key}>
                {previewValues[field.key] ? (
                  <img
                    src={previewValues[field.key]}
                    alt={field.label}
                    className="w-16 h-20 object-cover rounded"
                  />
                ) : (
                  <div className="w-16 h-20 bg-gray-200 rounded flex items-center justify-center">
                    <ImageIcon className="h-6 w-6 text-gray-400" />
                  </div>
                )}
              </div>
            ))}
            
            {formFields.filter(f => f.type === 'barcode' || f.type === 'qrcode').slice(0, 1).map((field) => (
              <div key={field.key} className="text-right">
                <div className="w-20 h-8 bg-gray-800 rounded flex items-center justify-center">
                  <span className="text-[8px] text-white">[BARCODE]</span>
                </div>
              </div>
            ))}
          </div>
        </div>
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
            variant="secondary"
            size="sm"
            icon={Eye}
            onClick={handlePreview}
          >
            Preview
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
          
          <div className="flex-1 flex items-center justify-center">
            {renderCardPreview()}
          </div>
          
          <div className="mt-4 text-xs text-gray-500 text-center">
            <p>This is a simplified preview.</p>
            <p>Actual card design may vary.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DataEntry
