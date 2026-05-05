import { DEFAULT_PLACEHOLDERS } from './constants'

// Extract placeholder keys from text
export const extractPlaceholders = (text) => {
  if (!text) return []
  const regex = /\{([^}]+)\}/g
  const matches = []
  let match
  while ((match = regex.exec(text)) !== null) {
    matches.push(match[1])
  }
  return [...new Set(matches)] // Remove duplicates
}

// Replace placeholders with values
export const replacePlaceholders = (text, values) => {
  if (!text) return text
  let result = text
  Object.entries(values).forEach(([key, value]) => {
    const regex = new RegExp(`\\{${key}\\}`, 'g')
    result = result.replace(regex, value || `{${key}}`)
  })
  return result
}

// Check if text contains placeholders
export const hasPlaceholders = (text) => {
  if (!text) return false
  return /\{[^}]+\}/.test(text)
}

// Get placeholder config
export const getPlaceholderConfig = (key) => {
  return DEFAULT_PLACEHOLDERS[key] || {
    type: 'text',
    label: key,
    example: `{${key}}`,
    required: false
  }
}

// Validate placeholder value
export const validatePlaceholderValue = (key, value, config = null) => {
  const placeholderConfig = config || getPlaceholderConfig(key)
  const errors = []
  
  if (placeholderConfig.required && (!value || value === '')) {
    errors.push(`${placeholderConfig.label} is required`)
  }
  
  if (value && placeholderConfig.validation) {
    const { maxLength, minLength, pattern } = placeholderConfig.validation
    
    if (maxLength && value.length > maxLength) {
      errors.push(`${placeholderConfig.label} must be ${maxLength} characters or less`)
    }
    
    if (minLength && value.length < minLength) {
      errors.push(`${placeholderConfig.label} must be at least ${minLength} characters`)
    }
    
    if (pattern === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(value)) {
        errors.push(`${placeholderConfig.label} must be a valid email`)
      }
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  }
}

// Generate example values for placeholders
export const generateExampleValues = (placeholders) => {
  const values = {}
  Object.entries(placeholders).forEach(([key, config]) => {
    values[key] = config.example || `{${key}}`
  })
  return values
}

// Create placeholder element
export const createPlaceholderElement = (key, type = 'text', x = 10, y = 10) => {
  const config = getPlaceholderConfig(key)
  
  const baseElement = {
    id: generateId(),
    type,
    name: config.label || key,
    placeholder: `{${key}}`,
    exampleValue: config.example || `{${key}}`,
    x,
    y,
    width: type === 'text' ? 40 : 20,
    height: type === 'text' ? 8 : 20,
    rotation: 0,
    locked: false,
    visible: true,
    isPlaceholder: true,
    layer: 'content',
    zIndex: 1
  }
  
  if (type === 'text') {
    return {
      ...baseElement,
      style: {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
        fontWeight: 'normal',
        color: '#000000',
        textAlign: 'left',
        textDecoration: 'none'
      }
    }
  }
  
  if (type === 'image') {
    return {
      ...baseElement,
      style: {
        borderWidth: 0,
        borderColor: '#000000',
        borderRadius: 0,
        objectFit: 'cover'
      }
    }
  }
  
  if (type === 'barcode' || type === 'qrcode') {
    return {
      ...baseElement,
      barcodeType: type === 'barcode' ? 'code128' : 'qrcode',
      barcodeOptions: {
        displayValue: true,
        fontSize: 10
      }
    }
  }
  
  return baseElement
}

// Generate unique ID
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

// Parse element content to extract placeholder info
export const parseElementContent = (element) => {
  const content = element.content || element.placeholder || ''
  const placeholders = extractPlaceholders(content)
  
  return {
    content,
    placeholders,
    hasPlaceholders: placeholders.length > 0,
    isPlaceholder: element.isPlaceholder || placeholders.length > 0
  }
}

// Collect all placeholders from elements
export const collectPlaceholders = (elements) => {
  const placeholders = {}
  
  elements.forEach((element) => {
    const info = parseElementContent(element)
    if (info.hasPlaceholders) {
      info.placeholders.forEach((key) => {
        if (!placeholders[key]) {
          placeholders[key] = getPlaceholderConfig(key)
        }
      })
    }
  })
  
  return placeholders
}

// Generate form fields from placeholders
export const generateFormFields = (placeholders) => {
  return Object.entries(placeholders).map(([key, config]) => ({
    key,
    label: config.label || key,
    type: config.type || 'text',
    required: config.required || false,
    example: config.example || '',
    validation: config.validation || {},
    placeholder: config.example || ''
  }))
}

// Create preview element with replaced placeholders
export const createPreviewElement = (element, values) => {
  const info = parseElementContent(element)
  
  if (!info.hasPlaceholders) {
    return element
  }
  
  const previewContent = replacePlaceholders(info.content, values)
  
  return {
    ...element,
    previewContent,
    originalContent: info.content
  }
}

// Get placeholder badge color based on type
export const getPlaceholderTypeColor = (type) => {
  const colors = {
    text: 'bg-blue-900 text-blue-200',
    image: 'bg-green-900 text-green-200',
    barcode: 'bg-purple-900 text-purple-200',
    qrcode: 'bg-pink-900 text-pink-200'
  }
  return colors[type] || 'bg-gray-700 text-gray-300'
}

// Validate all placeholder values
export const validateAllPlaceholders = (placeholders, values) => {
  const results = {}
  let allValid = true
  
  Object.entries(placeholders).forEach(([key, config]) => {
    const result = validatePlaceholderValue(key, values[key], config)
    results[key] = result
    if (!result.valid) {
      allValid = false
    }
  })
  
  return {
    valid: allValid,
    results
  }
}
