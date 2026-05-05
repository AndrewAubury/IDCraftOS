// Convert mm to pixels at given DPI
export const mmToPx = (mm, dpi = 300) => {
  return (mm * dpi) / 25.4
}

// Convert pixels to mm at given DPI
export const pxToMm = (px, dpi = 300) => {
  return (px * 25.4) / dpi
}

// Convert mm to inches
export const mmToInches = (mm) => {
  return mm / 25.4
}

// Convert inches to mm
export const inchesToMm = (inches) => {
  return inches * 25.4
}

// Convert mm to points (1 pt = 1/72 inch)
export const mmToPoints = (mm) => {
  return mmToInches(mm) * 72
}

// Convert points to mm
export const pointsToMm = (points) => {
  return inchesToMm(points / 72)
}

// Format mm to display string
export const formatMm = (mm, decimals = 1) => {
  return `${mm.toFixed(decimals)} mm`
}

// Format pixels to display string
export const formatPx = (px) => {
  return `${Math.round(px)} px`
}

// Snap value to grid
export const snapToGrid = (value, gridSize) => {
  return Math.round(value / gridSize) * gridSize
}

// Clamp value between min and max
export const clamp = (value, min, max) => {
  return Math.min(Math.max(value, min), max)
}

// Round to decimal places
export const roundToDecimals = (value, decimals = 2) => {
  const multiplier = Math.pow(10, decimals)
  return Math.round(value * multiplier) / multiplier
}

// Convert degrees to radians
export const degreesToRadians = (degrees) => {
  return (degrees * Math.PI) / 180
}

// Convert radians to degrees
export const radiansToDegrees = (radians) => {
  return (radians * 180) / Math.PI
}

// Parse CSS color to RGB object
export const parseColor = (color) => {
  if (color.startsWith('#')) {
    const hex = color.replace('#', '')
    const r = parseInt(hex.substring(0, 2), 16)
    const g = parseInt(hex.substring(2, 4), 16)
    const b = parseInt(hex.substring(4, 6), 16)
    return { r, g, b }
  }
  
  if (color.startsWith('rgb')) {
    const matches = color.match(/\d+/g)
    if (matches) {
      return {
        r: parseInt(matches[0]),
        g: parseInt(matches[1]),
        b: parseInt(matches[2])
      }
    }
  }
  
  return { r: 0, g: 0, b: 0 }
}

// Convert RGB to hex
export const rgbToHex = (r, g, b) => {
  const toHex = (n) => {
    const hex = n.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

// Format file size
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Parse file size string to bytes
export const parseFileSize = (sizeStr) => {
  const units = {
    'B': 1,
    'KB': 1024,
    'MB': 1024 * 1024,
    'GB': 1024 * 1024 * 1024
  }
  
  const match = sizeStr.match(/^(\d+(?:\.\d+)?)\s*(B|KB|MB|GB)$/i)
  if (match) {
    const value = parseFloat(match[1])
    const unit = match[2].toUpperCase()
    return value * units[unit]
  }
  
  return 0
}

// Get card dimensions based on orientation
export const getCardDimensions = (width, height, orientation) => {
  if (orientation === 'landscape') {
    return { width: height, height: width }
  }
  return { width, height }
}

// Calculate zoom level to fit card in viewport
export const calculateFitZoom = (cardWidth, cardHeight, viewportWidth, viewportHeight, padding = 40) => {
  const availableWidth = viewportWidth - padding * 2
  const availableHeight = viewportHeight - padding * 2
  
  const zoomX = availableWidth / cardWidth
  const zoomY = availableHeight / cardHeight
  
  return Math.min(zoomX, zoomY, 1) // Never zoom in beyond 100% for fit
}

// Convert position based on rotation
export const rotatePoint = (x, y, centerX, centerY, angleDegrees) => {
  const angleRad = degreesToRadians(angleDegrees)
  const cos = Math.cos(angleRad)
  const sin = Math.sin(angleRad)
  
  const dx = x - centerX
  const dy = y - centerY
  
  return {
    x: centerX + (dx * cos - dy * sin),
    y: centerY + (dx * sin + dy * cos)
  }
}

// Check if point is inside rectangle (with rotation support)
export const isPointInRect = (px, py, rx, ry, rw, rh, rotation = 0) => {
  if (rotation === 0) {
    return px >= rx && px <= rx + rw && py >= ry && py <= ry + rh
  }
  
  // Rotate point around rectangle center
  const centerX = rx + rw / 2
  const centerY = ry + rh / 2
  const rotatedPoint = rotatePoint(px, py, centerX, centerY, -rotation)
  
  return rotatedPoint.x >= rx && 
         rotatedPoint.x <= rx + rw && 
         rotatedPoint.y >= ry && 
         rotatedPoint.y <= ry + rh
}

// Get bounding box of rotated rectangle
export const getRotatedBounds = (x, y, width, height, rotation) => {
  const centerX = x + width / 2
  const centerY = y + height / 2
  
  const corners = [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height }
  ]
  
  const rotatedCorners = corners.map((p) => 
    rotatePoint(p.x, p.y, centerX, centerY, rotation)
  )
  
  const xs = rotatedCorners.map((p) => p.x)
  const ys = rotatedCorners.map((p) => p.y)
  
  return {
    x: Math.min(...xs),
    y: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys)
  }
}
